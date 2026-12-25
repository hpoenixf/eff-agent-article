---
title: "Lark Research Alerts: When Should a Group Webhook Become an App Bot?"
description: "Follow one saved briefing from a fixed group webhook to personal subscriptions, including binding recipients, canceling queued alerts and checking what the recipient sees."
readingBrief:
  takeaways:
    - "A webhook is enough for one fixed group. Add an app bot and identity binding when people need to subscribe or disconnect a direct message."
    - "Address messages from authorized subscriptions, not names in the report. A new subscription must not deliver a previous one’s queue."
    - "Check platform acceptance, visibility to the intended recipient and access to the report as three separate outcomes."
  appliesTo:
    - "Developers adding group alerts to a personal agent or moving to individual subscriptions."
  notFor:
    - "Evidence of a deployed integration, a delivery SLA or organization-wide access."
---

<span id="connecting-a-personal-agent-to-lark-research-notifications"></span>

# Lark Research Alerts: When Should a Group Webhook Become an App Bot?

Sending a morning briefing to one test group is different from sending it to everyone who subscribed. In the first case the address is fixed at setup. In the second, you must answer: **Who is this recipient, and do they still want this message?** The example below uses a synthetic briefing. No live application was created and no message was sent.

## Choose the integration

| Requirement | Starting point | What you own |
| --- | --- | --- |
| One-way updates to one fixed group | [Custom group bot](https://open.larksuite.com/document/uAjLw4CM/ukTMukTMukTM/bot-v3/use-custom-bots-in-a-group) | Keep the webhook server-side; honor the group’s keyword, IP or signature settings |
| Direct messages, individual subscriptions or membership-driven delivery | [Application bot](https://open.larksuite.com/document/client-docs/bot-v3/bot-overview) | Application, tenant, recipient type, binding, callbacks and revocation |

## Notifications come from immutable reports

Save the report first. Build a short notice from its fixed revision: title, summary and a protected link. A test group might need no more than “Example briefing ready.” Private holdings and full reports do not belong in a shared group by default. Associate the report revision, channel and target with a delivery record. When the report exists but a send times out, reconcile that attempt; do not rerun the research.

<span id="lark-bots-beyond-webhooks-identity-binding-and-group-subscription-lifecycles"></span>

## From application identity to the intended recipient

Suppose a reader asks for a direct message instead. Let them bind from an authenticated application account. Keep the app, tenant, recipient type, platform identifier and binding revision together. An email address or display name is not a binding. The [official tutorial](https://open.larksuite.com/document/home/develop-a-bot-in-5-minutes/configuration) illustrates application credentials and `open_id`; the [messaging example](https://open.larksuite.com/document/ukTMukTMukTM/uYzM3QjL2MzN04iNzcDN/send-message-card/send-messages-using-card-json-data) also shows `chat_id` for a group. The server resolves recipients; the model does not pick names out of a briefing.

## Group membership is not permanent send permission

On Monday an alert is queued during a group's third subscription. The group disconnects on Tuesday and joins again on Wednesday. A check that says only “the group is a member now” will send Monday’s stale alert. Bind pending delivery to **that subscription revision**. Cancel undispatched records on removal, and create a fresh revision on rejoining. An already dispatched message is a separate outcome: revocation is not a recall.

Use the [event subscription guide](https://open.larksuite.com/document/home/develop-a-bot-in-5-minutes/step-5-configure-event-subscription) to verify callbacks, including the app, tenant and authorized group. Deduplicate events by identity. If their order is uncertain, reconcile current membership or pause instead of guessing. If joining also sends the latest briefing, have catch-up and live delivery share one identity for the target, report revision and subscription round. Provider deduplication parameters do not replace that durable record.

## Qualify the real client

Use authorized test accounts and a synthetic report. Check a successful platform business response, visible delivery in the intended group or direct message, and access to the link **as the recipient**, not as the developer. Then remove and re-add the group and replay an old pending notice. It must not appear under the new subscription. This counterexample tests something repeated successful sends cannot.

The [Fundlix application integration roadmap](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/docs/plan/application-integration-roadmap.md) describes the planned scope, not the result of a live deployment.

<span id="connecting-a-personal-agent-to-wecom-research-alerts"></span>

## Another channel: WeCom group bots (integration plan)

WeCom is another delivery channel, not another research task. The following is an unverified integration plan, not a live integration. If a personal Agent already sends email, adding WeCom should not duplicate scheduled research. Research runs once; authorized channels deliver independently.

This is a planned design. See [Tencent Cloud's public integration guide](https://cloud.tencent.com.cn/document/product/1759/128391) for group bot setup. Actual account scope, provider message formats and business responses still need verification in WeCom developer documentation and an authorized test group. No live integration is claimed.

### Start with one-way push

Create a custom push bot in an authorized test group. Store the group webhook in protected server-side configuration. Neither models nor requesters may specify arbitrary outbound URLs; staging uses test targets only. WeCom is not a personal WeChat direct-message API.

A shared internal delivery object could be:

```js
const delivery = {
  eventId: 'synthetic-report-ready-001',
  channel: 'wecom',
  targetRef: 'test-group',
  reportRevision: 'sample-v1',
  text: 'Synthetic research briefing ready: sample-001'
}
```

This is internal data, not a provider payload. The adapter resolves an approved targetRef, builds the actual platform message and checks HTTP and business responses. Lark and email can share the internal contract without sharing provider-specific failure states.

| Outcome | Handling |
| --- | --- |
| Explicit rejection | Record cause, correct configuration or retry within policy |
| Explicit acceptance | Preserve receipt, verify group separately |
| Lost response after dispatch | Mark unknown and reconcile before resending |
| Revoked target | Cancel undispatched records |

### Separate notification and research authorization

A group may have many members. Send only authorized public summaries by default; protect private report links with application authorization on every access. If group messages later trigger research, independently verify sender, event identity, replay and allowed operations. An outbound webhook is not authentication.

Test synthetic text in the authorized group, then simulate rejection, timeouts and revocation. Verify message retries do not rerun models. WeCom and shared delivery are [Planned](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md) for Fundlix.

[Full earlier edition](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/en/articles/agent-app-wecom-notifications.md)
