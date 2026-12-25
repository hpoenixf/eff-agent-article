---
title: "Six Layers Behind One Daily Brief: How an Agent Product Evolves Independently"
description: "A fund brief shows why an agent product needs six responsibilities, and what must stay true when the client, evidence, model or harness changes."
date: 2026-12-13
tags:
  - Agent Architecture
  - Engineering Practice
readingBrief:
  takeaways:
    - "Six responsibilities do not require six services. Give the task, its evidence, the report and delivery distinct handoffs."
    - "Hold the task and access scope constant when changing the model, harness or retriever so you can explain the result."
    - "Reopen the original report after a change, and do not replay delivery when its outcome is unknown."
    - "Replace implementations on the same contract, version semantic changes, and retire a dependency only after history and in-flight work are safe."
  appliesTo:
    - "Teams designing long-running agent products or changing their storage, retrieval or delivery stack."
  notFor:
    - "Not a production latency benchmark or evidence that the private deployment has migrated."
---

# Six Layers Behind One Daily Brief: How an Agent Product Evolves Independently

The browser disconnects while a fund brief is still gathering evidence. On their phone, the user finds the original task. The report is saved, but email delivery is still unconfirmed. There is no need to generate it again.

This fictional brief is an architectural test. If the team changes the workbench, model or data source, can users still find the same task, the evidence admissible for that edition, the original report and an honest delivery status? If so, the change stayed within its intended boundary.

<span id="_1-four-layers-form-the-foundation-six-describe-the-application"></span>

<span id="how-do-you-decide-what-to-separate-before-building-a-feature"></span>

<span id="why-add-just-two-responsibilities"></span>

<span id="how-this-differs-from-our-six-layer-request-lifecycle"></span>

## 1. From four layers to six, not two more services

[The original four layers](/en/articles/agent-independent-evolution-panorama) explain the execution foundation: the business defines the result, service orchestration decides when to start and how to deliver, the harness advances the research, and the model interprets and reasons. A long-running product exposes two more responsibilities that change independently:

- **User interaction.** The web app, phone and CLI can evolve on different schedules, but task acceptance, effective cancellation and report publication must mean the same thing. A client accepts intent and lets users confirm or stop an action; it does more than render text.
- **Data and evidence.** Market feeds, search and document sources change independently. The business decides which evidence a brief may use. The evidence layer identifies the originating version, share class, availability time and access rights.

[![A map of six responsibilities](../../visuals/en/agent-from-four-to-six-layers/01-responsibility-map.svg)](../../visuals/en/agent-from-four-to-six-layers/01-responsibility-map.svg)

These are six responsibilities, not six processes or six mandatory steps. The business can recompute a number without a model. Reopening yesterday’s brief should read the saved report, not start new research. The [six-layer request lifecycle](/en/articles/017-prompt-to-answer-six-layer-panorama-v3) asks where a request is stuck. This diagram asks what else must change when you replace one part.

<span id="_2-follow-one-intent-to-four-checkable-facts"></span>

<span id="three-business-clocks-and-one-acquisition-record"></span>

<span id="_3-replacing-the-workbench-three-contracts-between-client-and-service"></span>

<span id="separate-reconnection-duplicate-commands-and-cancellation-races"></span>

<span id="the-dependencies-of-all-six-layers-in-one-brief"></span>

<span id="how-clients-and-services-hand-work-off"></span>

## 2. Follow one brief from intent to delivery

Suppose a brief about an index fund freezes its evidence at 8:30 a.m. for planned delivery at 9:00. A fee notice published at 8:31 cannot be evidence for that edition even if it concerns the previous trading day. If the official NAV is unavailable, say so or show the most recent confirmed value with its date, rather than filling the gap with an intraday estimate. The observation date, evidence cutoff and delivery time do different jobs. Reproducing the original report also requires the material actually used, not the latest result of a fresh search.

1. **Accept the work.** A manual command or a due schedule occurrence has a stable identity. Reconnects, duplicate queue deliveries and restarts do not create another task. An explicit request to research again does.
2. **Get evidence.** Search supplies candidates. The harness checks access, reads original material and records its version and physical page. Business logic can recompute key figures. Finding a link, reading the document and establishing that it supports a claim are different outcomes.
3. **Publish, then deliver.** Streamed text is not a committed report. Save the reviewed body and citations under a stable report ID. Delivery reads that artifact instead of invoking the model again. If an email request times out and acceptance is unknown, record the uncertainty rather than blindly resending through another provider.

[![Distinct evidence, publication and delivery states](../../visuals/en/agent-from-four-to-six-layers/02-daily-brief-failure-path.svg)](../../visuals/en/agent-from-four-to-six-layers/02-daily-brief-failure-path.svg)

A new client must preserve three contracts: **commands** return to the original acceptance result; **state** can recover from a task snapshot and an event cursor; **artifacts** are read by their original ID, subject to current permissions. Polling or SSE can implement that contract. The useful test is to disconnect the desktop at publication and see whether the phone can still open the original report. If cancellation races with commit, the client should distinguish “request received,” “execution stopped” and “report already saved.”

[![Reconnect using the original task](../../visuals/en/agent-from-four-to-six-layers/05-client-protocol.svg)](../../visuals/en/agent-from-four-to-six-layers/05-client-protocol.svg)

<span id="_4-replacing-model-and-harness-which-one-changed-the-result"></span>

<span id="_5-replacing-retrieval-market-data-or-messaging-a-different-fact-or-a-different-integration"></span>

## 3. If you change the model, harness or search, isolate the cause

When a new brief loses a citation, the model may not have asked to read further, the harness may not have delivered the tool or evidence, or publication checks may have let an unsupported claim through. The final text alone does not tell you which.

- **Change the model:** hold the harness, prompt, cutoff, tool permissions and available material constant. Check material claims, citations and behavior when evidence is missing. Identical wording is not the goal.
- **Change the harness:** keep the model and tools fixed. Compare what it sees on the first turn, how it recovers when access to an original fails, and whether it can still deliver supported findings when it runs out of budget. Once individual swaps pass, test their combination.
- **Change retrieval:** use the same source set and put a newer article published after the cutoff conspicuously near the top. Check whether the retriever finds the eligible notice, whether the model reads the right page, and whether that page supports the claim. Old reports still refer to the original version. If access was withdrawn, show that the evidence is no longer readable instead of silently substituting a similar result.

[![Controlled comparisons for the model and harness](../../visuals/en/agent-from-four-to-six-layers/06-model-harness-eval.svg)](../../visuals/en/agent-from-four-to-six-layers/06-model-harness-eval.svg)

The same approach applies to protocol adapters. Two model endpoints can both return text without supporting reliable PDF tool calls. Parsing, physical pages and evidence should not belong to a model provider. The adapter translates tool calls; acceptance still checks the source page and a cold readback. A comparison using the same model and tools isolates harness differences. A comparison of each product’s native setup measures product experience. Do not use one to claim the other.

<span id="_6-migrating-the-database-adding-redis-or-scaling-replicas-where-does-state-live-and-who-can-write"></span>

<span id="engineering-close-up-how-did-we-prove-postgresql-no-longer-stalls-unrelated-work"></span>

<span id="postgresql-or-sqlite-choose-by-deployment-boundary"></span>

<span id="redis-first-prove-what-happens-if-it-is-lost"></span>

<span id="scaling-and-orchestration-do-not-define-business-correctness"></span>

<span id="how-can-old-and-new-coexist-without-both-having-write-authority"></span>

<span id="_7-instrumentation-observability-and-evaluation-use-one-chain-to-decide-what-can-ship"></span>

<span id="sample-traces-not-the-facts-the-business-must-retain"></span>

<span id="trace-failure-back-to-the-first-broken-promise"></span>

## 4. For infrastructure, ask what can be recovered and who can still write

Moving to PostgreSQL, adding Redis or running several workers does not need a deployment tutorial here. Two properties matter to the agent:

- **Rebuild caches; preserve authoritative records.** An index can be rebuilt. Original reports, citations, task ownership and delivery receipts are not caches. After a database change, read the original report by ID. One real PostgreSQL exercise checked that unrelated history remained readable while a write waited for a lock; it was not a production latency benchmark. See the [acceptance record](https://github.com/hpoenixf/open-etf-agent/blob/v1.1.17/docs/handoffs/v1.1.17-typescript-postgres.md) and [the database lock article](/en/articles/agent-postgres-locks-and-async-boundaries).
- **Several instances can run without several writers claiming authority.** Stop the old worker from taking new work, account for in-flight effects and hand over write authority. A late old worker cannot overwrite the new result. An email that may already have been accepted cannot be resolved by letting a different worker send it again.

Instrumentation records whether a user reconnected. Observability follows the same task ID to tell apart evidence acquisition, a saved report and delivery awaiting confirmation. Evaluation fixes the inputs and injects faults to see whether a new build changes those promises. Traces can be sampled; the report and delivery receipt cannot exist only in sampled logs.

<span id="_8-retirement-is-not-deleting-code-the-gates-for-replacement-upgrade-and-exit"></span>

<span id="if-i-could-do-only-three-things"></span>

<span id="use-one-counterexample-to-check-the-boundaries"></span>

## 5. What can be replaced, upgraded or retired?

| Change | Decision |
| --- | --- |
| A new retriever still produces admissible and traceable evidence under the same rules | **Replace it.** Compare with the same question, cutoff and material, and confirm old citations still resolve. |
| A new feed substitutes an intraday estimate for official NAV | **Upgrade the contract.** Version the field, UI and evaluation; interpret old reports under the old definition. |
| An old runner or mail channel will be switched off | **Retire it.** Decide who owns in-flight work, where old results can be read and how unknown deliveries will be reconciled before shutting it down. |

If I could start with one step, I would give the **task, report and delivery attempt** independently checkable identities. Start with one local workbench and two public documents if that is enough. First prove that a disconnect returns to the same task, a citation opens the original page and swapping the channel never regenerates a saved report. Those are the promises the six-layer map is meant to protect.

For a concrete rollout review, see [Changing Dependencies Without Changing the Model](/en/articles/agent-differentiated-evolution-contracts#how-to-replace-an-agent-s-foundations-without-changing-the-model). More runnable examples are in [Fundlix](https://github.com/hpoenixf/open-etf-agent). If it helps, consider starring the project.
