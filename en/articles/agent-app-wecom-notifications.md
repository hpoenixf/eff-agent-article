---
title: "Connecting a Personal Agent to WeCom Research Alerts"
description: "Start with authorized one-way WeCom group push and isolate provider-specific protocols, secrets and delivery outcomes."
readingBrief:
  takeaways:
    - "Adding a channel does not require duplicating research tasks."
    - "Each adapter owns provider payloads and business receipts."
    - "Notification permission is not research execution permission."
  appliesTo:
    - "Personal application developers with an authorized WeCom test group."
  notFor:
    - "Live rollout, personal WeChat direct messages or bidirectional chat claims."
---

# Connecting a Personal Agent to WeCom Research Alerts

If a personal Agent already sends email, adding WeCom should not duplicate scheduled research. Research runs once; authorized channels deliver independently.

This is a planned design. See [Tencent Cloud's public integration guide](https://cloud.tencent.com.cn/document/product/1759/128391) for group bot setup. Actual account scope, provider message formats and business responses still need verification in WeCom developer documentation and an authorized test group. No live integration is claimed.

## Start with one-way push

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

## Separate notification and research authorization

A group may have many members. Send only authorized public summaries by default; protect private report links with application authorization on every access. If group messages later trigger research, independently verify sender, event identity, replay and allowed operations. An outbound webhook is not authentication.

Test synthetic text in the authorized group, then simulate rejection, timeouts and revocation. Verify message retries do not rerun models. WeCom and shared delivery are [Planned](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md) for Open ETF Agent; compare the [Lark design](/en/articles/agent-app-lark-notifications).
