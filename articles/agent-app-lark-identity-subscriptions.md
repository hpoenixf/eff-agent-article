---
title: "Lark 机器人进阶：个人身份绑定与群订阅怎样可靠生效"
description: "从个人研究提醒出发，设计应用机器人私聊身份绑定、群成员回调去重和订阅撤销，避免发错人或重复推送。"
readingBrief:
  takeaways:
    - "应用机器人身份、租户和接收者类型需要一起绑定。"
    - "群加入与移出是订阅生命周期事件，不等于任意执行授权。"
    - "重复、迟到的回调与待发送记录必须受当前订阅版本约束。"
  appliesTo:
    - "已经理解群 Webhook，希望增加获准私聊和动态订阅的个人项目开发者。"
  notFor:
    - "已上线的 Lark 私聊、全组织数据读取或双向 Agent 会话承诺。"
---

# Lark 机器人进阶：个人身份绑定与群订阅怎样可靠生效

当我只想将研究早报发到固定测试群时，自定义群机器人足够简单。但若以后想让获准的使用者自己绑定私聊，或者允许某个测试群订阅新的研究报告，就需要应用机器人和一条独立的订阅生命周期。

本文为个人 Agent 的进阶接入设计，没有实际创建应用、调用真实消息接口或接收事件。固定群的起步方式见[Lark 通知](/articles/agent-app-lark-notifications)。

## 从应用身份到正确的收件人

在有授权的 Lark 测试租户创建应用，启用机器人能力，按官方文档申请最小发送和事件权限，配置可用范围并发布对应版本。[Lark 应用机器人入门](https://open.larksuite.com/document/home/develop-a-bot-in-5-minutes/configuration)展示用 tenant_access_token 和 open_id 发消息；[官方消息示例](https://open.larksuite.com/document/ukTMukTMukTM/uYzM3QjL2MzN04iNzcDN/send-message-card/send-messages-using-card-json-data)还说明群消息使用 chat_id。

不能把一个邮箱字符串直接当作已绑定的 Lark 用户。让获准的应用账号完成身份验证和绑定，存储平台标识及对应应用、租户、类型与版本，解除绑定后不再允许后续发送。邮箱仅作为辅助人工核对信息。以下是内部绑定的合成投影：

```json
{
  "appRef": "research-demo",
  "tenantRef": "test-tenant",
  "targetType": "open_id",
  "targetRef": "bound-user-001",
  "bindingRevision": 3
}
```

私聊发送 adapter 读取批准的绑定，按实际接口组装消息。以下只展示请求体形态，不包含真实请求：

```js
// Resolve the recipient and token from authorized server-side state.
const payload = {
  receive_id: authorizedRecipient.openId,
  msg_type: 'text',
  content: JSON.stringify({ text: 'Synthetic research report ready' }),
  uuid: stableDeliveryAttemptId
}
// POST /open-apis/im/v1/messages?receive_id_type=open_id
// Authorization: Bearer <server-side tenant access token>
```

检查 HTTP 与平台业务码，保存必要回执。uuid 等平台去重参数只在官方规定的范围和时间内使用，不能替代应用自己的持久投递身份。

## 群订阅不是永久发送许可

使用[官方事件订阅指南](https://open.larksuite.com/document/home/develop-a-bot-in-5-minutes/step-5-configure-event-subscription)配置受保护的 HTTPS 回调。使用官方 SDK 或当前协议校验原始请求签名、加密、Verification Token、应用和租户；URL challenge 与成员事件分别处理。只接受授权范围内的群，具体成员事件名及权限在实际接入时从开发者控制台核对。

每次加入群创建一轮订阅，移出或管理员撤销使该轮失效。重复事件按事件身份去重；不能只靠到达时间判定乱序事件的先后。若无法从平台得到可靠顺序，应查询当前成员状态或暂停订阅等待核实。

| 情形 | 处理 |
| --- | --- |
| 第一次加入获准测试群 | 建立新订阅版本，可发送一次合成欢迎消息 |
| 重复加入回调 | 不创建第二轮订阅或重复欢迎 |
| 报告已完成且群订阅有效 | 生成绑定该订阅版本的投递记录 |
| 群移出或撤销 | 取消未派发记录；已发出效果单独核对 |
| 迟到的旧事件或旧投递 | 验证当前版本及成员状态，不复活旧订阅 |

如果需要在加入时补一份最近公开报告，订阅建立与补发记录使用同一事务；与报告发布竞争时用唯一键约束同一目标、报告版本和订阅轮次，避免既补发又实时发送同一内容。

## 验收要到真实客户端

在将来的接入测试中，用两个合成账号分别绑定私聊，确保只收到自己的提醒；加入授权测试群，发布合成报告，再移出并验证后续通知取消。模拟重复回调、乱序回调、撤销后积压投递及私聊解绑。消息链接打开时仍由业务应用检查访问权限。

Open ETF Agent 的群推送、后续私聊、事件触发仍为[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)中的计划范围。该设计不承诺已接入 Lark，更不让群事件直接授权模型调用。
