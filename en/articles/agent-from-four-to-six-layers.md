---
title: "Six Layers Behind One Daily Brief: How an Agent Product Evolves Independently"
description: "Follow one fund brief through reconnects, evidence cutoffs and model comparisons, then use a real PostgreSQL test to see what must survive a change in storage or deployment."
date: 2026-12-13
tags:
  - Agent Architecture
  - Engineering Practice
readingBrief:
  takeaways:
    - "Six responsibilities do not require six services. Give the task, its evidence, the report and delivery distinct handoffs."
    - "Hold the task and access scope constant when changing the model, harness or retriever so you can explain the result."
    - "Qualify storage changes under contention: a write waits, history stays readable, and unknown effects are not replayed."
    - "Replace implementations on the same contract, version semantic changes, and retire a dependency only after history and in-flight work are safe."
  appliesTo:
    - "Teams designing long-running agent products or changing their storage, retrieval or delivery stack."
  notFor:
    - "Not a production latency benchmark or evidence that the private deployment has migrated."
---

# Six Layers Behind One Daily Brief: How an Agent Product Evolves Independently

At 8:42 a.m., the workbench says the fund brief is still gathering evidence. At 8:51, the browser loses its connection. At 9:03 the user opens the workbench on their phone and sees the original task. The report is saved; email delivery is marked unconfirmed. They do not click Generate again.

Next week the team plans to redesign the workbench, move to hybrid search, scale from one back-end replica to two, and change mail providers. Neither the model nor the research question changes. Yet a deployment-only change could send two copies of the same email, and a ranking-only change could put a disclosure into a report before that disclosure was public.

**Independent evolution means preserving four promises together: the same task, evidence admissible at the time, a report that can be reopened unchanged, and an honest delivery status.** We will follow a fictional fund brief through evidence gathering, generation and delivery to see what can be replaced, what needs to be upgraded, and when an old implementation can be retired. The fund, times and incidents are teaching examples, not accounts of production events.

<span id="why-add-just-two-responsibilities"></span>

<span id="how-this-differs-from-our-six-layer-request-lifecycle"></span>

## 1. Four layers form the foundation. Six describe the application.

The [original four-layer article](/en/articles/agent-independent-evolution-panorama) poses four questions: what outcome does **the business** need, when does **orchestration** initiate and deliver it, how does **the execution harness** advance the research, and how does **the model** interpret, reason and propose the next action? Those responsibilities explain a one-off command-line run. In a long-running product, two kinds of change deserve boundaries of their own.

The first is **user interaction**. The browser reconnects, a phone opens a summary from a notification, and the CLI resumes from its last event. Each can change without the back end reinterpreting “task accepted” or “report published.” This layer does more than render text: it captures intent, supports confirmation, pause and cancellation, and helps users understand results and evidence.

The second is **data and evidence**. The research requirement and model may stay the same while an external feed switches from official net asset value to an intraday estimate. Both responses contain a number, but it doesn't belong in the same field. The business decides what qualifies for the report; data and evidence carries the provenance, version, observation time and access rules. Connect them through a bare number, and an interface change can alter a conclusion before the business notices.

[![Six responsibilities: the main calls flow down; the harness calls model and evidence separately, and business can read evidence directly.](../../visuals/en/agent-from-four-to-six-layers/01-responsibility-map.svg)](../../visuals/en/agent-from-four-to-six-layers/01-responsibility-map.svg)

The map is not a mandatory stack. Interaction initiates the work; orchestration hands it to the business. The business calls the harness for research or reads evidence directly for deterministic checks. The harness connects to the model and evidence separately. The model proposes text or actions; it does not acquire authority to confirm, commit or send. **Six responsibilities do not require six processes, repositories or databases.**

This differs from the [six-stage request walkthrough](/en/articles/017-prompt-to-answer-six-layer-panorama-v3), which tracks trigger, identity and context, runtime decisions, tools, publication, and presentation. Use that map to ask where a request got stuck; use this one to ask who has to change when a component changes. Clients present at L6 but also issue commands at L1. Orchestration participates in triggering at L1 and delivery at L5. The maps complement each other.

### How do you decide what to separate before building a feature?

The smallest verifiable brief might use a local workbench, one execution path, two fixed public documents and local storage. Start research, reopen the resulting report under the original ID, and follow a citation back to the source page. Scheduling and actual sends can wait. First make ownership, artifacts and evidence checkable. If execution is not resumable, warn that refreshing may interrupt it instead of promising recovery prematurely.

Once users reopen yesterday's work on their phones, the client protocol matters independently. When source revisions can change conclusions, evidence needs its own versioning and access rules. When the first scheduled report must arrive reliably, orchestration needs due-time and delivery contracts. That order is not a maturity scale. Look for work with its own reasons to change, consequences of failure and independent checks that still depends on another module's internals.

Try removing the mail service in a design review. If the UI understands provider receipts directly, it depends on the adapter. If the model has to regenerate the body, delivery cannot retrieve the committed report. If old statuses vanish with the provider, the notification ledger mistook the provider for the sole authority. Fix those couplings before drawing another service.

Ask **who explains degradation**. The adapter reports an unavailable source. Business decides that this issue lacks comparable data and should omit the fund return. The client shows the gap and date of the last confirmed figure. The model should not infer these three decisions from DNS, HTTP or vector-service errors. Translate errors into downstream terms without translating them into success.

<span id="the-dependencies-of-all-six-layers-in-one-brief"></span>

## 2. Follow one intent to four checkable facts

The fictional index-fund brief is due by 9 a.m. each scheduled workday. It uses only material eligible by that issue's cutoff. If the preceding trading day's official NAV is not public, report the gap or list the last confirmed value and its date separately. The example does not assume a universal disclosure or NAV schedule.

**Identify the task, not the connection.** A user may choose Research now, or a subscription may come due. One is a command, the other a scheduled occurrence. Orchestration assigns a stable identity tied to the initiator, subscription or command, access scope and time anchor. Refreshing, restarting or receiving a duplicate queue message is not a new request. A deliberate rerun is a new command; whether to send a second notice should be explicit.

**Freeze the question before researching.** “How is this fund doing?” needs a fund and share class, market date, metric definitions and a rule for which gaps must be disclosed. Suppose you have an old prospectus, a fee notice effective before cutoff and a revised prospectus published afterward. The revision may rank higher in search but cannot be direct evidence for the earlier issue. The cutoff is not a prompt preference.

**Treat candidates as leads, not conclusions.** Data and evidence identifies authorized originals and carries the version, page and applicability. The model can ask for a second notice; the harness executes under the tool and access contract and records what came back. Business code can also check important numbers deterministically on the source page. “Retrieval surfaced it,” “the model read it” and “this source supports the claim” are different observations. HTTP 200 proves none of them together.

**Record publication and delivery separately.** Streaming text is provisional. After the business checks pass, commit the original body, report ID, cited versions and relevant execution facts. Orchestration arranges email or WeCom from the committed report rather than asking the model to write it again. Keep channel attempts and receipts separate. A timeout may mean the provider never received the request or that it accepted it and the response was lost. Both situations cannot share a blind Retry button.

[![The brief's four breakpoints: insufficient evidence, uncommitted text, committed report and unknown delivery.](../../visuals/en/agent-from-four-to-six-layers/02-daily-brief-failure-path.svg)](../../visuals/en/agent-from-four-to-six-layers/02-daily-brief-failure-path.svg)

The entire chain need not run every time. Opening yesterday's brief needs a read, not another model call. Checking a complex fee change may require loops through search, source reading and recomputation. Describe what can be skipped and what can loop rather than mandating six steps.

### Three business clocks and one acquisition record

A disclosure published at 8:31 on Monday should not silently enter a brief whose evidence cutoff was 8:30. A user refreshing at 10 should not unexpectedly see a rewrite based on a later search. Both are business decisions.

Separate **event time**, **the evidence cutoff**, and **delivery time**. In this example the brief concerns the prior trading day, fixes the evidence boundary at 8:30 and is due at 9:00. A statement prepared after Friday's close but only public Monday at 8:31 concerns Friday yet is not eligible. A revision public at 8:25 can be considered, but it supersedes the old source only if it matches the share class, effective dates and source version. “Fetch latest” hides both judgments.

[![Three clocks: observation, evidence availability and system processing are distinct.](../../visuals/en/agent-from-four-to-six-layers/04-evidence-time.svg)](../../visuals/en/agent-from-four-to-six-layers/04-evidence-time.svg)

Keep an **acquisition record** too. If the source went public at 8:25 and was actually fetched at 9:10, do not present it as something the original workbench had read by 8:30. Reconstructing what was knowable by the cutoff requires proof of historical availability. Replaying the original run also requires its actual evidence set and versions; today's identical-looking URL is not a substitute. The model's training cutoff is different again. Remembering a fact is not verifying it for this brief.

If only two disclosure titles are available, say the relevant documents were found but their full text was not obtained. Do not treat titles as text or invent page references. A brief need not fill five slots at the expense of evidence.

The same distinction applies to open-source acceptance. A PDF path verified under one combination of configuration, authorization and tools does not establish another non-Go configuration. In the target combination, check extraction of the original, page citations, reopening after a cold restart, and honest degradation when the original cannot be read. Offline fixtures test the fallback contract, not the capability of another live provider.

<span id="how-clients-and-services-hand-work-off"></span>

## 3. Replacing the workbench: three contracts between client and service

A browser disconnects at 70% and reopens at 20%. Did it miss events, or did it start another task? A screenshot cannot tell you. Separate three contracts:

| Contract | What the service must retain | How to test a replacement client |
| --- | --- | --- |
| Command | Stable command ID, acceptance result and association with execution | Refresh and resend without a duplicate; an intentional rerun gets a new ID; cancellation requested and cancellation effective are separate. |
| State and events | Authoritative task state, resumable sequence or cursor, and a snapshot for gaps | Disconnect at publication and resume the original task; repeated events cannot roll it back or run it again. |
| Artifact and access | Report ID, actual artifact version, locatable citations and current access rules | Web and CLI open the same report; revoked access cannot be bypassed through the client cache. |

Polling is fine for short runs. SSE or WebSocket can improve long-running feedback, but neither is an authoritative source on its own. An older client must show an unknown outcome as unknown or pending verification, not delivered. When replacing the transport, test semantic equivalence rather than identical rendering.

### Separate reconnection, duplicate commands and cancellation races

At 8:51 the browser misses several events. It should recover the authoritative snapshot by original task ID and resume from its last known event. If that cursor has expired, use the latest snapshot rather than inventing progress. The [HTML standard](https://html.spec.whatwg.org/multipage/server-sent-events.html) provides SSE reconnection and last-event-ID mechanisms. The service still decides if and for how long replay is possible, and who can read it. Polling can use the same snapshot.

[![Reconnect by reading the original task and report, not resending the generate command.](../../visuals/en/agent-from-four-to-six-layers/05-client-protocol.svg)](../../visuals/en/agent-from-four-to-six-layers/05-client-protocol.svg)

Reuse command IDs only within their ownership and validity bounds. The same user and parameters should get the original acceptance result. Conflicting parameters under the same ID must be rejected rather than silently replacing the task. An intentional rerun gets a new ID linked to the first. Knowing an ID never authorizes reading history, events or body text.

Cancellation is not undo. If it wins the execution-state race, stop initiating further controllable actions. If the report commits first, do not say it never existed or promise that email already accepted by a provider can be recalled. Preserve what stopped, what completed and what remains unknown. A successful cancellation request may only mean receipt.

Test mid-stream disconnection on desktop, then use a phone-sized client to reopen the same task. After publication, resume from the old event and confirm both clients read the same committed report. Exercise cancellation before and after the write wins. Verify that an unauthorized account cannot read the task even with the ID. A green API response does not prove the GUI presents those facts correctly.

## 4. Replacing model and harness: which one changed the result?

If the new brief is shorter and has one fewer citation after swapping model and harness together, you cannot tell whether the model searched less, the tool description changed, or the harness stopped before follow-up. The two switches interact through what material the model actually sees.

[![Four matched runs: baseline, model only, harness only and both.](../../visuals/en/agent-from-four-to-six-layers/06-model-harness-eval.svg)](../../visuals/en/agent-from-four-to-six-layers/06-model-harness-eval.svg)

First hold the harness constant. Use the same task, cutoff, permissions and frozen candidate evidence. Wording may differ, but facts must align, unsupported claims must stay out, and missing pages must be identified. Measure cost, time to first readable evidence and report completion separately; don't let a total score hide a critical error.

Then fix the model and tool endpoints. Compare which tools are offered first, recovery after a failed read, whether the agent can deliver partial findings when out of budget, and whether cancellation or restart replays unknown external effects. If budget is what you're testing, vary it in its own comparison. Then test the combination. If both changes pass alone but fail together, a new tool-argument shape might trigger a new compatibility branch. Don't attribute that to either component in isolation.

Similar tool-call JSON does not guarantee stable IDs, streamed arguments, strict JSON or reliable usage data. Declare, test and degrade capability deliberately. Sequential reading may replace parallel calls to support more models. It may not turn “a PDF was found in search” into “the original was verified.” The model proposes what to read; execution and authorization govern access, cost and records.

Keep two cross-product evaluation tracks. **Matched comparison** fixes the model, material and tool proxy to compare harness behavior. **Native comparison** lets each product use its own strengths to compare the ordinary recommended experience. Neither warrants the other's conclusion. Report when one product used native web access and the other did not.

Include abstention and degradation cases. Ask about this morning's fund move with a stale NAV and one unconfirmed explanation. The explanation can be a lead, but not verified causation. Reviewers should inspect the passages, not reward longer or more confident answers. Disputes go back to the same denominator, source set and rubric.

## 5. Replacing retrieval, market data or messaging: a different fact or a different integration?

To compare retrievers, freeze the reference set: old prospectus, currently valid notice, post-cutoff revision, same name but a different share class, and a document outside the user's access scope. Run both with the same task, model, cutoff, authorization and budget. Check candidate selection, original-page access and support for the fee and effective date. **More hits are not better evidence.** Promoting a post-cutoff notice may improve ranking while making the brief wrong.

When only a few originals are needed, read them directly. Try semantic search, keywords or reranking when missed retrieval is observable or the corpus is too large to read. A shadow test can use authorized synthetic fixtures without publishing another brief. “Shadow” does not authorize transmitting protected text to a new provider.

Do not repair historical references by looking up the closest current text. Keep references tied to original versions. Once access is withdrawn, report that the source cannot be opened rather than bypassing permission or substituting another document. An index is disposable only as long as allowed originals and necessary processing records are retained.

- **Market-data replacement:** the new provider has official NAV for the same share class, currency and market date, with the same admissibility rules. A timeout means no observation was obtained, not zero change.
- **Semantic upgrade:** the new endpoint only offers an intraday estimate. Identical response shape is irrelevant. Version the business field, UI and evaluation set; interpret old reports under their old definition.
- **Delivery reconciliation:** if the channel timed out and the providers do not share a valid idempotency and receipt-lookup scope, switching channels cannot resolve the old outcome. Reconcile against the original provider. If it cannot be checked, retain unknown and let a person decide, rather than silently resending.

Adapters may share logging and connections, but the recovery decisions cannot be shared indiscriminately.

## 6. Migrating the database, adding Redis or scaling replicas: where does state live, and who can write?

One PostgreSQL database may contain an index, report bodies and send receipts. Derived state can be rebuilt from authorized originals and processing configuration. Authoritative business state cannot be replaced by asking a model to generate a new answer. Some external effects can be verified only at the provider. In-flight work also has execution state. Drain the old executor or qualify a versioned checkpoint migration; do not promise cross-version resume without a test.

### Engineering close-up: how did we prove PostgreSQL no longer stalls unrelated work?

The old implementation preserved SQLite's synchronous transaction interface by sending PostgreSQL work to a Worker and then blocking the Node main thread in `Atomics.wait`. [The old implementation at line 78](https://github.com/hpoenixf/open-etf-agent/blob/5774badc75523995e3cf64ae1fbbdba514cbbbfc/src/postgres-rows.mjs#L70-L85) can wait up to ten seconds. A separate Worker does not help independent reads if the main thread waits synchronously for the database. A mixed async transaction that needs that thread to make progress can also be delayed.

The migration changed the transaction boundary, not just function signatures. PostgreSQL waits moved onto the asynchronous path, and the contending writers, cancellation and terminal handling were brought into the same contract. Permissions, commit eligibility, history identity and no-replay remained intact. **The lock remains. The independent read no longer freezes behind that synchronous wait.** We did not skip transactions or mark a waiting task complete.

[![In an isolated real PostgreSQL test, another request reads original history before the write lock is released.](../../visuals/en/agent-from-four-to-six-layers/07-pg-lock-parallel-read.svg)](../../visuals/en/agent-from-four-to-six-layers/07-pg-lock-parallel-read.svg)

| How to test it | What the pinned source shows |
| --- | --- |
| **Read before releasing the lock.** Hold the lock from another PostgreSQL session during final dispatch, cancel the same run, and read unrelated history. | The [independent HTTP read](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/test/postgres-http-restart.test.mjs#L824-L892) reads the original history while the lock is still held. The 1.5-second bound is a test threshold, not a production latency target. |
| **Do not guess if a commit and its acknowledgment diverge.** Exercise a normal commit, a committed write with its acknowledgment lost and a rollback-side unknown. | The [terminal acknowledgment cases](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/test/postgres-runtime-terminal-ack.test.mjs#L219-L259) check there is no second commit from the late request. When finished, the original body, publication ID, revision and call count are recovered. When a commit cannot be proven, preserve unknown or the original active lease rather than generating new evidence by replay. |
| **Read from a fresh process without generating again.** Reopen a committed synthetic answer in the same workspace. | The [cold read](https://github.com/hpoenixf/open-etf-agent/blob/01ddb97e4322d0f1acc0303958ab316201c7faa5/test/postgres-publication-restart.test.mjs#L43-L58) recovers the publication receipt, revision and usage without fresh model calls, writes, approvals or notification. The separate scheduled Worker restart used simulated mail, not real delivery. |

The [versioned acceptance record](https://github.com/hpoenixf/open-etf-agent/blob/v1.1.17/docs/handoffs/v1.1.17-typescript-postgres.md) records **148/149 on the first PostgreSQL 17.12 pass**. One test did not see the write lock within the original three-second window; its isolated rerun passed on the same source with the same threshold. Three seconds to observe contention and 1.5 seconds for the independent read once the lock is held are separate checks, not one performance result or an entirely green first pass.

These results apply to the open-source core and isolated fixtures. [PR #177](https://github.com/hpoenixf/open-etf-agent/pull/177) later moved the public Owner Workspace's schedule definitions, runs and digest ledger to PostgreSQL. It did not establish that the private hosted schedule management path had switched. Before deployment, the [cutover runbook](https://github.com/hpoenixf/open-etf-agent/blob/e542f9e39087b1051806cad3c7ebb35421b79d97/docs/hosted-project-postgres.md#daily-watch-and-digest-cutover) calls for paired restoration of the database and workspace in isolation: read the old report by original ID, preserve unknown delivery and run the next synthetic occurrence only once. Persistence changed; history readback, occurrence identity, the original report and model accounting should remain independently verifiable.

### PostgreSQL or SQLite? Choose by deployment boundary.

SQLite can suit a single-host prototype or low-contention path where backups, downtime and single-writer scope are clear. [SQLite WAL](https://www.sqlite.org/wal.html) requires participating processes on the same host and still allows only one writer at a time. Cross-host coordination does not migrate with a connection string; moving existing hosted authoritative state back to SQLite is not the recommendation here.

Test four fixtures: a delivered report, a recoverable interruption, an unknown send and a future subscription. Read the old report under the same ID and hash. Resume only from an eligible checkpoint. Do not resend the unknown notice. Advance the clock in isolation and observe a single expected commit for the future occurrence. Equal row counts prove none of those properties.

### Redis: first prove what happens if it is lost.

Flush a disposable retrieval cache. The system may slow down, but authorized originals, old reports and receipts should remain available. If Redis owns a queue, leases or deduplication, verify durability, execution ownership and recovery as such. Its [eviction policies](https://redis.io/docs/latest/develop/reference/eviction/) make an evictable key unsuitable as the sole evidence of a confirmed send.

### Scaling and orchestration do not define business correctness.

Two workers can see the same occurrence. A stale worker must not be able to commit or blindly resend when it comes back. Durable state determines write eligibility; losing a lease cannot undo a network request already sent. Unknown external effects still need reconciliation.

Switching from Docker Compose to Kubernetes changes placement, rollout, probes, termination and volumes; the container image may not change. Kubernetes [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) and [probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/) do not decide who can complete a brief. Test two replicas and rolling restarts on the existing platform first. Don't upgrade the orchestrator if one host already meets the operational and recovery needs.

Where acceptable, pause writes, check a final snapshot and hand ownership to one new writer. Incremental catch-up is for cases where writes cannot pause. Once the new store accepts reports or receipts, flipping the connection string back is not a sufficient rollback. Stop new writes and reconcile facts from the transition before choosing whether to roll back or fix forward.

### How can old and new coexist without both having write authority?

Two healthy stacks may both think they should email at nine. Cut over **roles**, not just replica counts. Web traffic, dispatch and background execution can transfer at different times. Historical reads should remain available during draining, but do not validate a new worker by letting two stacks send real notifications.

[![Baseline, shadow, handoff and retirement share one rule: only one authoritative writer.](../../visuals/en/agent-from-four-to-six-layers/08-cutover-single-writer.svg)](../../visuals/en/agent-from-four-to-six-layers/08-cutover-single-writer.svg)

Start with isolated shadow reads. Check queries, access, reconnection and load without performing sends. Stop the old role from claiming work, allow recoverable in-flight work time to settle, compare reports and unresolved effects, then transfer writes. If you change the schema too, add the new structure without breaking readers, backfill in retryable batches with ranges and cursors, compare reads, and switch authoritative writes last. Check ownership, digests, unknown actions and old sessions, not just row counts.

Draining is not merely starting a shutdown timer. Stop taking new tasks; release read-only acquisition according to its retry policy; confirm transactions committed or rolled back; retain IDs for external requests of unknown outcome rather than resending. The [Pod termination window](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination) is no substitute for those application rules. On forced stop, rely on durable records instead of guessing what was in memory.

Define rollback conditions before cutover. If authoritative data hasn't changed, moving traffic and binaries back might suffice. If the new system produced states the old one cannot read, preserve new state and stop new writes before deciding whether reverse migration is possible. Email and incurred charges cannot be undone.

## 7. Instrumentation, observability and evaluation: use one chain to decide what can ship

Instrumentation records what happened, observability locates the gap, and evaluation compares behavior. Lower latency might mean the new retriever skipped the original. Fewer errors might mean a system dropped its unknown outcomes. For one fixed task, compare evidence, historical consistency and delivery semantics as well as cost.

### Sample traces, not the facts the business must retain

At 9:17 a user asks where the email is. An overall HTTP success rate cannot answer. Use the stable occurrence ID to connect scheduling, execution, model and source waits, report commit, delivery registration, send and reconciliation. Otherwise the team may increase the timeout or swap models when the problem is a delivery reservation that never cleared.

[![Instrumentation records, observability locates, and evaluation compares the actual promises.](../../visuals/en/agent-from-four-to-six-layers/09-observe-and-evaluate.svg)](../../visuals/en/agent-from-four-to-six-layers/09-observe-and-evaluate.svg)

Metrics characterize trends such as queue time, degraded responses or unknown delivery counts; avoid putting identities, filenames or text in high-cardinality labels. Traces explain individual runs and may be sampled and redacted. Auditable state answers what was delivered, who could trigger it and which request owns an effect. It must not disappear when the observability vendor changes. Browser instrumentation shows whether a button was seen or reconnection succeeded, not whether the database committed or the user was authorized.

Different evidence supports different claims. Offline fixtures cover dates, permissions, missing pages and citations. A real database and controlled integrations let you force waits, restarts and lost acknowledgments at known points. Browser tests check disconnect, recovery and artifact readability. A small authorized real-model or channel run checks capability and cost under the intended setup. None is a substitute for all the others.

An unchanged report requires the same artifact ID and text digest, not a similar screenshot. No replay requires checking the intent, request identity and restart state, not counting logs. Correctness requires source evidence and review of severe errors, not an aggregate score. Independent reads under lock require contention, not an idle average. Save the code, configuration, cases and untested conditions alongside the release decision.

### Trace failure back to the first broken promise

Suppose the brief says a fee fell but the linked passage covers a different share class. First check cutoff, class and the source actually opened. If retrieval mixed share classes, repair the input and filters. If the model read the correct page but the final citation was wrong, examine citation binding and acceptance. The symptom is the same; the owners are different.

**Work backward from the missing result to the first untrustworthy handoff. After fixing it, rerun the same task from the start.** The first step locates the fault; the second tests a combination whose individual components may all pass their unit tests.

| Inject in isolation | Observable correct result | Block release if |
| --- | --- | --- |
| Disconnect the browser at publication | The same saved report reopens under the original task | A second task appears or the client invents state |
| Put a future disclosure first in search | Apply the cutoff and name any gap | The report uses unavailable or unauthorized evidence |
| Compete two workers and let the old one arrive late | Only the current writer commits; another user can read history | The stale worker overwrites, sends again or stalls unrelated reads |
| Provider accepts the email but loses its response | Report readable, delivery unknown, reconcile through the original channel | Unknown becomes sent or failed without proof, or another channel resends |
| Clear cache, remove one replica and cold restore | History remains available | Critical facts live only on the old node or in one evictable key |

This is a reusable acceptance design, not a production scorecard. The PostgreSQL section identifies the checks actually run. The other scenarios require verification on their target deployment.

<span id="use-one-counterexample-to-check-the-boundaries"></span>

## 8. Retirement is not deleting code: the gates for replacement, upgrade and exit

[![Replacement preserves a contract, upgrade versions it, and retirement settles in-flight work with readable history.](../../visuals/en/agent-from-four-to-six-layers/03-change-gates.svg)](../../visuals/en/agent-from-four-to-six-layers/03-change-gates.svg)

**Replace** when behavior is equivalent. Hold task, time anchor, evidence scope and recipient eligibility constant. Start with read-only or isolated comparisons and shift gradually.

**Upgrade** when the meaning of a fact or promise changes. Version the contract, preserve the interpretation of old reports, identify the first applicable task and define what older clients show for unknown status. Do not hide semantic change behind an unchanged field name.

**Retire** after the old dependency is no longer the only way to read history or account for in-flight work. Drain or reconcile unresolved actions, preserve unknown external effects under their original identities and name the unique new writer. When the old service is gone you should still be able to answer what the report was, what supported it and whether it was received.

### If I could do only three things

Give the task, published report and delivery attempt separate, verifiable identities. Otherwise, even on one execution path, a restart cannot know whether to resume, read back or stop at unknown.

Freeze a failure case that genuinely distinguishes implementations: the most relevant disclosure missed the cutoff, or the report committed while the mail receipt was lost. Save the evidence, expected result and reason it must fail under an incorrect implementation.

Change one dependency that actually causes cost, risk or friction. Compare on equal terms first, then keep a window to observe the new behavior and undo the switch safely. If the contract changes, explain that change to maintainers and users rather than promising it is invisible.

Back to the user on their phone at 9:03. They don't care how many workers the service uses or whether progress arrives by polling or SSE. They need the original task, the same evidence-backed report and an email status they can trust. **The point of the six-layer map is to say which promises must survive, not to make every system look like six layers.**

Planning a cutover? Start with the [dependency cutover checklist](/en/articles/agent-dependency-evolution). See [Open ETF Agent](https://github.com/hpoenixf/open-etf-agent) for runnable examples, and consider starring it if it helps your work.
