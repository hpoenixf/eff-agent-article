---
title: "After an Agent Sends Email: What Counts as Delivery?"
description: "Follow a personal research notification from SMTP acceptance to provider receipts, inbox visibility and report authorization, including uncertain outcomes."
readingBrief:
  takeaways:
    - "SMTP acceptance is not inbox visibility or user reading."
    - "Notifications consume committed report revisions; delivery retries should not regenerate reports."
    - "A lost response must remain distinct from explicit rejection."
  appliesTo:
    - "Developers adding email to personal briefings and research-completion alerts."
  notFor:
    - "Guaranteed deliverability or measured provider rankings."
---

# After an Agent Sends Email: What Counts as Delivery?

Suppose my personal research Agent has committed a briefing and the backend reports email success, yet the message is absent from my inbox. That does not necessarily mean the sending function failed, and it is not a reason to run the research again.

## Establish separate delivery facts

| Observation | What it establishes |
| --- | --- |
| Report committed and notification queued | A local pending delivery exists |
| SMTP success at the end of DATA | The receiving server assumes delivery or relay responsibility |
| Provider reports delivery | The transport stage observable by that provider |
| Actual message in a controlled inbox | This message is visible in that client |
| Link opens the correct report | Application authentication and original report access work |

[RFC 5321 section 6.1](https://www.rfc-editor.org/rfc/rfc5321.html#section-6.1) defines responsibility after SMTP accepts DATA. It does not guarantee a particular inbox category or that the user has read the message.

## Configure an independently testable channel

Use a sending domain you own or are authorized to use; follow the provider's SPF, DKIM and applicable DMARC instructions. Protect SMTP credentials server-side and verify TLS. Send test messages only to authorized accounts. Production recipients come from account and subscription records, not arbitrary model-generated addresses.

One report may have several notification targets, but each delivery needs a stable identity. This is synthetic internal data, not a provider request:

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

Message-ID assists reconciliation; it is not a global SMTP idempotency key. Generate a stable identity before submission and keep attempt state and necessary nonsensitive receipts. Do not put actual addresses, private report bodies or credentials in public logs.

## Retry delivery, not research

Back off and retry a clearly temporary SMTP rejection according to policy; permanent rejection requires corrected configuration or a different authorized target. If DATA was sent but the final response was lost, acceptance may be uncertain. Preserve unknown and reconcile using provider logs, Message-ID and a controlled inbox before resending. Even an identical Message-ID does not guarantee remote deduplication.

Revocation cancels undispatched notifications; an external service may not be able to recall accepted messages. Links are not permanent access credentials: check report authorization on each access.

## Acceptance

First send a synthetic message and check domain configuration, TLS, provider response and inbox visibility. Then commit a synthetic report, deliver its original ID and open the link as the recipient. Use a fake transport to cover temporary and permanent failures, lost responses and duplicate triggers. Verify that the model is not rerun and unknown sends are not blindly repeated.

Fundlix already documents [scheduled research and email delivery](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/schedule-delivery.md). Shared multi-channel delivery is in the [application roadmap](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md). Email, [Lark](/en/articles/agent-app-lark-notifications) and [WeCom](/en/articles/agent-app-lark-notifications#connecting-a-personal-agent-to-wecom-research-alerts) can share report identity while keeping channel-specific evidence.

<span id="the-daily-brief-is-ready-why-not-just-send-the-email-again"></span>

<span id="two-failures-that-look-identical-to-the-sender"></span>

## Morning and evening briefs: do not rerun on missing confirmation

| What the sender can establish for this brief | What that does not establish | How to serve the reader |
| --- | --- | --- |
| The report exists; email was off for this occurrence | The mail system is broken | Open the saved report; opt in for future runs if wanted |
| The relay acknowledged acceptance | It landed in the primary inbox or was read | Check inbox categories and spam; keep the original accessible |
| The acknowledgement was lost after submission | Nothing was sent, or another send is safe | Link the same report, retain the unknown status and do not replay automatically |

The phrase *this brief* matters. Today’s 9 a.m. brief is not tonight’s 8 p.m. brief. Tomorrow morning is not a retry of today. Prevent a duplicate attempt for the same slot; don’t suppress the next legitimate report.

## Which brief belongs in the email?

Suppose the saved brief compares this quarter with the same quarter last year. Ask the model to “write a shorter email version” and it might call the change quarter-on-quarter. Every number can survive intact while the comparison becomes false. Readers thought they were looking at two formats. They got two different claims.

[Fundlix’s documentation at v1.0.10](https://github.com/hpoenixf/open-etf-agent/blob/v1.0.10/docs/local-gui-daily-watch.md) distinguishes link digests from full-text delivery. Not every message includes the full report by default. **When full-report delivery is selected for each watch**, the plain-text part carries that occurrence’s Markdown body; the HTML part formats the same material for mail, including headings and lists. The goal is the same research, not a pixel-for-pixel copy of the webpage.

That suggests a short diagnostic sequence: identify the date and slot, reopen its report, then check its mail record. Receiving the evening brief is no evidence that the morning one arrived. Generating a substitute is no proof that the original survived.

## Exercise: disconnect after the relay receives the body

In [the test pinned to v1.0.10](https://github.com/hpoenixf/open-etf-agent/blob/v1.0.10/test/scheduled-smtp-daily.test.mjs), the mail server runs locally. It can accept the message body and then drop the connection. The test can count how many messages it actually received, a view a real sender normally does not have.

In a checkout of v1.0.10, use Node 26 (26.8.1 or later within that major release), OpenSSL and Python 3 at `/usr/bin/python3`. Python is used to read the two parts of the captured messages. If dependencies are already installed, skip the first command:

```sh
npm ci
node --test --test-name-pattern='two native Watch slots' test/scheduled-smtp-daily.test.mjs
```

No real recipient, SMTP password or paid model is needed. Follow just three observations:

1. On a normal day, the morning and evening slots submit one email each. Checking each slot twice concurrently does not turn two emails into four.
2. The test opens both messages. The plain text matches the corresponding report. The HTML retains its heading and list. The two slots have different message IDs.
3. For the following morning, the test server receives a third email and drops the acknowledgement. The app records “unknown.” Restart and check again: the server still has three messages, not four.

This does not promise that every real email arrives. It proves something smaller and more useful: **when delivery is uncertain, the reader still has the original and the system does not send a duplicate just to make the uncertainty go away.**

[Full earlier edition](https://github.com/hpoenixf/fundlix-article/blob/0bc129ceef3c5577ce895ff539fa8c82bd6d500e/en/articles/open-etf-agent-daily-mail-unknown.md)

What if the user changes the watch before the email leaves the queue? [Follow a pending alert through two target changes](./editing-recurring-task-identity.md).
