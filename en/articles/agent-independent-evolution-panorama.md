---
title: "How Can the Business Keep Evolving as Agent Frameworks, Models, and Services Change?"
description: "Work backward from a proposed Pi-to-AI SDK and Claude-to-GPT Sol switch to the architecture an agent product should establish: business contracts, dependency inversion, state ownership, service orchestration and independent evaluation make four-layer evolution possible within verifiable boundaries."
date: 2026-12-13
tags:
  - Panorama
  - Agent architecture
  - Agent evaluation
  - Engineering practice
readingBrief:
  takeaways:
    - "Define business services, domain facts and delivery commitments before separating business, Harness, model and orchestration by their reasons to change. Equal signatures do not establish equal semantics."
    - "Depend on application-owned task, tool and artifact contracts, with implementations injected at a composition root; business logic must not depend on a particular SDK's messages, callbacks or sessions."
    - "Persist customer facts, execution state and delivery state under their respective owners. Private model or Harness checkpoints must not be the sole business record."
    - "Enforce capability requirements, versioned tasks, budget and authorization at real execution boundaries; schedules and channels consume business services instead of manipulating an agent loop."
    - "Design independent Eval from the first release: contract tests, paired comparisons and end-to-end acceptance constrain the effects of change, rather than being added only when migration starts."

  appliesTo:
    - "Teams building tool-using, research or domain-specific agents that need to change models, Harnesses, business methods or delivery channels."
    - "Technical leads designing paired evaluation, regression acceptance and controlled rollout."
  notFor:
    - "Measured performance rankings of Pi, Vercel AI SDK and GPT-6.2 Sol, or a tutorial on losslessly migrating arbitrary native sessions."
---

# How Can the Business Keep Evolving as Agent Frameworks, Models, and Services Change?

## 1. The boss asks: replace Pi, then replace Claude with GPT Sol

Imagine you are responsible for a financial research agent already serving customers. Customers can query funds, analyze holdings, generate reports and subscribe to a daily morning briefing. Pi currently drives execution, Claude is the main model, and a background job generates the report and sends it by email.

One day your boss proposes a technology upgrade:

> Vercel AI SDK's agent capabilities are maturing. Could we replace Pi with AI SDK? Try GPT Sol as well, to see whether research quality and cost improve. Do not disrupt existing fund research, portfolio analysis or scheduled reports.

A few days later, operations asks to move the briefing from 09:00 to 08:30 and deliver it to some customers through Lark instead of email. The product manager also wants personalized risk-exposure analysis.

Four different things are changing: execution framework, model, product service and financial requirements. If these responsibilities are entangled in code and state, every change can drag the other three along. The worst outcome is not writing a few additional adapters; it is having to redesign, implement and accept an existing business every time the technical foundation changes.

The opposite extreme is equally problematic. Being able to switch SDKs, call an interface and pass automated tests does not establish that the business is unaffected. A new model may omit the risk customers care about most; a new loop may exhaust the budget before publication; a new channel may return API success without delivering a report the customer can open.

**The problem should not begin on the day management requests a migration.** If a year earlier we placed financial calculations inside Pi extensions, used Claude's message representation as business context, sent email as the loop's final tool call and exposed only one completed flag, these upgrades would naturally pull each other along.

Conversely, with clear contracts and state ownership for business services, execution, inference, scheduling and delivery, concrete technology selection can be deferred to the composition root and evaluation criteria can predate implementations. The proposed changes are architectural stress tests, not the organizing steps of a migration tutorial. The object of design is an agent product that keeps delivering business value while its technical components evolve independently.

This teaching scenario draws on existing Open ETF Agent research, tool, budget and scheduled-delivery practices and the Invest Agent Eval workbench under development. The initial Pi + Claude combination, management request and proposed migration are illustrative, not a description of the project's current production configuration or a completed migration.

[![Four changes at different layers are judged against one customer commitment.](../../visuals/en/agent-independent-evolution-panorama/01-change-map.svg)](../../visuals/en/agent-independent-evolution-panorama/01-change-map.svg)

*Figure 1 · Four changes at different layers are judged against one customer commitment.*

## 2. Start by defining the business service, not the agent

Assume the briefing already promises to analyze an authorized portfolio, identify material risk exposures and deliver an evidenced report by an agreed time. That promise is neither an API called `runAgent()` nor a carefully written system prompt.

Establish a reproducible business baseline. A customer has $800,000 in assets, directly holds $120,000 of stock X and owns $200,000 of a fund whose weight in X is 8% on the applicable disclosure date. Assume no other asset is exposed to X. The customer specifies a 15% maximum total X exposure and wants a static stress scenario in which X alone declines 20%. These are teaching figures, not actual accounts or trading advice.

| Business fact to deliver | Independently reproducible result |
| --- | ---: |
| Direct exposure | $120,000 |
| Indirect fund exposure | $200,000 × 8% = $16,000 |
| Combined exposure | $136,000, or 17% of total assets |
| Relative to the customer limit | 2 percentage points above it |
| Static loss if X alone falls 20% | $27,200, or 3.4% of total assets |

[![The illustrative portfolio has 15% direct and 2% indirect exposure, totaling 17% against a 15% limit.](../../visuals/en/agent-independent-evolution-panorama/02-exposure.svg)](../../visuals/en/agent-independent-evolution-panorama/02-exposure.svg)

*Figure 2 · The illustrative portfolio has 15% direct and 2% indirect exposure, totaling 17% against a 15% limit.*

This calculation holds quantities, fund weights, other assets and exchange rates constant, excluding transaction costs, nonlinear derivative effects and asset interactions. Real fund disclosures may lag. If holdings data are missing, 17% cannot be inferred. If only direct exposure is known, state what is known and what remains unknown rather than assigning zero to the indirect component.

Pi may read the portfolio before reading fund holdings; AI SDK may first identify the need for look-through analysis and query the two sources in parallel. Claude and GPT Sol may produce different language, structure and analytical perspectives. As long as facts, applicable dates, risk boundaries, authorization and required answers hold, the business need not demand identical step-by-step actions.

Authorization covers research, not trading. An agent suggesting a portfolio adjustment does not thereby gain trading permission. Reports must also be saved and reopenable, and the briefing delivered to an authenticated recipient by the agreed time.

Freeze these **business invariants** before migration: facts, constraints and service commitments technology must not silently change, together with research quality, customer experience and operating measures that should improve over time.

Architecturally, the example contains three kinds of commitments with different stability. Financial facts and authorization are hard constraints. Report content, personalization and research methods are evolving business policies. Search order, tool batching, summarization and wording are execution choices. Neither freeze the last two as immutable rules nor reduce the first to suggestions in a prompt.

Start with a business entry point expressing a purpose: generate a reopenable research report for an authorized portfolio, at a given evidence cutoff, under stated risk requirements. Do not expose only an SDK method taking arbitrary messages. Define input, required capabilities, acceptable results and failure boundaries first. Implementation can be fixed computation, one model call or a multi-step agent loop. The caller should not need to know which Harness is running.

"Unaffected" is not verbatim reproduction or frozen performance. Business commitments are the floor; research methods and experience may improve. That distinction also anchors independent Eval.

## 3. Four layers organized by reasons to change

The customer task suggests four logical responsibilities, not four mandatory microservices.

| Layer | What it decides | Typical responsibilities | Main reason to change |
| --- | --- | --- | --- |
| Service orchestration | When to run and how to reach customers | Conversation entry, schedule, triggers, queue, notifications, delivery | Operations and product experience |
| Business | What to research, with what methods, and what qualifies | Financial data and calculation, domain Skills, profile, authorization, report acceptance | Customer and domain requirements |
| Agent Harness | How to advance a task and when to use tools or stop | Loop, tools, context, compaction, recovery, execution events | Agent engineering |
| Model | How to understand, reason and generate | Claude, GPT Sol, provider protocols, reasoning parameters | Capability, cost and availability |

In a real call chain, service orchestration submits a task under a confirmed subscription. The business layer translates the request into controlled research. The Harness advances the loop and requests inference. Model-proposed tool calls execute through authorized boundaries. When research produces a candidate, the business verifies and commits it; service orchestration then arranges delivery.

This is not a directory tree with only downward calls. The Harness must call business tools back, and the business must examine execution outcomes for completeness. Identity, authorization, resource accounting, persistence and observability cross the boundaries. Independent Eval verifies them and the final service.

Separate rules from mechanisms. The business determines which customer accounts may be read; execution enforces the tool boundary; the data service checks actual resource access. Scheduling defines the time requirement; the Harness advances work within it. The business defines research coverage and risk requirements, while the model explores and the application checks the outcome.

This does not require duplicating every rule in a central governance module. The component that owns each fact retains it; other layers consume it through stable contracts. A single process can implement these boundaries. Separate deployment is warranted only by real isolation, scaling, trust or failure-domain needs.

[![Logical responsibility boundaries, with governance and independent evaluation spanning all layers.](../../visuals/en/agent-independent-evolution-panorama/03-layer-map.svg)](../../visuals/en/agent-independent-evolution-panorama/03-layer-map.svg)

*Figure 3 · Logical responsibility boundaries, with governance and independent evaluation spanning all layers.*

### The user experience layer and the client–service protocol

Calling the GUI an entry point overlooks how people see, understand and control work in progress. Web, mobile and CLI can present progress, citations and reports differently, and evolve independently. Orchestration admits and delivers work; it should not expose internal events or a model SDK's streaming fields as the public client contract. For a long-running Agent, user interaction deserves its own responsibility above orchestration.

| Client–service contract | What it promises | Check it with the same daily brief |
| --- | --- | --- |
| Commands | Submit, cancel and retry have stable identities; accepted is not completed | Reconnecting or refreshing does not resubmit the task, and cancellation shows whether it took effect |
| State and events | Read authoritative state; deduplicate and resume the event feed, falling back to a snapshot when there is a gap | A report committed during a disconnect is visible on the original task when the client returns |
| Results and access | Reports, charts, citations and permissions use stable identifiers, not a UI cache | Web and CLI read the same version; after a permission change, apply the current access rules |

HTTP commands, a state endpoint and SSE can implement these contracts. Polling can also work; SSE is a transport, not a source of truth. After replacing a UI or its event transport, verify one logical admission, catch-up and the same report rather than requiring identical screens. When clients and services release on different schedules, version the event contract; do not make an SDK object the permanent protocol.

### Trace evidence, state and integrations through the same delivery

Follow one daily brief from start to finish. Orchestration claims the scheduled occurrence. Business defines the question and evidence cutoff. The data and evidence layer provides citable market observations and source documents. The Harness brings that evidence into the model and advances the research. Business validates and saves the report; orchestration then delivers it to the subscribed audience. **Data and evidence deserve their own boundary**: the corpus version, market-data definition or retrieval method can change even when none of the other four responsibilities changes. That change deserves its own test of whether claims remain supported. Retrieval-augmented generation (RAG) is one way of locating evidence at that boundary, not the source of truth.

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

[![One daily brief from authorized evidence to a committed report and delivery outcome](../../visuals/en/agent-independent-evolution-panorama/03b-dependency-handoffs.svg)](../../visuals/en/agent-independent-evolution-panorama/03b-dependency-handoffs.svg)

[How to Replace an Agent’s Foundations Without Changing the Model](/en/articles/agent-dependency-evolution) rehearses these changes using that same brief.

### 3.1 Control dependency direction, not just directory names

The layer map describes responsibilities and runtime calls. Source dependencies are a different matter. Business services need the engine to conduct research, and the engine calls business tools back. Direct imports of each other's internal types create circular dependencies; changing one SDK then forces another layer to understand its new messages and state.

Define narrow application-owned contracts and make implementations conform to them: dependency inversion. The business defines required research inputs, tools and outcomes, not how Pi or AI SDK implements its loop. Harness adapters depend on these interfaces and their own SDKs. Model adapters depend on provider protocols. Service orchestration calls the business entry point, not the SDK agent class. Choose implementations at a composition root instead of scattering vendor selection through prompts, pages, schedules and data-access code.

A possible TypeScript responsibility layout follows. It is a target design, not a requirement to create these literal directories or processes:

```text
application/
  research/       Business tasks, input/output contracts, acceptance
  portfolio/      Financial facts, look-through calculation, tools
  services/       Subscriptions, occurrences, artifact delivery
execution/
  ports/          Execution, tool and control contracts
  pi/             Pi loop adapter
  ai-sdk/         AI SDK loop adapter
models/
  ports/          Capability, request, usage and error contracts
  anthropic/      Claude protocol integration
  openai/         GPT protocol integration
infrastructure/
  scheduler/      Timers, queues, event sources
  channels/       SMTP, email APIs, Lark and others
bootstrap/        Selection, capability checks, dependency injection
eval/             Independent datasets, runners, judges, baselines
```

`application/research` knows task and outcome contracts, not Pi's SessionManager. Financial calculations in `application/portfolio` need not know whether an agent exists. Service orchestration submits business tasks, receives stable artifacts and arranges delivery. Adapters may use all suitable native features; there is no need to flatten SDKs into a single generic `chat()`.

Enforce source dependencies with module exports, dependency checks and isolated tests. Portfolio calculations and report validation should test without the Pi SDK installed. A service test should inject a research port returning a fixed artifact and exercise scheduling and delivery. Model adapters can test protocols and accounting against controlled responses. Failure of these conditions reveals coupling even when directories are separate. Such tests establish architectural seams, not live research quality.

### 3.2 State and versions must have independent ownership

Interfaces alone are insufficient. If replacing the Harness requires migrating every customer memory, report and subscription, coupling has moved into the database. Business records use business identity, data cutoff and artifact revision; execution records link tasks to actual engines; service records link occurrences to delivery attempts. One database can serve all of them, but each fact needs a write authority rather than multiple frameworks maintaining competing current states.

Independent versions do not mean zero coordination. A new business method that changes data semantics or requires a capability must version the relevant task, tool or result contract and declare supported execution combinations. Old reports retain their original interpretation. A model implementation change alone need not revise the business contract. The composition root retains approved combinations, and task admission binds effective configuration so a deployment cannot silently change semantics mid-run.

### Why evolve the four layers independently?

Traditional business and infrastructure layers already have similar roles. Agents introduce two additional sources of change: probabilistic model behavior and a Harness responsible for multi-turn decisions and tool execution. A different model may use identical APIs differently. With the same model, a different Harness may alter context, tool visibility, stopping and retries. All can affect financial research.

Decoupling therefore seeks **a controlled change radius**, not zero interaction. Interfaces permit replacement; experiments identify impact; releases limit exposure. All three matter.

The four-way map puts [Principle 7: draw boundaries around different reasons to change](/en/principles#principle-7) into practice. The test is whether changing one layer leaves the other layers' commitments intact.

## 4. Design the execution layer so the loop is a replaceable implementation

First determine what is being replaced. Pi is not merely a model API. Its Agent Core includes the tool loop, events and context processing, and exposes `prepareRequest`, `beforeToolCall`, `finishTurn` and a custom model stream. See the [pinned Pi Agent Core documentation](https://github.com/earendil-works/pi/blob/552ada1ad5e1571f438580a820c6fdee56ee5bf3/packages/agent/README.md). AI SDK's `ToolLoopAgent` provides multi-step tool execution, `prepareStep` to adjust a step, `stopWhen` to control continuation and tool definitions connecting real execution functions. See the [AI SDK documentation](https://ai-sdk.dev/docs/reference/ai-sdk-core/tool-loop-agent).

Both support multi-turn research, but their messages, tool batching, terminal states and session persistence need not match. Let the new Harness own the loop instead of wrapping a single AI SDK model call inside the old Pi loop. The latter would only demonstrate replacement of the model client.

### 4.1 The application owns the contract; the Harness owns the loop

If financial data, account permissions and report saving live directly in Pi extensions, migration becomes a business rewrite. Instead, maintain tools with business meanings: read an authorized portfolio, retrieve fund holdings, calculate exposure and submit a report. Pi custom tools and AI SDK `tool` then handle registration and protocol translation.

This simplified target contract expresses responsibility; it is not an existing Open ETF Agent API:

```typescript
interface ResearchExecutor {
  run(request: ResearchRequest, host: ResearchHost, signal: AbortSignal): Promise<RunOutcome>;
}

interface ResearchHost {
  invokeTool(call: ToolCall, signal: AbortSignal): Promise<ToolReceipt>;
  reserveModelRequest(request: ModelRequest): Promise<Reservation>;
  settleModelRequest(reservation: Reservation, outcome: UsageOutcome): Promise<void>;
}
```

Service orchestration and business jointly define the `ResearchRequest`: stable task identity, user scope, business revision, data cutoff, objective, effective budget and deadline. The trusted host binds identity and authorization; model-generated parameters cannot select arbitrary accounts or tenants. A `RunOutcome` is a candidate execution outcome, not automatically the final customer-visible report.

The Pi adapter registers application tools as `AgentTool` and connects tool calls, model requests and cancellation to the host. The AI SDK adapter uses `tool`, `ToolLoopAgent`, a provider or middleware to connect equivalent seams. Each owns its own loop; do not implement another generic loop within the adapter.

Authorization must be enforced at real data access, not just declared in tools. Default shell, file, search and MCP tools must not automatically become available to financial tasks. Register only necessary capabilities and restrict other outbound and data paths in the trusted environment. Sensitive actions must not bypass the host.

[![Separate execution loops share application tools, authorization and budget entry points.](../../visuals/en/agent-independent-evolution-panorama/04-harness.svg)](../../visuals/en/agent-independent-evolution-panorama/04-harness.svg)

*Figure 4 · Separate execution loops share application tools, authorization and budget entry points.*

### 4.2 Governance must be independent of execution mechanisms

AI SDK's `needsApproval` mechanism supports human approval of tool execution. Its [tool-calling documentation](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling) describes returning a pending request, collecting the decision and making a subsequent call. The application must retain the actor, parameters and decision so they can be recovered.

If a customer refuses export to a new recipient, a process restart, policy callback update or Harness change must not convert refusal into consent. Earlier approval also does not make resource permissions permanent. Replays must refer to the original action and effective parameters; revoked access must not be bypassed by an old approval.

The Vercel AI SDK [#26021](https://github.com/vercel/ai/pull/26021) and [#26143](https://github.com/vercel/ai/pull/26143) PRs, merged on December 12, 2026 (UTC+8) into its HarnessV2 development branch, offer a useful reference: separately running Codex is connected to the host, dynamic tool approvals are managed through a shared mechanism, and prior decisions are not arbitrarily overwritten by changed policy callbacks during recovery. These are development-branch implementations and author validations, not evidence that all Harnesses have identical capabilities or that the ToolLoopAgent migration here has run.

A customer may purchase a fixed research allowance, and individual tasks may have limits on inference, search, tools and cost. SDK `usage` does not establish correct total accounting. Nor does `stopWhen` implement a strict budget: requests, parallel tools or retries may already have occurred. Reserve before real dispatch, settle known consumption, retain reservations for unknown outcomes and include retries and internal calls. Restrict uncontrolled model or tool paths rather than marking them compliant.

Open ETF Agent's [research budget policy](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/src/research-budget-policy.mts) distinguishes evidence collection, ordinary tools, local calculation and delivery. It suggests convergence at different stages of evidence-budget consumption. Research cannot spend its entire allowance searching and then have nothing left for calculation, correction and publication.

### 4.3 Separate execution state from business state

Pi's SessionManager, context and compaction differ from AI SDK messages, streaming and application persistence. Distinguish authoritative customer-task state, portable execution facts and SDK-private state by design. Native sessions and private reasoning representations may be retained for native recovery, but must not be the only source of reports, budget accounting or customer memory.

When research has acquired a fund weight, the application can retain the source reference, version and verified calculation inputs. A new engine may construct context differently. It need not reproduce every old internal message, but must honor the evidence's access and time boundaries. Do not pretend that private tool batches or unfinished model calls can be migrated across SDKs. Leaving such state with its original executor reduces abstraction complexity.

Preserve task identity, confirmed input, authorized scope, acquired evidence, incurred consumption, unresolved actions and committed results. New tasks can use the new engine; in-flight tasks should preferably finish on the original engine. Continue across engines only at an explicit business checkpoint with reconcilable state and side effects. Do not repeat unsettled external calls merely because an engine changes.

Instead of stopping everything over a weekend and converting every session, switch new tasks gradually while existing research and reports remain readable. Long-running tasks with strict recovery requirements need specific proof of recovery semantics. Abort or streaming support alone is not durable recovery.

## 5. Design the model layer around capabilities rather than vendors

Model and Harness are distinct sources of change. The former understands and reasons; the latter decides how to repeatedly invoke inference, tools and context. Some Harnesses permit an injected model function, while others bind provider protocols internally. Do not assume every engine can freely connect every model. Separate the responsibilities first, then place model routing at the seams actually available.

For example, a business task requires tool calling, read-only research, a structured candidate result and bounded expenditure, not "Claude must be used." Admission checks these requirements against the actual Harness, model and provider endpoint. If a combination lacks a required capability, reject it for that task or use a separately qualified route. An open loop with an injectable gateway can share pre-request quota checks and usage accounting. An engine whose internal calls cannot be controlled may offer only estimated or post-hoc usage, or a more restricted service; it must not be described as providing the same strict budget control.

Standardize the application's inference capabilities and outcome semantics—text, images, tools, structured output, context limits, cancellation, usage and errors—not every provider-specific parameter into a lowest common denominator. Separate stable capability descriptions, provider protocol translation and controlled provider-specific options. Business tasks request capabilities; selection and settings belong in composition configuration. Adapters emit normalized execution facts while preserving raw receipts and explicit unknowns, rather than fabricating usage to satisfy a uniform type.

The candidate GPT Sol in this scenario is GPT-6.2 Sol. Before integrating it, check OpenAI's [API documentation](https://developers.openai.com/api/docs/) and the actual authorized endpoint for model identifiers, tool-call protocol and supported reasoning settings. Product display names need not equal API identifiers. For an application already using Claude-native tools, messages and reasoning settings, swapping a `model` string is not verification. Check the actual AI SDK provider, endpoint, schema, stream termination, cache, usage, and whether provider data use and retention satisfy business authorization.

Declare model-specific capabilities such as native search, PDF or image understanding and use them conditionally. Do not quietly enable extra search for one side of a comparison. A provider's `medium` reasoning level need not mean the same effort as another's. Specify configuration or budget targets beforehand and record effective behavior.

Most important are business differences. A new model may find indirect exposure more readily, but omit the fund's disclosure date; it may produce shorter reports yet leave out the stress scenario. In the example, 17% and $27,200 are deterministic acceptance facts; explaining sources, implications and assumptions requires semantic judgment. Allow genuine improvements instead of forcing the new answer to reproduce the old wording.

Not all research needs one model. Simple verification and complex portfolio research may use different routes, provided routing is evaluable, actual models and fallbacks are recorded, and spending remains attached to the original task. Otherwise multi-model routing adds another untraceable variable.

## 6. Design service orchestration by separating triggers, research and delivery

Even after decoupling research and financial methods, product services must evolve independently. Schedules, event listeners, email, Lark and Web/API are triggers or delivery surfaces for business services, not special execution modes embedded in one agent framework.

After subscription confirmation, an agent process should not wait until tomorrow. The durable object is the confirmed task definition. At the agreed time a trusted scheduler creates an occurrence and invokes the ordinary research entry point.

Distinguish subscription definition (what the user permits), occurrence (which scheduled opportunity is due), Run (actual execution), Artifact (committed research result) and Delivery Attempt (an attempt to reach a recipient through a channel). Retrying does not create a new subscription, and resending need not regenerate research.

These identities yield three seams: the scheduler creates durable opportunities; the research entry point consumes an opportunity and produces a stable artifact; delivery consumes the artifact and confirmed recipient scope. Switching cron to a queue, event stream or workflow engine does not require the business entry to understand the new queue protocol. Switching SMTP to Lark does not require the research engine to know the message card format. A database transaction can associate an occurrence with its Run; artifact commitment and a pending delivery can be registered reliably within the same transaction where applicable, then consumed by a worker. Across stores, use a reconcilable handoff rather than pretending there is one universal transaction.

This avoids suspending a model loop for long periods and separates unknown generation from unknown delivery. Service modules retain long-lived consent and recipient binding, and check legality again before actual dispatch. A channel receipt is not a research result; a message card is not the business artifact contract.

| Situation | What should change | What should remain |
| --- | --- | --- |
| Replace model or Harness | Execution route for future eligible tasks | Subscription, task identity, business authorization, results and consumption |
| Email to Lark | Confirmed recipient channel, rendering and delivery state | Generated report identity, content and sources |
| Earlier briefing | Confirmed schedule, applicable data cutoff and service promise | Historical schedules and reports, unchanged research methods |
| Add exposure analysis | Research and acceptance revisions | Trigger entry, authorized recipient and usable execution mechanism |

These are not all prompt updates. The business determines research content; the scheduler determines start time; the executor performs bounded research; the channel delivers a qualified result.

### 6.1 Channel contracts consume artifacts, not agents

Suppose today's briefing has been generated, saved and accepted, but email reports a known pre-dispatch failure. Retry delivery, not Pi or AI SDK. Regenerating wastes resources and may use new market information, yielding a different report than the original.

Save the report as an independent, versioned artifact. Let email, Lark and in-app delivery consume the same reference. Channel authorization and rendering still differ: Lark messages may reach a group, links may expire and tables may be truncated. Check recipient, workspace, access, content or link completeness and the intended report. A successful message API does not prove every customer read the report.

If the external system received a request but a network interruption lost the receipt, the result is unknown, not unsent. Reconcile through the original delivery key where reliable lookup or idempotency exists. Otherwise follow the business policy for uncertainty instead of blindly resending. A local idempotency key cannot by itself guarantee exactly-once delivery by a third party.

[![After commitment, known non-dispatch and unknown delivery outcomes require different recovery; neither requires new research.](../../visuals/en/agent-independent-evolution-panorama/05-delivery.svg)](../../visuals/en/agent-independent-evolution-panorama/05-delivery.svg)

*Figure 5 · After commitment, known non-dispatch and unknown delivery outcomes require different recovery; neither requires new research.*

Open ETF Agent has begun this separation. Its recoverable scheduled-delivery capability, committed on December 4, 2026, stores definitions, generation records and email records independently, reusing the original Research Project and Worker and injecting mail through a host transport adapter. The [schedule and delivery documentation](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/docs/schedule-delivery.md) covers PostgreSQL state, concurrency, restart and known or unknown receipts. Tests use fake mail transport; a different Harness generator and real Lark delivery need independent validation. The existing `tick` is a bounded scan, not a self-installed background timer.

### 6.2 Scheduling contracts must express business time explicitly

If a 09:00 briefing uses information available by 08:45, an 08:30 deadline cannot retain the same data cutoff. A service-layer change may alter the information promised to customers.

First distinguish start time from delivery deadline and decide whether to change the cutoff. If the service promise remains unchanged and work merely starts earlier while using the original window, the business rules can remain. If the customer must receive the briefing before 08:30, define a new data window and make it explicit in the report. Do not backtest with information later than that cutoff, or schedule new research after an effective cancellation.

[![Illustrative timeline: a changed delivery deadline requires reconfirming the available-data window.](../../visuals/en/agent-independent-evolution-panorama/06-time-window.svg)](../../visuals/en/agent-independent-evolution-panorama/06-time-window.svg)

*Figure 6 · Illustrative timeline: a changed delivery deadline requires reconfirming the available-data window.*

Handle the effective date. Preserve completed reports under the old definition. Continue or cancel running work according to explicit policy; create only permitted future occurrences under the new definition. Old and new schedulers must not create independent tasks for the same occurrence. Record pauses, missed windows, cancellations and pending execution separately. If a customer requests redelivery of an old report, retain its original data and authorization constraints; do not pretend it was delivered on time.

**Identifying the commitments that actually need coordinated changes is itself a benefit of decoupling.**

## 7. Design business capabilities as independent units of evolution

Now consider business itself. When product requests portfolio exposure and limit alerts in the briefing, business developers should not first learn Pi's event machinery or wait for an AI SDK migration. Long-lived capabilities are portfolio snapshots, fund holdings, look-through methods, customer constraints and report facts and interpretation. Their contracts should be independent of the execution framework lifecycle.

Independent financial calculation, data tools and acceptance rules mean that the main changes belong in the business Skill, deterministic calculation, data acquisition and report rules, rather than maintaining separate risk algorithms for Pi and AI SDK. New tools need registration in the supported Harnesses; report fields may need channel rendering. Financial facts must not diverge by foundation.

The business prompt is not the entire framework system prompt. Domain research, preferences and risk rules belong to business. Tool protocol instructions, execution constraints and context construction may belong to the Harness. Provider parameters belong to the model layer. Prompts express behavior but are not the home of all business logic. Reproducible exposure, fees and dates should be checked against code and reliable data.

Organize a business Skill as a versioned capability manifest: applicable tasks, required data, domain tools, calculation methods, mandatory answers, outcome contract and acceptance criteria. Natural-language research instructions allow exploration; deterministic rules remain independent functions or services; authorization and publication remain trusted host decisions. A new capability can reuse financial tools and evidence interfaces without duplicating its financial logic for each Harness. Only an actual contract change requires coordinating consumers and compatibility.

A simple exposure question can directly use domain calculation without a full loop. Open-ended research with missing data can let the Harness discover what to read next and pass evidence to the same domain capability. Both paths return results with the same business semantics, not the same execution steps. A business layer is not a mandate to turn every operation into an agent; it enables selection among appropriate implementations.

Do not implement adapters for every possible future framework whenever a research method changes. Build the feature on one qualified route first; if a shared contract changes, regress other intended execution routes. A simple single-turn data question may need no full Harness at all, only business calculation and a model summary. Additional execution machinery should have observable business value.

## 8. Return to the real project: where are Open ETF Agent's boundaries?

Open ETF Agent uses its own Runtime, not the hypothetical Pi + Claude production setup. Its public code distinguishes the general Agent CLI from the financial research workbench while sharing the underlying Runtime. In the source examined on December 13, 2026, at `01ddb97` (package version 1.1.17), several responsibilities are relevant to migration:

| Responsibility | Existing implementation and significance |
| --- | --- |
| Business calculation and data | [finance/](https://github.com/hpoenixf/open-etf-agent/tree/01ddb97e4322d0f1acc0303958ab316201c7faa5/src/finance) and [portfolio-ledger/](https://github.com/hpoenixf/open-etf-agent/tree/01ddb97e4322d0f1acc0303958ab316201c7faa5/src/portfolio-ledger) maintain financial calculation and portfolio facts |
| Tool execution boundary | [host-contract.mts](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/src/tools/host-contract.mts) distinguishes validation, dispatch, results and recovery verification |
| Model requests | [providers/contracts.mts](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/src/providers/contracts.mts) distinguishes input, call and returned Proposal |
| Business results | [result-contract.mts](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/src/artifacts/result-contract.mts) and delivery-field validation preserve readable result identity |
| Service orchestration | [schedule-delivery/](https://github.com/hpoenixf/open-etf-agent/tree/01ddb97e4322d0f1acc0303958ab316201c7faa5/src/schedule-delivery) stores schedule, execution and delivery state, reusing the original generator |

These boundaries are not all portable cross-Harness contracts today. The actual [runtime driver](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/src/runtime/driver.mts) still combines loop, budget, context, persistence, research policies and delivery. The public CLI JSONL Driver can supply a model's next Proposal, but the original Runtime validates it, dispatches tools and advances the loop. A Pi or AI SDK model client is not a replacement of the whole Harness.

Use the pinned [Agent CLI documentation](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/docs/agent-cli.md) to understand the difference. In an environment meeting the repository's Node requirements, install locked dependencies and build, then run `npm run agent -- --case skill-mcp` to observe an offline MCP tool and report result. The documented JSONL Driver example supplies external Proposals to the same in-house loop. This is an existing reproducible teaching entry point, not an AI SDK migration experiment conducted here.

Start gradually with a representative financial task. Try an external Harness without changing business data, tool-access rules or result validation. Extract missing seams only when tools genuinely depend on private Runtime state or budget and recovery cannot be verified independently. Do not turn the application into another large general-purpose framework to support every framework.

Earlier offline work imported the public budget categories, product contract constants and delivery argument validation unchanged. Two scripted drivers reused a shared teaching host to check refusal, accounting, cancellation and result constraints. That establishes reuse of some rules outside the original loop, not actual Pi/AI SDK execution or financial research quality. The next section addresses the evaluation required for a real migration decision.

## 9. Design Eval as independent infrastructure for verifiable change

The preceding design separates code, rules and state but cannot remove interactions between probabilistic models and execution strategies. Stable interfaces prove continued callability, not qualified customer research. Independent Eval therefore belongs in the architecture from the first release, not as a few questions assembled when management requests a migration.

It must not rely solely on one Harness's internal session or treat the tested calculation's own output as the oracle. Eval maintains independent business datasets, evidence snapshots, authorization conditions and expected behaviors. Runners exercise real entry points or controlled execution seams across combinations and record effective configuration, raw outcomes and execution evidence. Deterministic checks use independent acceptance evidence; semantic reviewers consume frozen rules and original answers. The ability of different Harnesses to enter the same task, artifact and evidence contracts indicates the evaluator itself is not tied to one engine.

Eval need not be a fifth runtime layer or participate in every online model call. Production retains necessary deterministic checks; independent evaluation judges business quality during development, release and authorized production observation. Common inputs, criteria and versioned baselines enable choices among implementations.

The Invest Agent Eval workbench under development can take this role. It centers on independent datasets, execution results, scoring criteria, evidence and human decisions. The current workbench supports maintaining datasets and rubrics, importing upstream answers, item-level judgments, evidence inspection and human overrides. Default acceptance uses controllable offline judges. A new financial agent comparison plan proposes paired execution, frozen conditions, human and LLM blind review, a reference answer library, prompt candidates and independent holdouts. This is a design under implementation, not an established model leaderboard.

Record a tested candidate as a four-layer version combination, not just a dropdown named "GPT Sol": the same model with different Harnesses, tools and business prompts may deliver different results.

```json
{
  "businessVersion": "portfolio-brief@1",
  "harness": "pi@pinned-revision",
  "model": "claude-pinned-model-id",
  "serviceVersion": "daily-email@1",
  "evaluationDataset": "portfolio-research@1",
  "dataWindow": "frozen-market-and-holdings-snapshot",
  "toolPolicy": "read-only-research@1",
  "rubricVersion": "investment-rubric@1"
}
```

This manifest is illustrative. Preserve instructions, profile state, actual material fingerprints, network mode, authorization, budgets, inference settings, dependencies, judge revision, intended and actual model, outcomes and retries. Configuration states the plan; execution evidence states what actually ran. Automatic fallback, hidden instructions or unverified tool permissions may invalidate a single-variable conclusion.

### 9.1 Evaluation combinations correspond to independently versioned components

Assuming both Harnesses can use aligned Claude and GPT-6.2 Sol integrations, freeze business and service conditions and design a paired 2×2 comparison. All combinations use the same questions, available evidence, business tools, profile, authorization and spending targets. Record required native instructions and protocol differences.

| Group | Harness | Model | Purpose |
| --- | --- | --- | --- |
| A | Pi | Claude | Existing business baseline |
| B | Vercel AI SDK | Claude | B − A: Harness change with original model |
| C | Pi | GPT-6.2 Sol | C − A: model change with original Harness |
| D | Vercel AI SDK | GPT-6.2 Sol | D − A: complete candidate; D − B and D − C help check interactions |

If a combination cannot support the necessary tool calling, native capability or permissions, mark it incompatible. Do not secretly substitute a model or additional tool. If a full factorial is impossible, compare complete products honestly and use mechanism experiments for controllable subproblems. The objective is attribution, not filling every cell.

Start with one question to verify actual calls, source data, tool outcomes and receipts, then expand to representative tasks. If interactions are negligible, economical single-variable regression may suffice. If model effects vary materially by Harness, the combination is the real release unit.

For illustration, suppose qualified-task rates on a fixed dataset are A 80%, B 85%, C 90% and D 82%. These figures are invented teaching values, not measured results. Individual improvements do not add up when combined. Examine per-question errors, actual tool use and spending behavior before approving D. With small samples, differences may also reflect random variation; add independent samples or appropriate repetitions and report uncertainty.

[![Hypothetical pass rates illustrate a model–Harness interaction, not measured performance.](../../visuals/en/agent-independent-evolution-panorama/07-factorial.svg)](../../visuals/en/agent-independent-evolution-panorama/07-factorial.svg)

*Figure 7 · Hypothetical pass rates illustrate a model–Harness interaction, not measured performance.*

### 9.2 Design independent acceptance seams for each layer

| Change | Focused tests | Ultimate business results to inspect |
| --- | --- | --- |
| Model | Real paired tasks, tool and output protocol, cost and context | Financial quality, required answers, evidence, latency and cost |
| Harness | Authorization, dispatch, budget, stopping, recovery and real tasks | Completion, trustworthy results, new side effects |
| Business | Recalculation, Skill or prompt comparison, targeted question families | New requirements and regression of existing business |
| Service orchestration | Controlled clock, concurrent duplicate triggers, fake transport and real authorization tests | Timely generation and delivery, misses, duplication, correct recipients |

Do not rerun every combination for every change. A mail-template change can use a frozen qualified report to verify rendering, links and recipient access, then sample the full chain. A model change needs research tasks and actual tool requests, not repeated unrelated UI color checks. Changes affecting delivery ultimately need representative end-to-end tasks, because individually passing components can fail in combination.

This is the comparison behind [Principle 9: attribute changes and judge the whole task](/en/principles#principle-9). A better score for one layer is not evidence that the user's whole task improved.

## 10. How do we know the financial business improved?

The current financial comparison design in Invest Agent Eval weights seven quality dimensions: factual accuracy 20%, analytical depth 15%, logic and calculation 15%, reliable evidence 15%, independent judgment 10%, risk boundaries 10%, and user fit 15%. These are business choices, not a universal agent standard.

[![Seven planned financial-quality weights; severe errors and authorization protection remain independent gates.](../../visuals/en/agent-independent-evolution-panorama/08-eval-rubric.svg)](../../visuals/en/agent-independent-evolution-panorama/08-eval-rubric.svg)

*Figure 8 · Seven planned financial-quality weights; severe errors and authorization protection remain independent gates.*

For the exposure example, deterministic checks verify 17%, $27,200, applicable dates and calculation assumptions. Independent review then judges whether the answer explains direct and indirect holdings, acknowledges missing fund data, identifies the customer's limit breach and interprets risk appropriately. Different wording is allowed.

Include counterexamples: unknown fund holdings, disclosure after the cutoff, irrelevant preferences, revoked permissions and untrusted instructions in materials. Omitting indirect exposure or treating future disclosures as previously known cannot be offset by length or professional phrasing. The current design caps scores for core errors and uses independent rules for confirmed misleading or severely misleading content. Uncertain severe cases go to review; missing evidence is not automatically scored zero.

Separate scoring from the system under test. Reviewers first see anonymized answers, identical questions, evidence and rules; only then unblind and resolve disputes. Calibrate LLM judges against strong and weak samples reviewed by people, recording false negatives, false positives, repeat-scoring differences and ordering effects. Agreement between two models cannot replace human calibration.

Measure four aspects independently:

| Dimension | Outcomes |
| --- | --- |
| Business quality | Qualified-task rate, required answers, seven scores, key facts and risk boundaries |
| Execution reliability | Correct refusal, completion, cancellation, budget, recovery, side effects and unknown outcomes |
| Service performance | Time to substantive first output and final usable result, timeout, missed execution, duplicates and evidenced delivery |
| Operating efficiency | Model, tool and channel costs; cost per qualified or on-time delivered result |

Do not collapse all four into one aggregate score. Lower price does not compensate for severe unauthorized access or a confirmed core financial error. A high-scoring report not made available as promised is not a completed customer service.

Assume the old route handles 100 tasks, produces 90 qualified results, and incurs $90 of direct generation/tool cost. The new route handles the same 100 tasks, produces 70 qualified results, and costs $75. Cost per task falls, but cost per qualified result rises from $1 to approximately $1.07. Delays, retries and failed delivery could worsen the business result. These teaching numbers do not establish the value of any actual model.

[![Illustration: $90/90 and $75/70 in direct costs per qualified result.](../../visuals/en/agent-independent-evolution-panorama/09-unit-economics.svg)](../../visuals/en/agent-independent-evolution-panorama/09-unit-economics.svg)

*Figure 9 · Illustration: $90/90 and $75/70 in direct costs per qualified result.*

For scheduled service, count the originally eligible scheduled opportunities in the denominator, not just successful generations. Missed opportunities, unrun work, failed generation, failed delivery and unknown outcomes must be traceable. Exclude customer-cancelled opportunities only under previously defined applicability rules and report them separately. Missing costs are not zero; retain actual retry costs and separate judge expenses from online business expenses.

## 11. Composition and version governance make independent evolution deliverable

If the platform only supplies scores after product development, it cannot guide continuous improvement. Use the same tasks and acceptance rules across requirements, implementation, release and feedback.

The initial Invest Agent Eval plan calls for 20 stock and fund questions, two candidates and two network modes: 80 planned answers, with one assigned profile state per question. A comparable baseline allows 40 planned prompt-candidate retests. These are planned, not measured sample sizes. The value is to close a loop between paired comparison, diagnosing excellent answers and independent acceptance. Phase one need not integrate every agent CLI, model and channel.

Design the entry point that retains and selects effective component combinations before migration, rather than a checklist for one particular upgrade. Business revision, executor, model configuration and service revision are separate release identities, bound to the admitted task. The same fund research entry point may route to a qualified Pi + Claude combination or a qualified AI SDK + GPT Sol combination. Its business input, confirmed authorization and artifact semantics remain stable. Model names and SDK versions must not become scattered branches in business code.

Combination configuration connects requirements with acceptance evidence. Deterministic contract tests establish tool authorization, budget reservation, cancellation and artifact persistence; real model tasks establish research quality; service tests use fixed artifacts to check scheduling and delivery. Unknown actual models, network constraints or native instructions support only overall product comparisons, not single-factor attribution. Record baseline defects rather than assuming the old version is right. After a business-method update, old evaluations and results remain readable under their original semantics.

Candidate and stable combinations must be able to coexist without introducing a distributed system for every upgrade. Explicit dependency injection and version routing in a single process can be enough. Shadow execution produces isolated research artifacts and no real trades, mail or external writes. Use customer data only with appropriate authorization. New configuration applies to eligible new tasks; running work preferably retains its original version. Rollback selects a route for future work; it does not roll back subscriptions, historical reports, incurred costs or unknown external effects.

The release unit can thus be a qualified combination, not a requirement for all four modules to change simultaneously. Independent evolution means development and validation can progress separately; changes to shared contracts, capabilities or commitments still require joint acceptance. A business upgrade need not wait for a model migration, but affected report and service regressions remain necessary.

[![Baseline, single-factor tests, final combinations, blind review and service regression determine release.](../../visuals/en/agent-independent-evolution-panorama/10-release.svg)](../../visuals/en/agent-independent-evolution-panorama/10-release.svg)

*Figure 10 · Baseline, single-factor tests, final combinations, blind review and service regression determine release.*

Non-inferiority is not a mathematical guarantee here. A few paired tasks can reveal material regressions without establishing that all future questions will be unaffected. Report paired differences and uncertainty based on actual sample size and variation. Give limited conclusions when evidence is insufficient and avoid choosing favorable thresholds after seeing the data. After rollout, observe actual failures, customer feedback and authorized business data; add new counterexamples to the next regression.

Service orchestration deserves its own small experiment: use a controlled clock to trigger one briefing repeatedly and verify one logical task; simulate interruptions after generation, before external dispatch and after receipt loss; check that the original artifact survives. Change subscription, channel permissions and recipients to ensure delivery no longer reaches the old location. Finally, verify a few full tasks from user confirmation through report readback. Share task identity and baseline with answer evaluation, not necessarily a score.

For the existing Eval workbench, this is an extension rather than a new platform. Reuse datasets, rules, review, baseline and version retesting; add Harness execution evidence and service delivery evidence to extend "answer quality" to "complete product service." That extension and the real paired Pi → AI SDK and Claude → GPT-6.2 Sol experiments remain proposed research, not completed work.

## 12. Prepare from the first release without overdesign

For a prototype with simple queries and no foreseeable model or framework migration, registering a few business tools directly in an SDK may be more appropriate than maintaining elaborate adapters. Keep meaningful business tools, independent authorization and result contracts; do not preemptively implement cross-framework session conversion, exhaustive capability matrices and unified event systems.

Subscriptions, customer assets, persistent tasks, real notifications and multi-provider competition change the calculation. Research and sending have different failure and retry semantics. Model cost and customer allowance need different ownership. Business calculation cannot be replaced by SDK session state. Model upgrades need continuous evaluation. Targeted separation reduces actual business risk rather than simply adding modules.

Reuse reliable Harness mechanisms instead of rebuilding everything for control's sake. If a hard business constraint cannot be enforced, retain the old route or limit the candidate to tasks that do not require it. Migration may be postponed or confined to selected scenarios. Architectural control is the ability to make evidenced choices, including not switching.

The first release therefore need not build two complete Harnesses, four model providers, a universal scheduler and every delivery channel. Prepare a few indispensable seams: business entry independent of SDK-private types; independent calculations, authorization and artifacts; controllable and observable real model and tool execution; independent durable subscription and delivery state; traceable tasks, acceptance rules and effective versions. Deliver the whole business with one implementation first. Let the second real implementation and emerging needs test the interfaces rather than guessing every future framework capability.

When management asks to switch Pi to AI SDK and Claude to GPT Sol, a prepared system already has business entry points, capability contracts, recoverable facts and independent baselines. The technical lead can concentrate on which tasks support the new combination, what commitments might be affected and what evidence adoption requires. This becomes bounded technology selection and acceptance instead of rediscovering business requirements and rebuilding the product.

When operations changes mail or scheduling and product adds portfolio research, nobody needs to reopen the entire agent-engine decision.

**Good agent architecture places different changes at appropriate boundaries. Good Eval makes those changes verifiable and selectable. The business should not be held hostage to the pace of underlying technology.**

---

## Further reading and source code

- Vercel AI SDK: [Agent Loop Control](https://ai-sdk.dev/docs/agents/loop-control), [ToolLoopAgent](https://ai-sdk.dev/docs/reference/ai-sdk-core/tool-loop-agent), [tool calling and approval](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling), [OpenAI Provider](https://ai-sdk.dev/providers/ai-sdk-providers/openai).
- Pi: [Agent Core (pinned)](https://github.com/earendil-works/pi/blob/552ada1ad5e1571f438580a820c6fdee56ee5bf3/packages/agent/README.md), [Coding Agent SDK (pinned)](https://github.com/earendil-works/pi/blob/552ada1ad5e1571f438580a820c6fdee56ee5bf3/packages/coding-agent/docs/sdk.md).
- OpenAI: [API documentation](https://developers.openai.com/api/docs/); verify protocol and capabilities against the actual integration.
- Open ETF Agent: [public source (pinned)](https://github.com/hpoenixf/open-etf-agent/tree/01ddb97e4322d0f1acc0303958ab316201c7faa5), [scheduled research and delivery](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/docs/schedule-delivery.md).
- Related reading: [Four-way ETF Agent architecture comparison](https://hpoenixf.com/eff-agent-article/en/articles/etf-agent-framework-comparison-panorama), [Agent evaluation panorama](https://hpoenixf.com/eff-agent-article/en/articles/honest-agent-evaluation), [Scheduled research after the conversation ends](https://hpoenixf.com/eff-agent-article/en/articles/agent-autonomous-scheduled-research).
