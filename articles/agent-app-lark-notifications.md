---
title: "为个人 Agent 接入 Lark：从研究报告到群消息"
description: "比较群 Webhook 与应用机器人，从已保存报告生成受控通知，区分平台接受与真实可见。"
readingBrief:
  takeaways:
    - "固定群单向提醒可以先用群机器人。"
    - "收件人来自授权订阅，不由模型决定。"
    - "平台接受、群内可见与链接权限分别验收。"
  appliesTo:
    - "希望把个人研究提醒推送到 Lark 的开发者。"
  notFor:
    - "已上线双向交互或送达 SLA。"
---

# 为个人 Agent 接入 Lark：从研究报告到群消息

当个人 Agent 生成早晚报，我希望在消息应用里看到短提醒，不必反复打开网站。先设计只向明确绑定的测试群发送合成摘要的路径。

## 先选择接入方式

[Lark 官方机器人概览](https://open.larksuite.com/document/client-docs/bot-v3/bot-overview)区分自定义群机器人和应用机器人。固定群单向推送先用前者；需要私聊、交互、用户身份时再评估应用机器人，独立处理权限与回调。

按[自定义机器人指南](https://open.larksuite.com/document/uAjLw4CM/ukTMukTMukTM/bot-v3/use-custom-bots-in-a-group)创建受控测试群机器人。Webhook 是秘密，留在服务端，遵守配置的关键词、IP 或签名校验。下面是假设测试群未启用签名的未执行示例：

```js
const response = await fetch(process.env.LARK_TEST_WEBHOOK, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    msg_type: 'text',
    content: { text: 'Synthetic research briefing ready: sample-001' }
  }),
  signal: AbortSignal.timeout(10000)
})
const result = await response.json()
if (!response.ok || result.code !== 0) {
  throw new Error('Lark did not confirm acceptance')
}
```

接入时核对当前响应合同并处理非 JSON、限流和业务错误；超时可能已经发出，不自动重跑研究。

## 通知来自固定报告

已提交报告的标题、摘要、受保护链接形成消息。收件目标是服务端批准的订阅。用 report_revision、channel、target 关联投递记录，对重复触发本地去重，但不能据此宣称远端恰好执行一次。

| 状态 | 怎样验证 |
| --- | --- |
| 平台接受 | 保存业务回执 |
| 群内可见 | 用授权客户端确认 |
| 链接可打开 | 使用对应账号验证应用权限 |
| 撤销 | 未发送记录取消 |

默认不把私人组合和报告全文发到共享群。先测试合成文本，再测试合成报告链接和失败恢复。Open ETF Agent 的 Lark adapter 仍为[计划接入](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)，不是可启用的既有功能。
