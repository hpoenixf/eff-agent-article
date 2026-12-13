---
title: "How to Replace an Agent’s Foundations Without Changing the Model"
description: "Follow one daily research brief through evidence, persistence, and integrations to verify what survives a retriever swap, a database migration, or a channel cutover."
date: 2026-12-13
tags:
  - Agent Architecture
  - Engineering Practice
readingBrief:
  takeaways:
    - "Classify changes as evidence, persistence or integration work, then test them with the same daily brief."
    - "A retriever swap should preserve both support for new claims and the version and access rules of old citations."
    - "A database migration must prove old report readback, task recovery, unknown delivery handling, and a single writer."
    - "Replace on equal terms, upgrade contracts explicitly, and retire only after history and in-flight work are safe."
  appliesTo:
    - "Engineers replacing retrieval, storage or an external provider in an Agent product."
  notFor:
    - "Provider benchmarks or evidence that a production migration has been completed."
---

# How to Replace an Agent’s Foundations Without Changing the Model

A fund research brief goes out by email each morning. Now the team needs to replace the retriever, migrate runtime state to PostgreSQL, and switch market-data vendors before the end of the year. The product manager has two questions: will tomorrow's brief go out, and can subscribers still open the reports they received last week?

A successful demo in the new environment tells you little about either question. A new report can look fine while last week's citations no longer resolve. A working database connection cannot tell you which emails have already gone out. An HTTP 200 from a new data vendor says nothing about whether it uses the same observation date or field definition.

The [four-layer architecture article](/en/articles/agent-independent-evolution-panorama) explains who owns product decisions, orchestration, the execution loop, and model inference. Here we hold the model and Harness fixed. We use the same daily brief to rehearse a change to each dependency. This is a worked example, not a report of a new production migration or a performance comparison.

## 1. Freeze one daily brief and classify what changes

The example tracks a fictional index fund. Before 9 a.m., it uses figures or notices available by the previous trading day, states the evidence cutoff, and sends the brief to existing subscribers. If only an older NAV is available, the report calls it the last available observation, never today's movement.

Follow one daily brief from start to finish. Orchestration claims the scheduled occurrence. Business defines the question and evidence cutoff. The data and evidence layer provides citable market observations and source documents. The Harness brings that evidence into the model and advances the research. Business validates and saves the report; orchestration then delivers it to the subscribed audience. **Data and evidence deserve their own boundary**: the corpus version, market-data definition or retrieval method can change even when none of the other four responsibilities changes. That change deserves its own test of whether claims remain supported. Retrieval-augmented generation (RAG) is one way of locating evidence at that boundary, not the source of truth.

| Design boundary | What changes | Daily-brief example |
| --- | --- | --- |
| Data and evidence layer | Source, observation cutoff, permitted use or retrieval method | Replace a retriever or corpus and still identify the right version of an authorized notice |
| Persistence boundary | Storage technology changes, but established facts cannot be rewritten | Read the original report by ID, retain recoverable checkpoints, and never treat an old receipt as pending delivery |
| Integration boundary | Provider, protocol, connection or acknowledgement semantics change | Switch market and delivery adapters. Replacing official NAV with an intraday estimate also changes the data contract |

A product name cannot tell us which boundary it serves. One PostgreSQL database can contain a rebuildable vector index, a published report that must remain unchanged, and a delivery receipt that must not be invented. Preserving evidence eligibility, write ownership and external outcomes makes each dependency **replaceable, upgradeable and retireable**. A replacement must honor the same contract. A contract change calls for an explicit upgrade and a way to interpret old records. Before retiring the old dependency, keep history readable and settle in-flight work or preserve its unknown outcome.

Now change one variable at a time. For the same brief, check whether today's claims still lead back to their sources, whether yesterday's report still reads back unchanged, and whether the current occurrence or its notice can be repeated accidentally.

[![One daily brief from authorized evidence to a committed report and delivery outcome](../../visuals/en/agent-independent-evolution-panorama/03b-dependency-handoffs.svg)](../../visuals/en/agent-independent-evolution-panorama/03b-dependency-handoffs.svg)

## 2. Data and evidence: replace retrieval without moving old citations

Start by asking whether the change replaces the index store, the retrieval strategy, or the entire knowledge service. All three may affect ranking, but they have different blast radii. When three known documents are enough, reading them directly will often be cheaper than a new index. When precise terms or synonyms are missed, test full-text and hybrid retrieval against those concrete gaps.

Freeze the corpus and cutoff. Use an older fund prospectus, a fee-change notice that took effect before the cutoff, and a new prospectus published after it. Add a notice for a similarly named fund and a document the current user may not access. The retriever may rebuild its index, change chunking, and reorder candidates. Every eligible candidate still needs a source, version, page or passage reference, and relevant timing. Enforce document access before the model reads the data.

Use the same model, Harness, task and evidence cutoff for old and new retrieval. Check whether the correct notice was returned, whether the model actually read it, and whether the fee, effective date and citation in the report trace back to the same eligible document. A single recall score misses a crucial counterexample: the new prospectus might rank first and be read in full, yet it was published after the cutoff. It cannot explain what that edition of the brief could have known.

Historical readback goes through a different path. Resolve yesterday's original citation to its recorded version rather than searching today's index for a similar passage and substituting it. If a source has been withdrawn or access revoked, report that it is unavailable under current rules; do not bypass revocation or fabricate readback using a substitute.

Run the new retriever in shadow mode on authorized synthetic fixtures first. Compare candidates and provenance without publishing a second report. Shadow execution does not authorize sending raw private queries or protected passages to a new provider. After review, enable the new index for selected tasks and retain the old one through the observation window. Fall back only if the old path meets the same access, version and cutoff rules. If neither path has enough evidence, say so in the brief. The [RAG walkthrough](/en/articles/agent-knowledge-retrieval-end-to-end) distinguishes candidate retrieval, actual model consumption and citations; here we use those distinctions as cutover tests.

## 3. Persistence: move state, not just rows

Keep retrieval on the version already accepted. Prepare a committed report, an interrupted Run, a notice with unknown delivery outcome, and a subscription that is not due yet. Testing only completed reports cannot expose two schedulers claiming the same occurrence or a restarted Worker repeating an earlier send.

Restore a snapshot into isolated storage and route outbound delivery to a test sink. Prevent existing scheduled work from running automatically. Read yesterday's report back by its original ID and compare the body hash, source references, and authorization. Confirm recoverable work can continue from a valid saved checkpoint instead of starting over. For an external call with an unknown result, keep it unknown until a receipt or other authoritative record allows reconciliation. Advance the simulated clock and verify that the future subscription creates one Run and one expected delivery attempt. Read back after a restart as well, so an in-memory cache cannot hide loss.

A database that accepts SQL can still be the wrong database. Matching row counts can still hide broken account ownership, state or deduplication keys. Under a slow transaction, can another user still read a committed report? If two schedulers claim the same occurrence, can only the current owner proceed to commit? Adding an await to old code does not prove that synchronous waiting no longer blocks the Node.js event loop. A green connection check cannot replace those observations.

A short write freeze is often the simplest cutover. Stop admitting new writes at the old primary, let operations that can settle finish, capture the final snapshot, verify it, and expose only the new writer. If you must keep accepting writes, you will need a reliable incremental feed, a catch-up gate and an explicit transfer of write authority. Rollback cannot mean changing the connection string back after the new store has accepted reports or delivery records. Stop new writes, reconcile and preserve those records, and then decide whether to roll back or fix forward. Do not let both stores behave as today's writer.

The [PostgreSQL async retrospective](/en/articles/agent-postgres-locks-and-async-boundaries) explains how a database query could block the application. The [v1.1.17 release](https://github.com/hpoenixf/open-etf-agent/releases/tag/v1.1.17) records removal of the synchronous PostgreSQL bridge from the open runtime. A [later pull request](https://github.com/hpoenixf/open-etf-agent/pull/177) addresses a separate schedule ledger for the public workspace. These are the engineering examples behind the rehearsal, not evidence that a private hosted migration took place as described above.

## 4. Integration: missing data and unconfirmed delivery are different failures

Suppose the old market API serves the last trading day's official NAV and the new API puts today's intraday estimate first. Both can populate a field called value. The report cannot treat the values as interchangeable. Define the market-data contract first: fund identifier, observation date, currency and units, official or estimated status, source, and retrieval time. A timeout means temporarily unavailable, not unchanged. Use an old source only if it offers the same meaning and still meets the freshness requirement. Otherwise, leave the observation explicitly missing.

Delivery has a different risk. A request may time out after the provider already accepted the message. Save a stable report and an intended delivery record first. Then derive a stable deduplication key from the occurrence, channel, recipient scope, and report identity. Use a provider idempotency key only when its documented guarantees cover the operation. If a receipt can be checked, reconcile first. If neither is possible, preserve the unknown outcome for separate review rather than sending blindly through another channel. A readable report and a confirmed delivery are separate user-visible states.

Both operations may use the same HTTP client, but their recovery policies differ. Market data is a read: verify meaning and freshness. Email can have an external effect: find out whether it already happened.

## 5. What actually changes when you leave a single host?

Ask what originally guaranteed that only one process could perform the work. A single-machine deployment can take a process-local lock, a local file or a single clock for granted. A second process may invalidate those assumptions. Test each change against the same next-day brief.

| Change | Main impact | What the same brief should prove |
| --- | --- | --- |
| PostgreSQL to SQLite | Transactions, concurrent writes, recovery, and state placement | Consider it for local single-host use. Cross-host coordination and PostgreSQL-specific semantics do not migrate with a connection string. Test competing schedulers, readback after restart, and no replay of unknown sends. |
| Add Redis | Decide whether it is a disposable cache or owns queue, lease and deduplication state | Flush a retrieval cache and confirm that authorized sources still support the brief and old reports and receipts are intact. If Redis owns work or deduplication, requalify failure behavior, durability and execution ownership. |
| Scale from one replica to many | Request routing, task claims, where sessions and checkpoints live, and shared budgets for database connections and model calls | Only one competing Worker can commit; a stale Worker cannot overwrite it; reports remain readable after any replica restarts; slow work does not block unrelated users. |
| Docker Compose to Kubernetes | Placement, rollouts, health probes, shutdown and volume mounts; the container image need not change | Old and new versions may coexist during rollout. Stop the old Worker from claiming new work, handle in-flight work, and let the new Worker resume safely. Verify no duplicate sends, readable old sessions and rollback compatibility. |

[SQLite WAL](https://www.sqlite.org/wal.html) has a concrete boundary: processes that read and write share memory on the same host, and there is still only one writer at a time. This reverse-migration example explains the boundary; it does not recommend replacing PostgreSQL with SQLite for this project's hosted state. [Redis eviction policy](https://redis.io/docs/latest/develop/reference/eviction/) explains why an evictable key should not be your sole delivery receipt. [Docker Compose](https://docs.docker.com/compose/) and Kubernetes [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) and [probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/) govern process placement and traffic. Application state still determines which executor can complete this brief.

I would first separate disposable cache from authoritative state in the existing deployment. Then use the same artifact to test two replicas and a rolling restart. Only then decide whether Kubernetes is worth the operating cost. If a single host is reliable and deploys and restores are manageable, changing orchestrators does not pay for itself. Test retirement too: the system must deliver with its cache turned off, account for in-flight work before the old Worker stops, and read history before the old store is retired.

Collect comparable evidence for the same brief: claims of the occurrence, versions actually sent to the model, report commit and confirmed delivery. Dashboards can flag slower retrieval or more unknown receipts; release qualification still needs matched runs with the same evidence cutoff, model, and budget. Log only required identifiers and categories, not private content, portfolio data or keys.

## 6. Take this table into the cutover review

| Change | First step | What to observe in isolation | Stop condition |
| --- | --- | --- | --- |
| Retriever or index | Freeze the task, corpus, cutoff and access; shadow-query the new route | The right evidence was read, sources support the report, and historical citations still resolve as permitted | Unauthorized data, shifted references, or unsupported key claims |
| Database | Restore a backup and define the sole writer before and after cutover | Read back the old report, resume recoverable work, preserve unknown sends and run the new occurrence once | Conflicting identities, overlapping write authority, or rollback would lose new commits |
| Market-data or delivery provider | Record timing, data definitions, receipts and idempotency guarantees in the contract | A timeout is distinguishable from no data; unknown delivery does not trigger a second send | Formal success without evidence that the data is usable or the action occurred |

A small personal Agent does not need an abstraction platform for every supplier it may one day change. Put a deliberate seam where a real replacement is needed, specify the few behaviors that must survive, and test with one shared user task. A useful boundary lets the system still tell you where the report is, what supports its claims, and whether the notice was sent.

For more architecture notes and runnable examples, see [Open ETF Agent](https://github.com/hpoenixf/open-etf-agent). If it helps your work, consider starring the project on GitHub.
