---
title: "Agent 报告保存后，如何立即通知又不丢消息：事务 Outbox"
description: "从报告发布与通知之间的故障窗口出发，用事务 Outbox、即时唤醒、独立渠道领取和有界续跑维护可靠投递。"
readingBrief:
  takeaways:
    - "报告状态和待投递事实应在同一业务事务提交。"
    - "即时唤醒负责降低延迟，独立扫描负责恢复遗漏。"
    - "按渠道、事件与目标去重，但外部未知效果仍需对账。"
  appliesTo:
    - "需要在报告完成时立即通知并容忍后台进程重启的开发者。"
  notFor:
    - "保证严格一次远端投递或已测的生产延迟指标。"
---

# Agent 报告保存后，如何立即通知又不丢消息：事务 Outbox

我的个人研究 Agent 保存一份日报之后，希望立即收到消息。若先保存报告，再直接请求邮件或机器人，进程可能在两步之间退出。若先发送再保存，则可能发送了一个尚未存在的报告链接。

这与普通后台任务队列的区别是：此处需要把已经发生的业务状态变化与未来的外部副作用可靠关联起来，而不是再建一个研究执行器。

## 报告和待投递记录一起提交

采用 [Transactional Outbox 模式](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)。报告发布事务中写入已经获准的通知意图，用 event_id、channel、target_ref 唯一约束建立投递身份。下例假设已有表、唯一约束、事件身份及事务权限校验；SQL 是设计片段，不是现有项目的 schema：

```sql
BEGIN;
UPDATE reports
SET state = 'published'
WHERE id = $1 AND revision = $2 AND state = 'ready';
-- Application verifies one authorized transition; otherwise roll back.
INSERT INTO delivery_outbox(event_id, channel, target_ref, due_at, state)
VALUES ($3, $4, $5, now(), 'pending')
ON CONFLICT (event_id, channel, target_ref) DO NOTHING;
COMMIT;
```

实际实现必须在更新后核对影响行数，并在事务中验证事件和目标授权；更新失败就回滚，不能继续插入通知。若提交响应丢失，先按原事件身份读回是否已经提交。

## 唤醒不是事实，定时扫描才是恢复入口

提交成功后，Web 进程可以发一次短后台唤醒，处理该报告的到期投递。唤醒丢失或达到平台执行时限时，记录仍在数据库；周期任务补偿。空闲时减少无意义轮询的价值，取决于实际数据库休眠策略与可接受恢复延迟，不假定某个固定扫描间隔适合所有项目。

邮件和 Lark 分开消费，不让一条渠道失败挡住另一条。领取使用原队列的短事务、租约和条件写回，参见[持久任务队列](/articles/agent-app-durable-job-queue)。

假设首次唤醒时有 12 条已经到期的记录，本轮最多领取 10 条。接下来可以继续处理当时剩余的 2 条。续跑沿用最初的 cutoff；刚刚延期的失败记录不因墙上时钟推进而在同一轮再次被领取。这样能避免一个失败目标连续占满本轮预算。限制轮数与总时长，剩余任务交给独立扫描。

## 把通知失败限制在通知本身

| 观察 | 处理 |
| --- | --- |
| pending 且已到期 | 检查消费者、环境与下一次扫描 |
| retry | 检查暂时错误、退避和次数预算 |
| canceled | 核对订阅与账号是否已撤销 |
| accepted | 保留平台回执；客户端实际可见仍需独立核对 |
| unknown | 核对原 attempt，再决定是否补发 |

验收可以使用合成报告、两个模拟渠道和可控时钟：报告提交后即时唤醒成功；故意让唤醒失败，下一轮扫描找到同一事件；一个渠道临时失败，另一个继续；固定 cutoff 阻止本轮反复领取延期记录；外部已接收但响应丢失时，不无条件重发。

Open ETF Agent 已有[定时研究与邮件投递机制](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/schedule-delivery.md)，统一多渠道投递仍在[后续应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)。本文给出扩展设计，未声称上述 SQL、回执或延迟已经在真实服务验证。
