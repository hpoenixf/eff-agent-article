---
title: "Web 挂了，为什么要让 Worker 继续跑？"
description: "沿一条每日简报的执行记录，区分 systemd 进程、PostgreSQL 调度锁和任务结果。用一次离线重放观察 unknown 如何影响恢复决策。"
readingBrief:
  takeaways:
    - "只恢复故障角色，才能让另一个角色正在做的事继续完成。"
    - "进程、调度权、当天的任务记录分别回答谁在跑、谁能领、哪一次已经领过。"
    - "刚领取的任务在读接口里可能显示 unknown。保留原任务身份，等它写回结果。"
  appliesTo:
    - "把 Web 和定时 Worker 分开运行、用 PostgreSQL 保存任务历史的应用。"
  notFor:
    - "要求数据库之外的邮件、支付或模型调用也具备严格一次性保证的系统。"
---

# Web 挂了，为什么要让 Worker 继续跑？

早上八点，负责写简报的 Worker 领到了今天的任务。八点零一分，网页打不开了。值班的人按下「重启应用」，网页很快恢复。此时最难回答的问题才出现。刚才那份简报写到哪儿了？模型已经收到请求了吗？要不要再跑一次？

这个例子里，唯一已知的故障是网页打不开。只要 Worker 还在写，过一会儿就能从任务历史里看到答案。把两个进程一起杀掉，反而得去调查那次中断发生在模型调用之前还是之后。

给这样的应用做恢复，我会先写一条很容易漏掉的验收条件。**恢复 Web 以后，原来的 Worker 还得是原来那一次启动，手里的活也得接着做。**

## 先把「没在运行」分成三种

在 Linux 上，`systemctl enable` 负责把服务挂到相应的启动目标，`start` 负责现在启动。只执行后者，机器重启后可能没有任何东西再来启动它。反过来，看到 `enabled` 也不代表进程此刻健康。

如果两个角色都可以独立安全启动，分别配置开机启动和 `Restart=on-failure` 往往就够了。[systemd 的重启规则](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html#Restart=)还特意照顾了管理员的意图。管理器主动停止服务时，自动重启规则不会马上把它拉回来。用手动 stop 模拟崩溃，测到的是另一条路径。

麻烦出现在启动前还有业务条件的时候。比如版本切换刚做了一半，磁盘上的新包已经就位，数据库还没交接完。这时我会让一个随系统启动的协调程序先读本地记录。下面是一个单机设计，所有能改动服务的入口共用一把写锁。

| 现场 | 恢复决定 |
| --- | --- |
| 本次开机还未启动，目标状态是运行，上次交接已完成 | 对照批准的包和环境，按顺序启动 |
| 运行中某个角色异常退出 | 限速重试，只补故障角色 |
| 管理员明确停机维护 | 保留停机意图，直到收到获准的恢复请求 |
| 交接未完成，或无法确认上次停机原因 | 暂停自动动作，留下缺少的证据 |

`inactive` 这个词装不下整张表。协调程序需要单独保存目标状态和维护标记，结合本次启动标识与失败记录做判断。维护入口也要先记下意图，再停服务。否则下一次定时检查就可能把维护人员刚停掉的进程拉回来。

## Web 恢复了，先看谁没动

在有 systemd 的测试机上，下面的只读命令可以在故障前后各跑一次。服务名是示例，替换成自己的两个单元。

```sh
systemctl show brief-web.service brief-worker.service \
  -p Id -p ActiveState -p SubState -p MainPID \
  -p InvocationID -p NRestarts
```

如果只修复了 Web，我期待看到 Web 的 `InvocationID` 改变，Worker 的保持不变。这个值标识一次单元运行，比只看可能复用的 PID 更合适。再核对监听端口确实归于预期的 Web 进程，访问需要认证的入口。假如约定是首页跳转登录、匿名访问受保护 API 返回 401，就把这两条都测了。只拿到一张反向代理的欢迎页，说明不了应用已经恢复。

Fundlix v2.0.3 的[进程读回脚本](https://github.com/hpoenixf/fundlix/blob/v2.0.3/scripts/deploy/read-hosted-systemd.py)还会检查控制组、运行用户、工作目录和角色入口，读取安装记录后再查一遍进程启动时间。这样做能发现采样途中进程被换掉的情况。读到最后有个很有意思的字段，即使两个进程都在运行，`schedulerLease` 仍然填 `unknown`。

因为下一条证据在数据库里。

## 一个进程、一把锁、一条记录

假设只剩 Worker 需要恢复。先观察同一个工作区有没有调度持有者。若发现旧连接仍持锁，先查它属于谁。只数进程或看数据库连接名都不够。要把目标数据库、锁键、持锁会话和预期 Worker 对起来，查不清时就先别启动第二个。

在[调度器代码](https://github.com/hpoenixf/fundlix/blob/v2.0.3/src/postgres/scheduled-worker.mts)里，Worker 通过一条专用连接尝试获取 PostgreSQL 会话级咨询锁。两个实例同时看见空位，最终也要由数据库裁决。没有拿到锁的实例不能开始消费。运行中还要用原连接核对后端进程和锁键，无法确认时放弃调度权。[这种锁随会话结束释放](https://www.postgresql.org/docs/current/explicit-locking.html#ADVISORY-LOCKS)，所以新 Worker 拿到锁时，完全有可能前一个 Worker 已经领过今天的任务。

怎么知道以前领没领过？看[每日任务写入代码](https://github.com/hpoenixf/fundlix/blob/v2.0.3/src/gui-host/daily-postgres.mts#L245-L266)。下面摘出决定能否领取的两处判断。

```sql
ON CONFLICT(scope,watch_id,day) DO NOTHING
```

```ts
if (result.rowCount === 1)
```

一个工作区里，同一条每日计划在同一个业务日只能插入一条执行记录。插入者才拿到本次工作。这个键也划出了设计的上限。假如简报改为每天早晚两次，继续按天去重，晚报会被当成重复任务挡掉。此时要为每个计划时刻分配稳定身份，还得约定时区和补跑规则。

### 两个地方都写着“已领取”

假设值班同事发来一条消息，“主机已经领了，今天的简报还要补跑吗？”我会先问他在哪儿看到的“领取”。

| 记录来自哪里 | 谁领了什么 | 接下来查什么 |
| --- | --- | --- |
| [运维回执](/articles/github-issue-start-service-receipt)里的 `CLAIMED` | 主机接下了一次检查或启动请求 | 沿同一个 `requestId` 查操作结果和角色启动标识 |
| 每日任务表里的 `claimed` | Worker 取得了这一次简报的执行记录 | 沿工作区、计划和执行时刻查原 Run |

两条记录可以各自成立。主机补起 Web 时，原 Worker 可能早就领走了简报。就算 [Suite Ops](/articles/agent-engineering-suite) 把这次启动报告为成功，今天的简报仍得去任务历史里找。交班时我会把两个编号分别留给下一位同事，免得他拿着启动请求去找模型的回答。

## 最容易误读的那一秒

我在[任务历史的转换函数](https://github.com/hpoenixf/fundlix/blob/v2.0.3/src/gui-host/daily-watch.mts#L132-L143)里看到这样一行。

```ts
status: row.status === 'claimed' ? 'unknown' : row.status
```

刚写入的领取记录对外显示为 `unknown`。它有可能正在提交，也有可能真的在领取后中断。仅凭这个字段，谁也分不清。下面用三次合成读数重放这个窗口，直接用 Python 3 就能跑。

```python
history = [
    ("brief", "08:00", "unknown", None),
    ("brief", "08:00", "submitted", "run-7"),
    ("brief", "08:00", "completed", "run-7"),
]
target = ("brief", "08:00")
for watch, slot, state, run in history:
    if (watch, slot) != target:
        continue
    print(state, run)
    if state in {"completed", "failed", "cancelled"}:
        break
else:
    print("unconfirmed")
```

保留三行会走到 `completed run-7`。删掉最后一行再跑，结果是 `unconfirmed`。这三行代表同一条记录的三次快照。实际检查要固定工作区、计划 ID 和带日期及时区的 `scheduledAt`，取得 Run ID 后继续核对它，并设置等待上限。到期仍没有结果，就保留这次记录排查。重新建一条计划会换掉 `watch_id`，恰好绕开刚才那道去重约束。

## 换版时断线，先找哪条记录？

假设生产 Issue 显示预检成功，随后连接断了。此时登录页能打开，接请求的也可能仍是旧 Web。回到原作业，找同一编号的交接回执，分别核对 Web、Worker 的实际包摘要，再看租约是否唯一、入口是否开放。碰到定时任务，继续比对换版前后同一次计划执行的领取记录。

一条获授权的 `/production vX.Y.Z` 已经会自动预检和交接。再开一条 Issue，就多了一次操作请求。原回执没找到，结果先记为未知。可以先[离线删掉一组交接事件](/articles/github-issue-start-service-receipt)，看看工具还能确认什么。

## 我会怎样演练

[Fundlix 应用路线图](https://github.com/hpoenixf/fundlix/blob/4be1720d128296f9d986f9cf0c65022f9b60ad0c/docs/plan/application-integration-roadmap.zh-CN.md)把队列、模型供应商和投递渠道分开观察。为了单独检查队列，我会在隔离的预发环境里只建一条计划，关闭单条邮件和汇总邮件。记录两个角色的启动标识。等计划被领取后，只让 Web 异常退出。恢复后，核对原 Worker 没换、原计划在对应时刻只有一条历史、同一 Run 已完成且结果可以读回。再提交一次[相同的启动请求](/articles/github-issue-start-service-receipt)，两个启动标识和执行记录都应保持不变。

另外单独演练 Worker 故障和整机重启。前者检查旧会话退出后谁持有锁，后者检查在无人登录的情况下谁负责首次启动。手动启动成功，不能替这两项交卷。

最后还剩一个数据库看不见的窗口。模型可能已经生成答案，Worker 却在保存前退出。此时一条历史仍然只有一行，外部调用却可能已经计费。要判断能否补跑，得查原请求回执或使用供应商支持的幂等键。没有这样的证据，我宁愿向读者显示「今天的简报待确认」，也不会让一次网页故障替他再买一份。
