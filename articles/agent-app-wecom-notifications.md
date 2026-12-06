---
title: "为个人 Agent 接入企业微信：用群机器人交付研究提醒"
description: "从获准测试群的单向推送入手，隔离企业微信平台协议、凭据和投递结果。"
readingBrief:
  takeaways:
    - "增加消息渠道不需要复制研究任务。"
    - "平台协议与业务回执由各自 adapter 负责。"
    - "通知权限不等于研究执行权限。"
  appliesTo:
    - "有获准企业微信测试群的个人应用开发者。"
  notFor:
    - "真实上线、个人微信私聊或双向会话承诺。"
---

# 为个人 Agent 接入企业微信：用群机器人交付研究提醒

若个人 Agent 已经能发送邮件，再增加企业微信，我不希望复制一套定时研究。研究执行一次，获准的多个渠道各自投递。

本文是计划接入设计，群机器人创建可参考[腾讯云接入指南](https://cloud.tencent.com.cn/document/product/1759/128391)。实际账号范围、平台消息协议与业务返回值仍需在企业微信开发者文档和测试群核实，未宣称真实接通。

## 单向推送起步

在获准的测试群创建自定义消息推送机器人，保存该群的 Webhook 到服务端受控配置。不要让模型或请求者任意指定外发 URL；预发只使用测试目标。企业微信不是个人微信私聊接口。

统一的内部投递对象可以是：

```js
const delivery = {
  eventId: 'synthetic-report-ready-001',
  channel: 'wecom',
  targetRef: 'test-group',
  reportRevision: 'sample-v1',
  text: 'Synthetic research briefing ready: sample-001'
}
```

这是内部对象，不是平台请求体。adapter 按批准的 targetRef 解析凭据，生成实际平台消息并检查 HTTP 与业务返回值。Lark 与邮件可使用同一内部输入合同，但保留各自的失败状态。

| 结果 | 处理 |
| --- | --- |
| 明确拒绝 | 记录原因，配置纠正或有限重试 |
| 明确接受 | 保存回执，群端读回另验 |
| 发出后断开 | 标记 unknown，核实后再决定补发 |
| 已撤销目标 | 取消未派发记录 |

## 群消息与研究授权分离

群中可能有多个用户。默认只发送获准公开摘要，私人报告链接每次打开都核对应用权限。若将来支持消息触发研究，独立验证发送者、事件身份、重放和允许操作，不能把外发 webhook 当认证。

先用合成文本在测试群验证，再模拟拒绝、超时与撤销，确认消息重试不重跑模型。企业微信与统一投递仍为 Open ETF Agent 的[计划工作](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)，相关入口见 [Lark 通知](/articles/agent-app-lark-notifications)。
