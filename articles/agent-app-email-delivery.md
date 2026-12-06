---
title: "Agent 发出邮件之后：怎样证明研究提醒真的送到了？"
description: "沿一条个人研究通知，从 SMTP 接纳、供应商回执到收件箱和报告权限，解释可追踪投递和未知结果。"
readingBrief:
  takeaways:
    - "SMTP 接纳不是收件箱可见，更不是用户已阅读。"
    - "通知消费原报告版本，重试投递不应重新生成报告。"
    - "连接断开后的未知结果要与明确拒绝分开处理。"
  appliesTo:
    - "为个人早晚报和研究完成提醒接入邮件的开发者。"
  notFor:
    - "邮件到达率保证或已验证的服务商排名。"
---

# Agent 发出邮件之后：怎样证明研究提醒真的送到了？

假设我的个人研究 Agent 已保存早报，后台显示邮件发送成功，但收件箱里没有看到。这不一定意味着发送函数出错，也不一定意味着应该再跑一次研究。

## 先建立投递事实

| 观察 | 可以证明什么 |
| --- | --- |
| 报告已提交、通知已入队 | 本地存在待发送记录 |
| SMTP 在 DATA 结束后返回成功 | 接收服务器承担后续投递或转发责任 |
| 供应商记录成功投递 | 对应供应商所能确认的传输阶段 |
| 受控收件箱实际显示 | 此次消息在该客户端可见 |
| 点链接并打开正确报告 | 应用认证及原报告访问成功 |

[RFC 5321 第 6.1 节](https://www.rfc-editor.org/rfc/rfc5321.html#section-6.1)规定服务器在接受 DATA 后承担投递责任。它不保证邮件进入特定的收件箱分类，也不能证明阅读行为。

## 配置一条可独立验收的通道

使用自己拥有或有权使用的发信域，按照服务商文档配置 SPF、DKIM 和适用的 DMARC 策略。SMTP 凭据放在受控服务端配置中，启用 TLS 验证。测试发送只面向获准邮箱。正式收件人由账户和订阅决定，模型不负责填写任意地址。

同一份报告可有多个通知目标，但每次投递应有稳定 ID。下面是独立的内部记录示例，不是实际服务商请求：

```json
{
  "deliveryId": "demo-delivery-001",
  "reportRevision": "sample-report-v3",
  "channel": "email",
  "recipientRef": "authorized-test-account",
  "state": "pending",
  "messageId": "<demo-delivery-001@example.invalid>"
}
```

Message-ID 有助于对账，不是 SMTP 的全局幂等键。提交前生成稳定标识，后台记录 attempt、状态和必要的非敏感回执；实际 SMTP 地址、报告私密正文和凭据不写公开日志。

## 重试的是邮件，不是研究

如果 SMTP 返回明确的暂时拒绝，按策略退避重试；永久拒绝需要更正配置或目标。若 DATA 已发送但最终响应丢失，发送方可能无法确定是否被接纳。应保留 unknown，按服务商日志、Message-ID 和受控收件箱核对，再决定补发。即使相同 Message-ID 也不能保证远端不会产生副本。

撤销订阅应取消未派发记录；已经交给外部服务的消息可能无法撤回。链接本身不能成为永久访问凭据，每次访问仍按报告权限验证。

## 怎样完成一次验收

先用合成邮件验证发信域、TLS、平台回执与实际收件箱。然后保存合成报告并从同一 ID 投递；点击链接确认权限。最后用模拟传输覆盖临时错误、永久错误、发出后断开及重复触发，确认不会重新生成报告或盲目补发。

Open ETF Agent 已有[定时研究与邮件投递合同](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/schedule-delivery.md)。多渠道统一投递是[后续路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)的一部分。邮件、[Lark](/articles/agent-app-lark-notifications)与[企业微信](/articles/agent-app-wecom-notifications)共用稳定报告身份，但保留各自的送达证据。
