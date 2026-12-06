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

## 从例子到验收

模拟两个 worker 竞争、提交后唤醒失败、领取后进程退出、租约过期的旧执行迟到，以及外部模拟器执行后丢响应。检查任务没有丢、过期执行不能发布、未知效果不被无条件重做。真实第三方仍需单独验收。

Open ETF Agent 已有[定时研究和交付合同](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/schedule-delivery.md)，上述 SQL 不代表它的现有实现。未来外部事件与消息接入见[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)。
