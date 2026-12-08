---
title: "Which Trading Day Should Monday’s Market Brief Cover If It Runs on Tuesday?"
description: "Follow a delayed Hong Kong market brief to decide when its schedule, instructions, trading date, quote evidence and account access become authoritative, then test a run that crosses midnight."
tags:
  - finance
readingBrief:
  takeaways:
    - "Identify a batch by its scheduled time. Define the target date separately for a recap, a live snapshot and a manual trial."
    - "Keep research conventions in editable instructions. Scheduling fields and quote timestamps come from their respective sources."
    - "On recovery, preserve the batch configuration, recheck data and authorization, and accept the result from the current attempt."
    - "Use distinct prices from adjacent trading days to test a delayed report, including its target date, comparison date and saved history."
  appliesTo:
    - "Teams designing or testing scheduled financial briefs, cross-time-zone reports and delayed runs."
  notFor:
    - "A general queue setup tutorial or a validation of automated trading strategies."
---

# Which Trading Day Should Monday’s Market Brief Cover If It Runs on Tuesday?

> Every afternoon, give me a recap of how Tencent traded today.

Suppose the Monday brief is queued at 16:30 Hong Kong time while the Agent responsible for executing it is temporarily unavailable. The user then edits the task to say “just show the closing price and trading value” and changes a personal response preference. On Tuesday the Agent recovers and receives Monday's request.

If it reads the task detail again, it sees the newly edited instructions. If it interprets “today” using the date it starts, it might fetch Tuesday's intraday price. If the brief also needs the user's holdings, the authorization confirmed when the task was created might have expired. Each of these decisions is straightforward in a regular chat. Put them in a single delayed run and they can conflict.

This is a teaching scenario drawn from work on a research Agent's scheduling, execution instructions and background authorization. It raises a question more specific than whether the task ran again. **Which research commitment should this run fulfil, and what can it decide at execution time?** The answer determines both how the task is saved and where each number in the report comes from.

## 1. Decide which time gives “today” its meaning

We compared three requests in a test environment. All mentioned Tencent and the afternoon. The required data differed.

| User request | Execution time saved in the test | Scheduling basis |
| --- | --- | --- |
| Recap the full day's trading in the afternoon | 16:30 Hong Kong time | Allow the scheduled session and closing auction to end |
| Check intraday performance in the afternoon | 15:30 Hong Kong time | The user wants an intraday observation |
| Check the stock at three in the afternoon | 15:00 Hong Kong time | The user specified a clock time |

On a regular Hong Kong trading day, continuous trading ends at 16:00. The closing auction follows, with random closing between 16:08 and 16:10. The application recommends 16:30 for a full-day recap. When that time arrives, the Agent still needs to check whether the source has updated. The latest available snapshot might be from 15:45. The exchange calendar says when trading is scheduled to end. The data source says when the price in hand was observed. Together they tell the Agent whether a closing-price claim is justified. [HKEX securities market trading hours](https://www.hkex.com.hk/Services/Trading-hours-and-Severe-Weather-Arrangements/Trading-Hours/Securities-Market?sc_lang=en)

Creating the task establishes an **execution rule**. As the schedule comes due, this occurrence gets a **scheduled time**. If the batch waits or is retried, its actual start can move later. Which trading day belongs in the report depends on what the task asks for. Monday's full-session recap belongs to the trading day associated with Monday's slot. A task that explicitly asks for “the latest quote when this runs” can use the actual start to decide what to fetch. A manual trial has no original scheduled occurrence. Its interface can let the user choose a trading date or state the date the trial will use.

[![Teaching diagram. The Monday batch is created at 16:30 and starts at 10:00 on Tuesday. It still targets Monday's session, and the quote's observation date is checked independently.](../../visuals/en/financial-briefing-time-contract/report-clocks.svg)](../../visuals/en/financial-briefing-time-contract/report-clocks.svg)

[Play the three stages in order](../../visuals/en/financial-briefing-time-contract/report-clocks.svg#play)

Stream processing distinguishes event time from processing time. A report adds a business question: **What determines the date of the research subject?** An overnight US market brief produced in the morning in Beijing can describe New York's previous trading day. The user receives it today, the exchange closed yesterday, and the data source still has to tell us which period its last observation belongs to. [Apache Beam on event time and processing time](https://beam.apache.org/documentation/basics/)

In this case the system stores both the scheduled time and actual start. Scheduling and creation readback have also been tested. The execution entry point still anchors the conversation to the actual start, so consistently binding a delayed run to its original trading day remains a design to verify. Monday's batch can survive intact in the queue. Whether the report describes Monday depends on what happens farther down the execution path.

## 2. An available quote can still leave the closing conclusion unresolved

When a quote received at midday carries an evening timestamp, subtracting eight hours can look like an adequate time-zone fix. In one observed sample, two query paths returned the same instrument and price. One timestamp was in the future and the other was plausible. Their seconds and milliseconds agreed, and the wall-clock readings differed by exactly eight hours. The application used the timestamp actually returned by the second path after corroboration. If the checks fail, it can retain the quoted price and mark the observation time as unverified.

This illustrates what a calendar contributes. It says that a value **has had a chance to exist by now**. If the source has yet to produce a matching observation, the Agent can report the last verified intraday price with its time, or say the data is unavailable. Attaching the server's current time to an older quote preserves the number while changing its financial meaning.

In a delayed run, **newer data can make it easier to fetch the wrong observation**. If Tuesday has also closed, requesting the “two latest closes” calculates Tuesday's move from Monday. Monday's brief needs Monday's close and the prior trading day's close. The target session and comparison session need to be bound together. Relabelling the title as Monday leaves both prices attached to the wrong calculation.

There is a stricter version of the research task. “Produce Monday's recap on Tuesday” can use a Tuesday query for Monday's historical close. “Reconstruct the judgment that was possible at Monday's close” also depends on which information was public then and what was revised on Tuesday. That requires stronger evidence about data versions and availability times. A date field alone cannot provide it. For metric definitions and reproducible evidence, see [Financial Data: Time, Definitions and Reproducibility](./031-fintech-data-time-and-reproducible-numbers.md).

## 3. Rewrite the prompt to settle what can be agreed in advance

“Recap Tencent's trading today” is enough to start a conversation. Give it to a future Agent to execute independently and several questions remain. Should the return use yesterday's close or today's open? What can the report deliver if trading value is unavailable? How should an intraday snapshot be presented differently from a close? If the Agent decides afresh every day, a week's reports can read smoothly and still be hard to compare.

First the model extracts the task, then application code validates the identified instrument, market, schedule and frequency. Once the required conditions are present, a separate model call writes the execution instructions. This second call receives the user's words, the identified objective and the validated plan. It returns the instructions only. An intraday brief can be saved in this form:

> Look up today's trading in Tencent Holdings. Report the latest verifiable price, its move from the previous trading day's close, the quote timestamp and the source. If the report runs during the session, label it as an intraday observation. If the market is closed or the source has yet to update, state the trading date of the data available.

The instructions make the evidence, comparison basis and missing-data behavior explicit. Formulas, thresholds and observation windows specified by the user carry through unchanged. “Tell me what 1+1 is in two minutes” already stands on its own. Market, frequency and clock time remain the responsibility of schedule validation. Turning the 16:30 schedule into a data cutoff inside the prose would change the research definition. The prompt writer can make the work explicit. The plan determines when it starts, and the source determines which price can be cited as of which time.

A form or a fixed template can also work. A small set of standardized briefs makes fixed fields easy to audit and saves a model call at creation. When users bring their own analysis methods, formulas, sample criteria and delivery formats, the number of fields grows quickly. This case keeps stable scheduling rules structured and leaves open-ended research requirements in editable prose. In two real model-backed task creations in a test environment, the extra call took about six seconds each. Changing only the time retains the existing instructions. A failed generation falls back to the validated original task requirements. The task card, detail page and conversation history read back the same saved content, so the user can inspect what will run.

## 4. Which batch should follow a task edit?

“Lead with the conclusion in future replies” and “lead with the conclusion in this daily brief” look almost identical in a prompt. Their scope becomes visible when the user changes preferences next week. The former applies to subsequent chats. The latter belongs to the saved task. Scheduled reports in this implementation use their saved instructions, and interactive conversations read the current personal memory. If a new preference should govern an existing brief, the user can edit its task instructions.

There is a further distinction between the task template and an instantiated batch. At enqueue time, the implementation copies the task configuration and the scheduled time. Editing the template changes the configuration used to create later batches. Monday's already queued batch retains its original instructions. Pausing or deleting the task applies the appropriate cancellation rules to runs. If Monday's batch was never created and the scheduler only considers a catch-up after recovery, the applicable version depends on which plan state is available to that recovery path. A promise to recreate past batches that never entered the queue would require version-effective intervals or an explicit rule for missed occurrences. A saved batch snapshot can cover only a batch that already exists.

[![One task creates two report batches. The old batch retries with the instructions copied at enqueue time, and the new batch uses the edited instructions. Both check data and authorization at execution.](../../visuals/en/financial-briefing-time-contract/batch-snapshots.svg)](../../visuals/en/financial-briefing-time-contract/batch-snapshots.svg)

Memory editing offers a revealing counterexample. A background extraction starts before the user deletes a memory, then reads its candidates after the deletion. It finds no matching entry and writes the old preference back as a new record. Checking the deleted entry's version cannot catch this insert because the insert has no prior entry. The system needs to ask **whether the user revoked this work's ability to write after it began**. In this case a successful deletion advances an account-level memory write generation and the earlier extraction conflicts at commit. Whole-page edits check the version of the list the user opened, catching changes made while the user was editing. These are both version checks, applied to different things. [The lifecycle of Agent Memory](./026-agent-memory-forget-durable-effects.md) · [Versioned AI Writeback](./agent-app-versioned-ai-writeback.md)

## 5. Check account access and the right to commit at the point of action

If a task moves from public market data to “take my holdings into account,” its saved instructions describe what the user wants to query. After the user confirms background access, the service keeps encrypted credentials separately by account. On execution it checks the current access token and account ownership, then supplies the token to the approved read-only tool. A refreshed token is checked for ownership again. When a refresh response arrives late, the service also checks whether the credential it started with has already been replaced, preventing the old response from overwriting current state. Expired authorization affects the account-backed report. Tasks that only need public quotes retain an independent execution path. The division between access and refresh tokens in OAuth 2.0 offers a useful reference. [RFC 6749 §1.5](https://www.rfc-editor.org/rfc/rfc6749.html#section-1.5)

The same reasoning appears on the execution side. Monday's batch may have multiple attempts. Once the first loses its right to run, the second continues under the original batch identity. Both attempts might return complete prose. The current attempt alone can commit. An isolated test delayed the old attempt until a new one took over and confirmed that the stale result was rejected and the batch linked to one readable report. Replaying the original delivery did not claim the finished batch again. The report and its success state are committed together, so the user can open the report from the run history. The articles on claiming, leases and delivery cover those mechanisms in detail. A financial brief adds one more check: whether that successfully saved report used the right session. [Scheduled research](./agent-autonomous-scheduled-research.md) · [Claiming, retrying and recovering background jobs](./agent-app-durable-job-queue.md)

## 6. A test that exposes a wrong trading date

If two days use identical test prices, selecting the wrong date can accidentally produce the expected return. Three **synthetic** closing prices make the error visible:

| Trading day | Synthetic close |
| --- | ---: |
| Previous Friday | 300 |
| Monday | 330 |
| Tuesday | 297 |

Enqueue the Monday closing recap at its original time, hold execution, then release it after Tuesday closes. Monday's report should compare 330 with 300 for **+10%**. Taking the latest pair at actual execution compares 297 with 330 for **−10%**. Both calculations are arithmetically correct. Only one fulfils Monday's task. Check the target date, basis date and the source observation time in the report so that a coincidentally correct result cannot hide an incorrect query.

Next remove Monday's close from the test source and see whether the system silently substitutes Tuesday's record. Add a control task that explicitly requests the latest data at execution time. Tuesday's data now belongs in that result. Finally, reopen the saved historical reports and check their batch associations. This is an acceptance-test design for cross-day semantics. Scheduling, saved-instruction readback and execution recovery have separate test evidence. The combined cross-day case remains to be verified.

Returning to the opening scenario, the version of the task Monday's batch should use, the account data Tuesday's run can access and the session represented by the final price each need their own evidence. The easiest part of recovery is sending the same words to a model again. Delivering the recap depends on giving **what was already agreed, what must be observed, and what must be authorized** their correct points in time.
