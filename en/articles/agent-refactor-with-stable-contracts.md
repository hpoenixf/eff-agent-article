---
title: "How to Refactor a Live Agent Without Breaking Its Contracts"
description: "A synthetic briefing agent shows how to move one responsibility at a time, hand off in-flight work, and verify a cutover through outcomes users can observe."
date: 2026-12-14
tags:
  - Agent Architecture
  - Engineering Practice
readingBrief:
  takeaways:
    - "Define what users must still be able to do before moving code; hand off one responsibility per batch."
    - "A shadow path can compare decisions, but only one executor should be allowed to cause an external side effect."
    - "Verify old tasks, original artifacts, and unknown outcomes, not just successful new requests."
    - "Roll back routing for new work without rewinding work that has already been accepted or committed."
  appliesTo:
    - "Teams gradually migrating execution, storage, tools, or delivery in a live agent."
  notFor:
    - "This is not a production migration report, benchmark, or guarantee of zero downtime."
---

# How to Refactor a Live Agent Without Breaking Its Contracts

Imagine an agent that turns public documents into a sourced briefing for a team. A colleague submits the documents and can later reopen the briefing from its original link. You are preparing to extract execution from the web service. In a demo, the new path produces an impressive briefing. Then a task accepted before the switch loses its progress, and refreshing the page runs it again. A path that works on its own is not necessarily ready for cutover.

This is an **independently constructed teaching scenario**. The flow, examples, and acceptance table are not production evidence and do not depict a real project.

## Start with the promises that must survive

An architecture diagram asks what calls what. A migration starts with what the user was already promised. The briefing agent need not generate identical prose every time. It should reopen a saved briefing under its original identity, make the source versions used at the time available for review, and avoid starting new work on reconnect. Different wording from a different model is normal. Silently pointing a saved citation at a newer document is a broken contract.

A connection and a task have different lifetimes. Closing a page, losing the network, and requesting cancellation are different events. A task may continue after disconnect, and acknowledging a cancellation request does not mean cancellation has taken effect. Write these differences as observable outcomes before designing the interface. Also distinguish a new implementation from new behavior. If cancellation semantics or the report format must change, name and version that contract change rather than hiding it inside a refactor.

## Hand off responsibilities, not directories

Start with a workflow that already exists, preferably on the side that can be read and compared. For example, make the new workspace open a saved briefing through a stable read boundary. Check that the report identity and source versions match what the old workspace shows. Do not move the executor, generate a second report, or teach the old workspace about the new storage layout. If this check fails, the problem is limited to reading and interpretation.

Next compare acceptance decisions. Given the same command and authorization, do both paths accept it, recognize an existing task, or return a clear rejection? A shadow path emits a decision but does not run tools or write a result. It can add read load and is not a substitute for cutover testing. Its value is exposing divergences without turning one check into two real executions.

Only then transfer execution authority. Send newly accepted tasks to the new path while the old path finishes what it already owns. Give a task one executor at a time; do not depend on two executors happening not to write concurrently. If in-flight work must move, first define the ownership transfer, a recoverable checkpoint, and a way to reject a late write from the previous owner. Without them, a handoff is not an ordinary retry.

| Migration boundary | Can change | Must not change with it |
| --- | --- | --- |
| Read a saved artifact | Page, query, storage adapter | Report identity, original body, and source versions |
| Accept new work | Implementation behind the entry point | Authorization decisions and duplicate-request semantics |
| Hand off execution | Scheduling, executor, and model adapter | In-flight ownership, committed results, and side-effect boundaries |

## Accept the change using failures and user outcomes

The most revealing tests run **between the decision and its acknowledgment**, not midway through the happy path. Switch after the old path accepts a task but before it commits. Disconnect another client after commitment but before it sees success. Then let a notification request time out after sending. The first two cases check who finishes the work and whether the original result can be read back. The last reminds us that no acknowledgment is not proof of no effect.

In the briefing scenario, mark uncertain delivery as pending reconciliation. Use a provider receipt or idempotency guarantee if the provider actually offers one. Otherwise, do not resend simply to find out what happened. The UI should distinguish a saved report from a confirmed notification. Streamed text is progress, not a committed result.

Hold inputs, authorization, and source material constant when comparing paths; independently generated prose need not match word for word. When reopening the same committed report, however, verify that its original body and citations have not been replaced. These are different checks: one asks whether the new implementation follows the rules; the other asks whether old facts have been rewritten. Test counts, compilation, and request latency do not answer either question.

### A public implementation: who checks, and who commits?

[Fundlix v1.3.0](https://github.com/hpoenixf/open-etf-agent/blob/v1.3.0/docs/handoffs/v1.3.0-core-owner-boundaries.md) preserves three distinct boundaries. **Session retains the final write:** it uses the original transaction and rejects a write if the worker no longer holds the claim. **Runtime determines whether a recovered final result can be returned:** after restart, it validates the original history through the original Tool Host. **Tool Host verifies tool evidence:** for example, it checks a refusal with the child or specialist that owns the decision, without dispatching a tool or spending budget.

If the client never saw success, the first move can be to check the original result and its evidence rather than rerun the work. The missing acknowledgment is a test condition from the teaching scenario above. The public release documents the ownership and readback boundaries; it is not a report of a production incident.

### After switching back, check yesterday and tomorrow separately

The [Daily Worker switch-back experiment](https://github.com/hpoenixf/open-etf-agent/pull/233) offers a reusable test. Checking only that the page opens can miss a failure: yesterday’s report remains visible, but the worker sends it again. Yesterday must return the same report and receipt without replaying uncertain delivery. Tomorrow must start fresh on the original executor. Add a counterexample: a [second local process must not take over while the original executor still holds a valid claim](https://github.com/hpoenixf/open-etf-agent/pull/239).

Refusing to resend prevents duplication; it does not prove receipt. If the product must confirm delivery automatically, it also needs a queryable receipt or an idempotency protocol. The [architecture panorama](./agent-independent-evolution-panorama.md) records the experiment and its limits.



<span id="why-did-one-subagent-change-hold-up-our-work-for-an-entire-day"></span>
<span id="why-did-one-rule-spread-across-modules"></span>
<span id="shared-state-defeats-file-boundaries"></span>
<span id="old-compatibility-promises-quietly-become-permanent-costs"></span>
<span id="tests-inherit-obsolete-contracts-too"></span>
<span id="parallel-work-depends-on-boundaries-not-just-headcount"></span>
<span id="leave-each-problem-with-the-right-owner"></span>
<span id="further-reading"></span>

## A real retrospective: one Child change reached two stores and recovery

On October 25, 2026 an earlier private research Agent's Child work was blocked: one handoff rule was interpreted in a recovery codec exceeding five thousand lines, an in-memory store and a PostgreSQL store, and two changes touched all three. The problem was not too few folders but multiple owners of one decision; even an encapsulated publication candidate leaked a mutable reference. The refactor separated the Human acceptance fact, Child business decision, storage's original transaction/concurrency controls and the Run's final state. Parallel work was organized by shared invariants rather than paths.

Old pending Main @39/@44 readers with no current consumers were retired; still-consumed HIO @41 and composite Child @43 requests retained original identity, arguments and tool descriptions. This is a historical protocol decision, not a current public compatibility guarantee. Red tests also require precise attribution: a PostgreSQL case failed at a 1.5-second helper wait before the business assertion; improving coordination preserved that assertion. Other obsolete fixtures used `type:"web"` while the then-current input required `agentId`: migrate the real input rather than revive the obsolete product contract. On October 27 the defined offline/PG/fixture engineering scope passed; production, live-model quality, maintenance efficiency and complete data scope were not independently established.

[Fixed historical edition and its concrete prevention rules](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/agent-runtime-refactor-one-day-blocked.md). Retiring readerless protocols must not erase useful historical facts or negative assertions.

## Put a small migration table in the Spec

Use it when the executor, write path, evidence semantics, or client state protocol changes. Routine feature work and directory moves with no semantic change do not need it.

| What to record | Briefing agent example |
| --- | --- |
| What moves in this batch | Entry for new executions, not old reports or the delivery channel |
| What promise survives | The original link still opens the original report; reconnect does not start a task |
| Who accepts and who drains | New path accepts new tasks; old path finishes tasks it already accepted |
| What evidence is enough | For an in-flight task, a commit without client acknowledgment, and a delivery timeout, compare task identity, original body, source versions, and duplicate execution |
| When to pause and how to roll back | If a report changes version or a task runs twice, stop admitting new work to the new path; keep committed results and reconcile in-flight work |
| When the old path can retire | No new work arrives, in-flight tasks have known owners, history remains readable, and shutdown does not replay unknown outcomes |

A rollback is not a database rewind. It cannot unmake an external call. Route new tasks back as one action; handle accepted, committed, and uncertain work as separate actions. Each batch can then be explained, verified, and stopped on its own.

For long-lived responsibility boundaries, see [how the four layers evolve independently](/en/articles/agent-independent-evolution-panorama). To apply the table, start with the [existing Spec and acceptance workflow](/en/articles/agent-spec-driven-development-panorama). Principles identify the boundary; the Spec turns a particular handoff into a testable promise. For public examples of agent engineering, see [Fundlix](https://github.com/hpoenixf/fundlix).
