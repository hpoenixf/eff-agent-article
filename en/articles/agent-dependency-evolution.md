---
title: "How to Replace an Agent’s Foundations Without Changing the Model"
description: "Keep the model and harness fixed and use one daily brief to review changes to retrieval, storage, providers and replica count."
date: 2026-12-13
tags:
  - Agent Architecture
  - Engineering Practice
readingBrief:
  takeaways:
    - "Freeze the task, evidence cutoff, access rules and budget before changing one dependency at a time."
    - "Qualify database recovery with four fixtures; do not regenerate reports or replay unknown delivery to fill gaps."
    - "Keep one authoritative writer during scaling, and never switch channels just to resend on an unknown outcome."
  appliesTo:
    - "Teams preparing a cutover review for an agent product."
  notFor:
    - "Not a provider benchmark or a record of production cutover completion."
---

# How to Replace an Agent’s Foundations Without Changing the Model

Use this checklist before a cutover. Keep the model and harness fixed to see whether a dependency can be replaced, needs a versioned upgrade, or is ready to retire.

## 1. Freeze one daily brief and classify what changes

Freeze one brief: the same task, evidence cutoff, fund share class, access rules and budget. Change one dependency at a time and keep the old implementation as a baseline. For the handoffs in context, see [Six Layers Behind One Daily Brief](/en/articles/agent-from-four-to-six-layers).

## 2. Data and evidence: replace retrieval without moving old citations

Use the old prospectus, an effective notice, a revision published after cutoff, another share class, and one protected document as fixtures. Run the new retriever read-only first. Test separately what it finds, what it opens and what supports a claim. Old citations keep their original version; revoked access is shown as unavailable, not patched over with a similar source.

## 3. Persistence: move state, not just rows

Bring four fixtures: a delivered report, a recoverable interruption, a notice with an unknown outcome, and a future subscription. Back up the database and workspace together and rehearse restoration first. Check the original report ID and body, recovery of the old task and a single execution of the new occurrence. Equal row counts are not enough.

## 4. Integration: missing data and unconfirmed delivery are different failures

For market data, align observation date, share class, units and confirmed versus estimated values. A timeout is not a flat market. For mail, a missing receipt does not mean nothing happened. Reconcile against the original channel before considering another send.

## 5. What actually changes when you leave a single host?

When both replicas see the same occurrence, only the current writer may commit. Verify a rolling restart on your existing platform first. If Redis is only a cache, clearing it must not lose reports or receipts; if it owns a queue or lease, qualify ownership and recovery again.

## 6. Take this table into the cutover review

| Change | First step | What to observe in isolation | Stop condition |
| --- | --- | --- | --- |
| Retriever or index | Freeze the task, corpus, cutoff and access; shadow-query the new route | The right evidence was read, sources support the report, and historical citations still resolve as permitted | Unauthorized data, shifted references, or unsupported key claims |
| Database | Restore a backup and define the sole writer before and after cutover | Read back the old report, resume recoverable work, preserve unknown sends and run the new occurrence once | Conflicting identities, overlapping write authority, or rollback would lose new commits |
| Market-data or delivery provider | Record timing, data definitions, receipts and idempotency guarantees in the contract | A timeout is distinguishable from no data; unknown delivery does not trigger a second send | Formal success without evidence that the data is usable or the action occurred |

A small personal Agent does not need an abstraction platform for every supplier it may one day change. Put a deliberate seam where a real replacement is needed, specify the few behaviors that must survive, and test with one shared user task. A useful boundary lets the system still tell you where the report is, what supports its claims, and whether the notice was sent.

For more architecture notes and runnable examples, see [Open ETF Agent](https://github.com/hpoenixf/open-etf-agent). If it helps your work, consider starring the project on GitHub.
