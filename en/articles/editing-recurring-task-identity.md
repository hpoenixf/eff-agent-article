---
title: "After a Watch Changes, What Happens to Yesterday’s Report and the Queued Alert?"
description: "A website monitor and two Fundlix queries show how to preserve the reason for an alert, reject stale edits, replay a lost save receipt and decide which queued messages may still go out."
readingBrief:
  takeaways:
    - "The subscription can survive a threshold change while each report retains the threshold that triggered it."
    - "An expected revision detects a stale form. An operation key identifies a retry after a lost response."
    - "Switching from A to B and back to A can leave an obsolete alert that matches the current target."
  appliesTo:
    - "Developers building recurring research, monitoring and subscription management."
  notFor:
    - "Readers looking for a market feed tutorial or measured email delivery rates."
---

# After a Watch Changes, What Happens to Yesterday’s Report and the Queued Alert?

Yesterday stock A rose 4% and my watch sent an alert. Today I raised the threshold from 3% to 5%. Imagine opening yesterday’s record and reading this.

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

A single management page can keep subscription S and retain each effective configuration as an immutable revision. Another design retires the old task and creates a linked successor when the target changes. Let’s use the first design.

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

One implementation records **the earliest revision whose alerts are still eligible**. Switching back to A moves that boundary to revision 10. M belongs to revision 8, so the sender can stop it. A cosmetic rename can leave the boundary alone. This lets every save advance the edit revision without cancelling mail on every rename.

Threshold changes need a product decision. If users expect fewer alerts immediately, recheck pending events against the new threshold. Keep the 4% observation and its original trigger and add a delivery outcome such as “withheld after threshold increase.”

Skip obsolete checks at pickup. A running check may finish after the switch. Attach its result to the original revision and check eligibility again before handing the message to the channel. There is still a gap between that last check and external acceptance. A database commit cannot recall an email already handed off. If the receipt goes missing, keep the original delivery identifier and record the outcome as unknown. See [The Daily Brief Is Ready. Why Not Just Send the Email Again?](./open-etf-agent-daily-mail-unknown.md)

## Following one record through Fundlix

The stock, sites and timeline above are teaching examples. Two places in the Fundlix recurring research code make the design questions concrete.

Start with history. At [revision d8d4b5d, the occurrence writer](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/src/gui-host/daily-postgres.mts#L418-L441) saves the question and its revision. The [management view](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/src/gui-host/daily-watch.mts#L154-L196) exposes the current question on the watch. Its history entries include run identifiers but omit the question revision at execution. [Issue #996](https://github.com/hpoenixf/fundlix/issues/996) tracks that gap alongside stale edits and retries. A reader should be able to identify the old target in the list and open the original report without exposing the full internal prompt.

Then look at [the eligibility queries for ordinary mail and a brief copy](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/src/gui-host/daily-postgres.mts#L509-L541). Just a few lines apart, the latter compares question revisions while the former checks recipient versions and other conditions but omits that comparison. Knowing I am still the recipient tells you little about whether I still want alerts about A. [Issue #995](https://github.com/hpoenixf/fundlix/issues/995) describes the risk to reproduce. The code alone cannot establish that an obsolete email reached anyone in production.

For a regression test, replace the delivery channel with a function that counts calls per message. Replay the timeline. Expect zero calls for M. Then trigger a fresh alert under revision 10 and expect exactly one call for it. **A completely disabled sender would pass the first assertion.**
