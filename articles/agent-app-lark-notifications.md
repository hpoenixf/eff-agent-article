---
title: "研究提醒发到 Lark：什么时候该从群 Webhook 换成应用机器人？"
description: "从一份已保存的研究早报出发，比较固定群推送与个人订阅，走一遍绑定收件人、撤销积压通知和实际回读。"
readingBrief:
  takeaways:
    - "只往一个固定群发早报，Webhook 就够了；要由用户订阅或解绑私聊，才需要应用机器人和身份绑定。"
    - "收件人来自已授权的订阅，不是报告正文里的名字。撤销后，旧任务不能借着新订阅发送。"
    - "分别查平台是否接受、目标用户是否看见、报告链接是否对这个用户开放。"
  appliesTo:
    - "准备给个人 Agent 加群提醒，或由固定群扩展到按人订阅的开发者。"
  notFor:
    - "将设计示例当成已上线的 Lark 集成、投递时效承诺或组织级数据授权。"
---

<span id="为个人-agent-接入-lark-从研究报告到群消息"></span>

# 研究提醒发到 Lark：什么时候该从群 Webhook 换成应用机器人？

同一份早报，发到我指定的测试群，和发给所有订阅它的人，是两个不同的需求。前者的收件地址是部署时定好的；后者必须能回答：**这个人是谁，他现在还同意接收吗？** 下面用一份合成早报说明两种做法。本例没有创建真实应用，也没有发送消息。

## 先选择接入方式

| 需要什么 | 用什么 | 需要自己负责什么 |
| --- | --- | --- |
| 只往一个固定群单向推送 | [自定义群机器人](https://open.larksuite.com/document/uAjLw4CM/ukTMukTMukTM/bot-v3/use-custom-bots-in-a-group) | Webhook 留在服务端，遵守群配置的关键词、IP 或签名校验 |
| 私聊、按人订阅，或依据群成员事件调整投递 | [应用机器人](https://open.larksuite.com/document/client-docs/bot-v3/bot-overview) | 应用与租户、接收者类型、绑定状态、回调和撤销 |

## 通知来自固定报告

先保存报告，再用它的固定版本生成标题、简短摘要和受保护的链接。向测试群发送的文字可以只有「示例早报已生成」。共享群不需要看到私人组合或报告全文。把报告版本、渠道和目标关联到投递记录：研究已完成而消息超时时，查原次投递，不重新做研究。

<span id="lark-机器人进阶-个人身份绑定与群订阅怎样可靠生效"></span>

## 从应用身份到正确的收件人

假设读者希望改为私聊。让他从已经登录的业务账号完成绑定，并把应用、租户、接收者类型、平台标识及绑定版本一起保存。邮件地址或显示名不能代替这个过程。[官方入门](https://open.larksuite.com/document/home/develop-a-bot-in-5-minutes/configuration)演示了应用凭证与 `open_id`；[消息示例](https://open.larksuite.com/document/ukTMukTMukTM/uYzM3QjL2MzN04iNzcDN/send-message-card/send-messages-using-card-json-data)也说明了群使用的 `chat_id`。由服务端读取绑定，不让模型从正文里挑一个收件人。

## 群订阅不是永久发送许可

周一，群在第 3 次订阅期间生成了一条待发早报。周二群退出，周三又加入。只检查「群现在已加入」，就会把周一的旧消息补发出去。应把待发记录绑定到**那一轮**订阅；群退出时取消未派发记录，重新加入创建新一轮。已发出的旧消息需单独核对，不能因为撤销就声称收回了。

按[官方事件订阅指南](https://open.larksuite.com/document/home/develop-a-bot-in-5-minutes/step-5-configure-event-subscription)验证回调及其应用、租户和群范围；重复回调按事件标识去重，无法判断先后的事件先核对当前成员状态，核对不了就暂缓发送。如果加入时补发刚出的报告，让补发和正常发布沿用同一个「目标＋报告版本＋订阅轮次」标识，避免一份报告触发两次。平台的去重参数不能代替自己的投递记录。

## 验收要到真实客户端

用获准的测试账号和合成报告，分别检查三件事：平台返回了业务成功；正确的群或私聊里看得到；用接收者而非开发者的账号能打开报告。再让群退出、重新加入，回放一份旧的待发通知；它不应该出现在新订阅里。这个反例比反复发送一条正常消息更能检验订阅设计。

相关设计见 [Fundlix 的应用接入路线图](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/docs/plan/application-integration-roadmap.zh-CN.md)；路线图说明计划范围，不是线上验证记录。

<span id="为个人-agent-接入企业微信-用群机器人交付研究提醒"></span>

## 另一个渠道：企业微信群机器人（接入规划）

企业微信是另一种渠道，不是第二个研究任务。以下仅为未实际接通的规划：群机器人创建可参考[腾讯云接入指南](https://cloud.tencent.com.cn/document/product/1759/128391)。实际账号范围、平台消息协议与业务返回值仍需在企业微信开发者文档和测试群核实，未宣称真实接通。

### 单向推送起步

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

### 群消息与研究授权分离

群中可能有多个用户。默认只发送获准公开摘要，私人报告链接每次打开都核对应用权限。若将来支持消息触发研究，独立验证发送者、事件身份、重放和允许操作，不能把外发 webhook 当认证。

先用合成文本在测试群验证，再模拟拒绝、超时与撤销，确认消息重试不重跑模型。企业微信与统一投递仍为 Fundlix 的[计划工作](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)。

[翻修前的完整原稿](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/articles/agent-app-wecom-notifications.md)
