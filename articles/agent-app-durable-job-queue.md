---
title: "定时任务不是队列：让 Agent 后台任务及时执行并可恢复"
description: "用合成研究任务讲清持久化入队、即时唤醒、定时补偿、租约与外部效果未知状态。"
readingBrief:
  takeaways:
    - "触发器可以失败，但任务不能因此丢失。"
    - "短事务领取与条件写回保护并发和迟到结果。"
    - "超时不是外部服务未执行的证明。"
  appliesTo:
    - "需要异步研究、生成和通知的个人应用。"
  notFor:
    - "消息中间件吞吐量基准。"
---

# 定时任务不是队列：让 Agent 后台任务及时执行并可恢复

> **Fundlix v2.2.2 公开模块 · Worker：** Worker 接住原任务身份、租约、上下文和报告合同，停止/再打开沿原执行记录；可能已发出但无回执的请求不因新 Worker 而自动重做。 [固定源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/worker.mts) · [对应测试](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/worker-composition.test.mjs)。此处为源码与测试定位，不是新一轮实测或生产验收。


假设一份研究报告生成两分钟，而调度每五分钟扫描一次任务表。正常排队等待可能接近五分钟，增加模型超时无法缩短这段时间。这里的数字是教学假设。频繁扫描也可能增加空闲数据库开销。

固定场景是每日生成一份合成研究报告。网页发起一次临时研究，和时钟到点生成晨报，都应该走同一个提交入口。时钟只决定「何时创建哪个任务」，数据表决定「这项工作有没有存在」，worker 决定「谁正在执行」。如果 Web 进程和定时器同生共死，发版时刚好跨过触发时间，恢复后就要能从计划账本找出漏掉的 occurrence。单机可以分进程，不必立刻引入消息平台；但不同进程共用主机和数据库，也不等于高可用。

## 两个触发入口，一份持久任务

提交事务保存任务 ID、获准输入版本和状态。提交后发起短唤醒；若唤醒失败，定时扫描发现同一条任务，而不是再创建一份。HTTP 202 只是触发被接受。

| 环节 | 记录 | 恢复边界 |
| --- | --- | --- |
| 入队 | ID、版本、授权 | 事务失败则无任务 |
| 领取 | attempt、租约、执行身份 | 过期后核对外部效果 |
| 执行 | 上游请求及已知/未知结果 | 不盲目重复付费 |
| 发布 | 固定报告版本 | 重启后原 ID 读回 |

## 短事务领取

假设 jobs 表包含 id 主键、due_at、state、run_id、lease_until，以下为独立设计片段，未做实际执行：

```sql
WITH candidate AS (
  SELECT id FROM jobs
  WHERE state = 'pending' AND due_at <= now()
  ORDER BY due_at, id
  LIMIT 1 FOR UPDATE SKIP LOCKED
)
UPDATE jobs j
SET state = 'running', run_id = $1,
    lease_until = now() + interval '2 minutes'
FROM candidate c WHERE j.id = c.id
RETURNING j.*;
```

提交事务后才调用模型；完成写回同时核对任务 ID、运行标识、状态和租约有效期。长任务续租，迟到的旧进程不能提交结果。[PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html) 对 SKIP LOCKED 的说明指出它适用于队列式争用，而不是普通一致性查询。

租约不撤销外部请求。发送后连接断开可能已计费或已通知，应保存 unknown 与 attempt 身份，先对账再决定重试；无法确认就明确暴露恢复选择。

### 不要把租约当成重试策略

实际实现要决定哪些任务可被重新领取。示例 SQL 只会领取 pending；运行中超时的任务需要显式复核后转回可领取，或换一个新的执行标记并保存旧 attempt。未开始付费阶段的任务通常更适合重试；执行结果未知的外部动作先查账，不能被扫描器直接改成 pending。

考虑两个 worker：A 领到任务后卡在模型返回，B 在租约过期后接手；A 又先于 B 返回。若完成时只检查任务 ID，就会把半小时前的旧结果写进现在的报告。条件更新必须核对当前执行标记和仍有效的租约，并与报告发布记录放在同一事务里；更新不到一行，A 就没有发布资格。对于供应商请求或邮件，这只能约束本地写入，撤不回已经发出的网络请求。需要投递时再用[事务 Outbox](/articles/agent-app-transactional-notification-outbox)解开报告提交和外部发送，不要求生成任务假装掌握收件箱结果。

<span id="web-挂了-为什么要让-worker-继续跑"></span>
<span id="先把「没在运行」分成三种"></span>
<span id="web-恢复了-先看谁没动"></span>
<span id="一个进程、一把锁、一条记录"></span>
<span id="两个地方都写着-已领取"></span>
<span id="最容易误读的那一秒"></span>
<span id="换版时断线-先找哪条记录"></span>
<span id="我会怎样演练"></span>

## 只恢复 Web，怎样确认后台原任务还在做

单机运维先区分开机未启、异常退出和操作者明确停机。`systemctl enable` 不证明当前进程健康，`start` 不证明下次开机会启动；由管理员停止也不是崩溃演练。隔离测试里记录两个角色的 `InvocationID`（比可能复用的 PID 更接近启动身份），只修复 Web，Worker 的启动身份应保持不变。已批准的包、维护意图不清或交接未完成时，暂停自动写入，不把 `inactive` 一律当故障。

在 **v2.0.3 固定历史**里，[systemd 读回](https://github.com/hpoenixf/fundlix/blob/v2.0.3/scripts/deploy/read-hosted-systemd.py)校验角色路径和启动时间，但即使 Web、Worker 都活着，`schedulerLease` 仍可能是 `unknown`；[调度锁](https://github.com/hpoenixf/fundlix/blob/v2.0.3/src/postgres/scheduled-worker.mts)只约束哪个 Worker 可消费，不证明当天的任务尚未被领取。[当时的任务状态投影](https://github.com/hpoenixf/fundlix/blob/v2.0.3/src/gui-host/daily-watch.mts#L132-L143)把 `claimed` 对外显示为 `unknown`。先读三个独立事实：同一时间槽只有一条 occurrence、原 Run 的状态和原交付回执。领取窗口中的三次合成读数（unknown→同一 Run→已完成）见[固定旧文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/recover-web-worker-without-duplicate-jobs.md)；它不是远端执行已停止的证明，也不代表当前表结构。

复测应选择隔离环境：仅让 Web 异常退出，检查原 Worker 未换；在相同计划/时间槽上只读原 Run 与结果，再提交同一合法启动请求，确认不会另造任务。真正存在邮件发送时仍须核对对应投递事实，不要为了检查进程重复发送。Pod/container/systemd 等宿主可以更换，任务与外部效果身份仍需复用原合同。

## 升级之后，昨天排队的邮件按哪条规则发？

假设报告生成后还要发邮件。我们用这一步做一次版本切换演练。v1 的任务只保存收件人和摘要，约定用固定语言立即发送。v2 允许选择语言和时区，在收件人当地早上九点发送。新版 Worker 能读出旧消息，却给缺失字段填了当前个人偏好。一封原本该立即发出的邮件，就这样被推迟到了明天。

我会先写一个混合版本测试。让 v1 在中午入队，暂停消费，改掉个人偏好，再让 v2 接手。只要当前权限仍然有效，这封邮件就应该按原约定的语言立即发送。撤销权限再跑一次，预期发送次数为零。旧任务保存的是当时的意图，执行时仍要检查现在的权限。

| 接手时能确定什么 | 怎么处理 |
| --- | --- |
| 旧约定明确，新格式能完整表达 | 确定性地转换，保留原任务身份和幂等键 |
| 旧约定明确，新格式只能表达定时发送 | 按版本交给仍支持立即发送的处理器 |
| 无法确定收件人或发送时点 | 暂停并请求确认，不从当前偏好猜测 |
| 上一次发送后断线，送达情况未知 | 先按原尝试记录对账，升级本身不能作为重发依据 |

上线顺序也要测。先让所有可能接单的 Worker 都能读两个版本，再启用 v2 写入。模拟回滚时，留一条 v2 消息在队列里，验证只懂 v1 的 Worker 拿不到它。最后把一条 v1 消息从死信队列放回来。只要延迟任务、重试或死信重放还可能带回旧消息，就得保留兼容读取或经过验证的转换路径。

## 从例子到验收

模拟两个 worker 竞争、提交后唤醒失败、领取后进程退出、租约过期的旧执行迟到，以及外部模拟器执行后丢响应。检查任务没有丢、过期执行不能发布、未知效果不被无条件重做。真实第三方仍需单独验收。

Fundlix 已有[定时研究和交付合同](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/schedule-delivery.md)，上述 SQL 不代表它的现有实现。未来外部事件与消息接入见[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)。
