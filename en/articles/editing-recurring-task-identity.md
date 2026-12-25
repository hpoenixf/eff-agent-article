---
title: "After a Watch Changes, What Happens to Yesterday’s Report and the Queued Alert?"
description: "A website monitor and two Fundlix queries show how to preserve the reason for an alert, reject stale edits, replay a lost save receipt and decide which queued messages may still go out."
readingBrief:
  takeaways:
    - "The subscription can survive a threshold change while each report retains the threshold that triggered it."
    - "An edit revision detects a stale form, an identity epoch separates comparable observations, and an operation key recognizes a retry after a lost response."
    - "Switching from A to B and back to A can leave an obsolete alert that matches the current target."
    - "A final eligibility check protects messages not yet handed off; an unknown delivery outcome is not permission to resend."
  appliesTo:
    - "Developers building recurring research, monitoring and subscription management."
  notFor:
    - "Readers looking for a market feed tutorial or measured email delivery rates."
---

<script setup>
import { withBase } from 'vitepress'
</script>

# After a Watch Changes, What Happens to Yesterday’s Report and the Queued Alert?

Start with a teaching example. Yesterday stock A rose 4% and my watch sent an alert. Today I raised the threshold from 3% to 5%. Imagine opening yesterday’s record and reading this.

> Stock A reached the 5% threshold. Actual gain 4%.

The stock never changed. A perfectly valid alert now looks like an arithmetic error. All the history page had to do was look up today’s settings while rendering yesterday’s event.

Now suppose I switch the watch from A to B. Which stock gained 4% yesterday? An email about A is still in the queue. Should it go out?

## What can change within one subscription?

Consider a fictional website monitor. Yesterday I asked for a notification after three consecutive failures. Site A failed exactly three times in a row. Today I raise the threshold to five to cut down on mail. When a colleague asks how many incidents A had this month, I still want a single timeline. When I open yesterday’s incident, I need to see that three failures were enough at the time.

If I switch the monitor to B, counting every incident under that subscription will no longer answer my colleague’s question.

**Put the edited title next to yesterday’s event. Can a reader still tell what happened?** Then ask which events can still be counted together.

| Edit | Reading the past | Running the next check |
| --- | --- | --- |
| Three consecutive failures become five | Keep yesterday’s threshold of three | Keep A’s subscription and apply five to new checks |
| Replace an alias with the official name of the same endpoint | Keep the incident under A | Resolve the stable identifier before creating another monitor |
| Switch from A to B | Count yesterday’s failure only against A | Start B with its own observations |
| Switch from uptime to certificate expiry | Keep incident counts separate from days to expiry | Reconsider the baseline even if the domain is unchanged |

Start with the target, purpose and data scope. Then identify any domain fields that change how a reader interprets old records. A ticker may need a market to identify a security. When a recurring research task changes sources, check whether coverage is comparable before reusing yesterday’s baseline.

An agent adds another wrinkle. Rephrasing “watch A” as “keep an eye on A” changes the prompt while the target may stay the same. “Switch to the other one” can change the target in a few words. Resolve stable identifiers where possible. When the reference is ambiguous, show the proposed target and ask the user to confirm.

## Two questions to answer on save

A single management page can keep subscription S and retain each effective configuration as an immutable revision. Another design retires the old task and creates a linked successor when the target changes. The latter makes the boundary more obvious, but readers must locate history across two tasks, and scheduling, links and analytics must handle their relationship. For a continuous management entry point, the former fits better. Neither design can omit historical attribution.

Use the first design below. Separate three identifiers instead of making one version counter answer every question:

- **Subscription ID (S):** the management entry point for viewing, pausing and editing a recurring subscription, not the identity of each execution.
- **Edit revision:** advances with every effective configuration save, including schedule, threshold and delivery settings. It protects concurrent edits and binds executions to configuration snapshots.
- **Identity epoch:** advances when a change in target, purpose or data scope breaks comparability. Re-admitting the same named target produces a new epoch. This isolates comparison baselines and lets product policy revoke outstanding alerts from the previous epoch.

For example, revisions 7 and 8 both monitor A and belong to epoch 1. Revision 9 switches to B and epoch 2; revision 10 switches back to A and epoch 3. The new A session cannot automatically inherit the old A session’s execution state. A user may explicitly aggregate several epochs by stable target to examine A’s long-term trend, but each historical detail retains its original revision and epoch. There is no need to invent an identifier for every field: record a separate boundary only where comparison or revocation really needs one.

<figure class="recurring-task-figure">
<picture><source media="(max-width: 700px)" :srcset="withBase('/diagrams/recurring-task-identity/identity-en-mobile.svg')" /><img :src="withBase('/diagrams/recurring-task-identity/identity-en.svg')" alt="Revisions 7 and 8 of subscription S monitor A in epoch 1. Revision 9 switches to B, epoch 2. Revision 10 switches back to A, epoch 3. Message M remains attributed to revision 8, epoch 1." loading="lazy" /></picture>
<figcaption><strong>Figure 1 · Edit revisions and identity epochs advance separately</strong><br />Teaching model: sharing a management entry does not mean sharing an observation baseline. <a class="diagram-original" :href="withBase('/diagrams/recurring-task-identity/identity-en.svg')">Open full-size diagram</a></figcaption>
</figure>

An execution record should be able to resolve its subscription, revision, epoch and safe configuration summary, keeping the observation, trigger reason, original report reference and a separate delivery state. History reads the snapshot rather than interpreting today’s prompt. If a legacy row has no reliable snapshot, display an explicit “Earlier task; target unconfirmed” label and preserve its report link rather than filling the gap with the current title.

These are proposed design semantics, not a claim that every field already exists in Fundlix.

Two people open revision 7 of S, which monitors A. Lin changes the check time to nine and saves revision 8. Chen still has revision 7 open and wants to switch to B.

**Which revision did Chen edit?** A target check alone would pass because A is still A. Submitting the entire old form would undo Lin’s change. Check authorization and the expected revision, write the configuration and switch the current revision in one transaction. On a stale write, show Chen the latest settings for review. [HTTP If-Match](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1) can carry the precondition. A [database transaction](https://www.postgresql.org/docs/current/tutorial-transactions.html) can preserve the previous configuration if the switch fails.

**Has the service already applied this save?** Chen refreshes the form, keeps the nine o’clock slot and submits operation K to move from revision 8 to 9. The database commits just as the connection drops. The retry still expects revision 8. Checking the current revision first would report a conflict for an operation that succeeded.

After checking authorization, look up K within the user and workspace. For the same payload, return the original receipt “S, 8 → 9, A → B.” Reject a different payload under K. Only a new operation needs the expected-revision check. Enforce key uniqueness and commit the change and receipt together so concurrent retries apply the change once. [AWS on idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) explains why identical parameters alone cannot establish intent.

## By the time the worker picks up the email, A is back

Pause the sender and try the following sequence. Assume switching targets revokes alerts for the previous target that have yet to reach the delivery channel.

| Time | Event |
| --- | --- |
| 08:58 | Revision 8 watches A and queues email M |
| 09:00 | Revision 9 switches to B |
| 09:02 | Revision 10 switches back to A |
| 09:03 | Resume the sender and pick up M |

The recipient matches. The subscription is still S. The target is A again. All three comparisons pass, yet M lost permission to go out at nine.

This is a classic A→B→A problem: the current value happens to equal the earlier one, but the intervening transition still matters. Comparing only the site name admits M incorrectly. Requiring every notification’s edit revision to equal the current revision instead rejects legitimate messages queued before a rename or schedule change.

The identity epoch distinguishes those cases. M belongs to epoch 1 while the current epoch is 3; it is no longer eligible even though both targets are A. A cosmetic rename advances the revision without changing the epoch, so pending alerts can still qualify. An equivalent implementation can record the earliest eligible revision since a transition, but an explicit epoch is easier to read when later grouping observations.

Threshold changes need a product decision. Two choices make sense: apply the new threshold only to future observations while delivering old events under their original rules; or, when the user expects fewer messages immediately, requalify unsent events under the new threshold. In the latter case, keep the original 4% observation and trigger reason, and add a delivery outcome such as “withheld after threshold increase.” Neither policy rewrites the original report or transfers a baseline across epochs.

Unsubscribing, revoking recipient authorization and replacing a target are not merely parameter changes: new notifications cannot borrow expired permissions. If the user explicitly requests one final summary before retiring an old watch, record that scoped exception and its expiry rather than letting the model infer it from an ambiguous edit.

## Enforce cancellation where the side effect happens

A check can take minutes from trigger to email delivery, perhaps across a process restart. Cancelling alerts only when the task is saved misses emails that an old execution queues later. Checking identity only when research begins also fails because the user can edit during research.

<figure class="recurring-task-figure">
<picture><source media="(max-width: 700px)" :srcset="withBase('/diagrams/recurring-task-identity/delivery-en-mobile.svg')" /><img :src="withBase('/diagrams/recurring-task-identity/delivery-en.svg')" alt="Bind the version and epoch at trigger. At pickup, skip obsolete work that has not started. Running work keeps its original report, but delivery checks eligibility again before handoff. If a handoff outcome is unknown, keep the original delivery identifier rather than resend." loading="lazy" /></picture>
<figcaption><strong>Figure 2 · Cancellation checks and channel handoff are different boundaries</strong><br />Teaching path: report attribution remains unchanged while delivery eligibility may change. <a class="diagram-original" :href="withBase('/diagrams/recurring-task-identity/delivery-en.svg')">Open full-size diagram</a></figcaption>
</figure>

Use three different decisions, not three new scheduling systems:

1. **Trigger and pickup:** bind the effective revision and epoch when enqueueing work. On pickup, skip cancelled or obsolete work that has not started, avoiding unnecessary research.
2. **Report persistence:** if an old check was already running and finishes after the switch, the result still belongs to its original revision. Write the historical observation of A under its original conditions, without mixing it into B’s baseline or deleting its report to cancel mail.
3. **Before handoff:** claim a pending message under the same delivery identifier. In a transaction, check that the delivery state, identity epoch, recipient authorization and applicable policy still permit sending, and record the handoff attempt. Recovery and retry must recheck eligibility rather than treat a previous claim as permanent permission.

There is still a gap between the final check and external acceptance. If the user switches during that gap, a database transaction cannot recall a request already handed to the mail provider. Holding an edit lock across a network request is unwise, too: a timeout or process exit still cannot prove the provider never received it. For a stricter business guarantee, acknowledgement can wait until every in-flight handoff from the old epoch has settled, ensuring no further old notification is handed to the channel after the edit is acknowledged. A message already accepted by the mail provider may still arrive later. To promise that a user will never receive an old notification after acknowledgement, wait for verifiable final delivery or successful cancellation, not merely the end of a send request. If the channel cannot establish that outcome, do not make the promise; be explicit about the handoff boundary and the cost of waiting or reduced availability.

Ordinary asynchronous notifications should therefore distinguish “withheld,” “handed off” and “handoff outcome unknown.” If the receipt is lost, retain the delivery identifier and unknown state rather than blindly resending. Verify separately whether the provider can accept that identifier idempotently. See [The Daily Brief Is Ready. Why Not Just Send the Email Again?](./agent-app-email-delivery.md#the-daily-brief-is-ready-why-not-just-send-the-email-again)

## Following one record through Fundlix

The stock, sites and timeline above are teaching examples. Two places in the Fundlix recurring research code make the design questions concrete.

Start with history. At [revision d8d4b5d, the occurrence writer](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/src/gui-host/daily-postgres.mts#L418-L441) saves the question and its revision. The [management view](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/src/gui-host/daily-watch.mts#L154-L196) exposes the current question on the watch. Its history entries include run identifiers but omit the question revision at execution. [Issue #996](https://github.com/hpoenixf/fundlix/issues/996) tracks that gap alongside stale edits and retries. A reader should be able to identify the old target in the list and open the original report without exposing the full internal prompt.

Then look at [the eligibility queries for ordinary mail and a brief copy](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/src/gui-host/daily-postgres.mts#L509-L541). Just a few lines apart, the latter compares question revisions while the former checks recipient versions and other conditions but omits that comparison. Knowing I am still the recipient tells you little about whether I still want alerts about A. [Issue #995](https://github.com/hpoenixf/fundlix/issues/995) describes the risk to reproduce. The code alone cannot establish that an obsolete email reached anyone in production.

For regression tests, use an independent synthetic watch, replace its delivery channel with a per-message invocation counter, and pause the process at several points. One timeline covers only one ordering, so check these scenarios separately:

| When the edit occurs | Expected observation |
| --- | --- |
| Another edit succeeds before a stale form is saved | Reject the stale write; a retry of an already committed save returns its original receipt |
| The old check has not started | Skip unnecessary work; the current epoch still runs normally |
| Old research is claimed but unfinished | Preserve the old report’s attribution; no channel call for the old epoch’s pending email |
| Old mail is claimed but not handed off | Recheck fails and records “withheld”; the new epoch still sends once |
| Channel accepts the request but the receipt is lost | Preserve the original identifier and unknown outcome; do not redeliver on the assumption it failed |

For the A→B→A example, expect zero channel calls for M. Then trigger a fresh alert under revision 10 and expect exactly one call. **A completely disabled sender would pass the first assertion.** History must also locate the original report from an old event. Hiding old records is not a valid fix for misattribution. These are proposed regression scenarios, not completed test results.

The goal is neither to make every edit succeed nor to erase the old task everywhere at once. Editing, execution, history and delivery must each respect the correct identity boundary. Only then can a small settings change leave yesterday’s facts intact.

<style scoped>
.recurring-task-figure { margin: 26px 0; }
.recurring-task-figure picture, .recurring-task-figure img { display: block; width: 100%; height: auto; }
.recurring-task-figure figcaption { margin-top: 12px; font-size: 14px; line-height: 1.7; }
</style>
