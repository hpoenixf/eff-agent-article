---
title: "From Four to Six Layers: What Changes Independently in an Agent Product?"
description: "One daily brief shows why client interaction and evidence can evolve independently, and where persistence, deployment, and evaluation cross the resulting boundaries."
date: 2026-12-13
tags:
  - Agent Architecture
  - Engineering Practice
readingBrief:
  takeaways:
    - "Keep the four core responsibilities. Add client interaction and data and evidence because they have independent reasons to change."
    - "For one daily brief, name each responsibility’s inputs, outputs and recipient."
    - "Treat persistence, integrations and deployment as supporting boundaries, with observability and evaluation across the flow."
  appliesTo:
    - "Teams defining responsibility and change boundaries for long-running, multiclient Agent products."
  notFor:
    - "A requirement to deploy six processes or a Kubernetes configuration guide."
---

# From Four to Six Layers: What Changes Independently in an Agent Product?

A command-line Agent that answers a question is easy to explain with four layers. Add a web app, a scheduled brief and historical reports, and the questions change. Can you replace the web framework without losing work in flight? Does today's number mean the same thing with a different market feed? Why could a second replica send two copies of the same brief?

I now draw the boundary by asking **who has a reason to change, and who should not be forced to change with them**. The [original four-layer article](/en/articles/agent-independent-evolution-panorama) established the core responsibilities. Business defines the objective and acceptance rules. Orchestration decides when to start work and how to deliver it. The Harness advances the task. The model interprets and reasons. Those four form the foundation for running and delivering work. The broader product map gives two more responsibilities room to evolve independently.

## Why add just two responsibilities?

First, user interaction changes independently. A web redesign, a mobile notification flow and a new CLI presentation should not change how the server admits work or stores results. Interaction owns how users understand and control a task. It sits above orchestration.

Second, data and evidence change independently. The user can ask the same question about the same fund, with the same model, and a change in market-data definitions, document validity dates, or retrieval scope can invalidate the claims. Business decides what evidence a claim requires; Data and Evidence supplies authorized, versioned and locatable facts. If that behavior is embedded in business code, it is hard to test such changes separately.

Both deserve an independent acceptance test. In contrast, adding Redis, PostgreSQL or Kubernetes does not itself create a responsibility layer. The same technology can serve different responsibilities.

Vertical position indicates who requests work and receives results, not a mandatory stack. The Harness uses Model and Data and Evidence through separate interfaces; Business can also read evidence directly to validate an outcome. Returning a result is not the same as granting authority back upstream.

[![Six responsibilities: model and evidence branch from the Harness; Business can read evidence directly](../../visuals/en/agent-from-four-to-six-layers/01-responsibility-map.svg)](../../visuals/en/agent-from-four-to-six-layers/01-responsibility-map.svg)

## How clients and services hand work off

Calling the GUI an entry point overlooks how people see, understand and control work in progress. Web, mobile and CLI can present progress, citations and reports differently, and evolve independently. Orchestration admits and delivers work; it should not expose internal events or a model SDK's streaming fields as the public client contract. For a long-running Agent, user interaction deserves its own responsibility above orchestration.

| Client–service contract | What it promises | Check it with the same daily brief |
| --- | --- | --- |
| Commands | Submit, cancel and retry have stable identities; accepted is not completed | Reconnecting or refreshing does not resubmit the task, and cancellation shows whether it took effect |
| State and events | Read authoritative state; deduplicate and resume the event feed, falling back to a snapshot when there is a gap | A report committed during a disconnect is visible on the original task when the client returns |
| Results and access | Reports, charts, citations and permissions use stable identifiers, not a UI cache | Web and CLI read the same version; after a permission change, apply the current access rules |

HTTP commands, a state endpoint and SSE can implement these contracts. Polling can also work; SSE is a transport, not a source of truth. After replacing a UI or its event transport, verify one logical admission, catch-up and the same report rather than requiring identical screens. When clients and services release on different schedules, version the event contract; do not make an SDK object the permanent protocol.

## The dependencies of all six layers in one brief

Follow one daily brief from start to finish. Orchestration claims the scheduled occurrence. Business defines the question and evidence cutoff. The data and evidence layer provides citable market observations and source documents. The Harness brings that evidence into the model and advances the research. Business validates and saves the report; orchestration delivers it to subscribers, and any authorized client can read the original report.

| Responsibility | Depends on | Hands off to |
| --- | --- | --- |
| User interaction | Command, state, event and result protocols | Sends intent to Orchestration and presents accepted tasks and committed results |
| Orchestration | Schedule, subscription, task and delivery state; channel adapter | A task with a stable occurrence ID to Business; a committed report to the delivery adapter |
| Business | Evidence rules, domain data and computation, report store | A scoped research request to the Harness; a validated, committed report to Orchestration |
| Data and evidence | Authorized sources, their versions and metadata; retrieval and market-data adapters | Dated observations and locatable evidence to Business and the Harness |
| Harness | The business task and tool contracts, authorized evidence, model adapter, checkpoint store | A candidate report and execution record to Business; proposed actions never grant access |
| Model | Effective context and tool definitions supplied by the Harness; provider protocol and runtime limits | Text or proposed actions back to the Harness, never a report commit or delivery command |

| Design boundary | What changes | Daily-brief example |
| --- | --- | --- |
| Data and evidence layer | Source, observation cutoff, permitted use or retrieval method | Replace a retriever or corpus and still identify the right version of an authorized notice |
| Persistence boundary | Storage technology changes, but established facts cannot be rewritten | Read the original report by ID, retain recoverable checkpoints, and never treat an old receipt as pending delivery |
| Integration boundary | Provider, protocol, connection or acknowledgement semantics change | Switch market and delivery adapters. Replacing official NAV with an intraday estimate also changes the data contract |
| Deployment topology boundary | Processes, hosts, replicas and failure domains change | Move from Compose to Kubernetes or add replicas; prove one task claim and no resends during rollouts |

A product name cannot tell us which boundary it serves. One PostgreSQL database can contain a rebuildable vector index, a published report that must remain unchanged, and a delivery receipt that must not be invented. Preserving evidence eligibility, write ownership and external outcomes makes each dependency **replaceable, upgradeable and retireable**. A replacement must honor the same contract. A contract change calls for an explicit upgrade and a way to interpret old records. Before retiring the old dependency, keep history readable and settle in-flight work or preserve its unknown outcome.

**Instrumentation, observability and evaluation span these boundaries.** Use the same brief identity to correlate the task claim, evidence actually read, report commit and delivery outcome. Instrumentation answers what happened, observability identifies where progress stalled, and evaluation shows whether the change made the user outcome worse. None replaces authoritative state or adds another product responsibility.


## How this differs from our six-layer request lifecycle

The [six-layer request lifecycle](/en/articles/017-prompt-to-answer-six-layer-panorama-v3) follows one request: trigger → identity, session and context → decision and execution → tools and domain capabilities → publication and delivery → user interface. This article classifies who owns a responsibility when part of the product changes. These are two views of the same system, not two competing stacks.

| Change-oriented responsibility | Where it shows up along a request |
| --- | --- |
| User interaction | Usually visible at L6, but the command it issues also starts or controls work at L1 |
| Orchestration | Starts scheduled work at L1 and delivers committed work at L5 |
| Data and evidence | Defines what can be exposed around L2, supplies authorized tools at L4, and preserves versions used for L5 receipts and readback |
| Model and Harness | Both participate in L3. The model proposes; the Harness enforces authority and observes the actual effects at L4 |

Use the lifecycle to find where this brief stopped or changed. Use the responsibility map to decide which contracts to preserve when the client, retriever, or another dependency changes. The two maps should agree about authority and facts, but there is no one-to-one mapping between rows.

## Use one counterexample to check the boundaries

Imagine adding a second Worker while redesigning the web client. A user refreshes while the daily brief is running, disconnects, and then catches up on events. If the refresh creates a second report, first check duplicate command admission and whether two Workers wrongly believed they owned the same occurrence. Changing the model would not fix either problem. If only one report exists but it cites a source published after the cutoff, examine the data and evidence boundary. If the report is saved but the email is missing, reconcile delivery before restarting research.

This separation puts failures where they can be repaired and gives each replacement an acceptance target. [How to Replace an Agent’s Foundations Without Changing the Model](/en/articles/agent-dependency-evolution) uses the same brief to rehearse changes to retrieval, storage and external integrations.

For more architecture notes and runnable examples, see [Open ETF Agent](https://github.com/hpoenixf/open-etf-agent). If it helps your work, consider starring the project on GitHub.
