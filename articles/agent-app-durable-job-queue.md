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

## 从例子到验收

模拟两个 worker 竞争、提交后唤醒失败、领取后进程退出、租约过期的旧执行迟到，以及外部模拟器执行后丢响应。检查任务没有丢、过期执行不能发布、未知效果不被无条件重做。真实第三方仍需单独验收。

Open ETF Agent 已有[定时研究和交付合同](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/schedule-delivery.md)，上述 SQL 不代表它的现有实现。未来外部事件与消息接入见[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)。
