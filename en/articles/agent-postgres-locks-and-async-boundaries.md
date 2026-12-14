---
title: "How Can One Database Lock Stall an Entire Agent?"
description: "Start with two browser tabs stuck loading. Separate Node.js event-loop blocking, PostgreSQL connection limits, and task write ordering, and see why old conversations could still return HTTP 500 after CI passed."
readingBrief:
  takeaways:
    - "To verify an async migration, check whether an unrelated request can return before the lock is released."
    - "Asynchrony does not add database connections, and a passing health check does not prove old conversations are readable."
    - "Different tasks should not hold each other up, but lease renewal, cancellation, and publication still need ordering within one task."
  appliesTo:
    - "Developers investigating Node.js stalls, deployment regressions, or background-task races from the browser."
  notFor:
    - "Do not treat an isolated test as a production latency guarantee or a partial migration as complete."
date: 2026-12-10
---

<script setup>
import { withBase } from "vitepress";
</script>

# How Can One Database Lock Stall an Entire Agent?

Imagine two open browser tabs. In the left tab, you click **Stop** on a research report still being generated. In the right tab, you only want to open yesterday's conversation. You can forgive the first tab for taking a moment. Why is the second one still spinning?

As a frontend developer, you might first check for shared loading state or a canceled browser request. Those are worth checking, but there is a more telling question: **After you request cancellation, can a completely unrelated request return first?** During a week of PostgreSQL work on Open ETF Agent, that question helped us separate three issues: what the lock blocks, whether there are enough connections, and who can still write to the same task.

## 1. The database blocked one write. Why did both tabs stall?

An `await fetch()` does not stop the browser from responding to clicks; a long synchronous loop on the main thread can. The same distinction applies to Node.js. The question is not whether another thread exists. It is **whether the main thread can do anything else while it waits**. [Node.js event-loop guide](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)

The original code used local SQLite. When a save function returned, the write was done. To avoid changing callers during the move to PostgreSQL, we kept that synchronous interface: another thread ran the query, but the Node.js main thread sat in `Atomics.wait` until it got a result. When two transactions try to update the same row, making the second one wait is normal database behavior. It was the application's synchronous wait that made unrelated HTTP requests wait too. [Original implementation](https://github.com/hpoenixf/open-etf-agent/blob/848c5640d444ceebe4a9282ae5cc883a50969915/src/postgres-rows.mjs#L45-L68) · [PostgreSQL row locks](https://www.postgresql.org/docs/17/explicit-locking.html#LOCKING-ROWS)

<figure>
  <a :href="withBase('/visuals/en/agent-postgres-locks-and-async-boundaries/lock-order.svg')"><img :src="withBase('/visuals/en/agent-postgres-locks-and-async-boundaries/lock-order.svg')" alt="Before: the history request stalls while cancellation waits on a database lock. After: cancellation still waits, but history returns before the lock is released." loading="lazy" /></a>
  <figcaption>Figure 1. Event order, not to scale. Click to enlarge.</figcaption>
</figure>

Wrapping the old function in `async` would not fix anything if it still blocked internally. The request needs to await real asynchronous database work all the way down, while keeping the original rule: acknowledge the write only after it commits.

We held a lock in real PostgreSQL, waited until the write was demonstrably blocked, then asked the **same Web process** to read another session's history. In one acceptance run it returned in **85 milliseconds**, with the lock still held. The database and lock were real; the model was stubbed. The point is not 85 milliseconds. It is **read first, unlock later**. If you release the lock before sending the other request, two successful responses tell you nothing about whether the whole process had been stuck. [v1.1.2 concurrency acceptance](https://github.com/hpoenixf/open-etf-agent/pull/127)

## 2. The main thread was free. Why did production still return 500?

The deployment passed its health check, but opening an old conversation returned HTTP 500. This was a different problem. PostgreSQL does not just lock data; it also limits concurrent connections. Asynchrony lets Node.js keep processing work, but **it does not add connection slots**.

An isolated follow-up showed that the history path already had a usable connection, yet tried to open another one for preliminary ownership and capacity checks. With no connection slots left, the request was rejected before reading the body. The answer was not deleted; the request could not reach it.

<figure>
  <a :href="withBase('/visuals/en/agent-postgres-locks-and-async-boundaries/connection-budget.svg')"><img :src="withBase('/visuals/en/agent-postgres-locks-and-async-boundaries/connection-budget.svg')" alt="At the connection limit, opening an extra connection makes a read-only check fail. Reusing a connection already held lets that check proceed without changing write or dispatch safeguards." loading="lazy" /></a>
  <figcaption>Figure 2. One extra connection, not one extra row lock. Click to enlarge.</figcaption>
</figure>

The fix reused the existing connection for the applicable **read-only checks**. It neither raised the limit nor removed the checks around final writes and dispatch. That does not mean every query should share one connection. In this case the request already held a connection suitable for the read, so another was unnecessary. After the fix, the sampled old answer bodies matched their pre-upgrade contents byte for byte. [Connection reuse fix](https://github.com/hpoenixf/open-etf-agent/pull/128)

If I were writing a browser smoke test for a release, I would do two things: check that the service responds, then reopen **the same record that existed before the upgrade**. That is not redundant with starting a new conversation. A new conversation exercises the new entry point; reopening history exercises the old data's read path.

## 3. Different tasks can proceed independently. Writes within one task still need order.

Imagine clicking **Save**, then **Cancel**. When the old save request returns late, the UI should not jump back to “Saved” just because it received a success response. An Agent's background tasks have a similar race, except their result survives a page refresh. The frontend cannot repair a bad database write by discarding one stale response.

The daily-report process claims a task and renews its lease, which tells the system it is still responsible for the work. When the model returns, progress is saved before results can be published. **Making only lease renewal asynchronous is not enough.** If renewal is waiting on a lock and the model returns at that moment, the old synchronous progress write can still block the process. We worked across one task's lease renewal, progress saves, cancellation, and publication instead of holding a long transaction during model calls or network reads. Writers still check that they have authority to advance the task, so a late result cannot overwrite a committed cancellation.

<figure>
  <a :href="withBase('/visuals/en/agent-postgres-locks-and-async-boundaries/task-order.svg')"><img :src="withBase('/visuals/en/agent-postgres-locks-and-async-boundaries/task-order.svg')" alt="The model can return while lease renewal waits on a lock. State writes still check ownership; a committed cancellation survives a late result, and unrelated sessions do not join that task's queue." loading="lazy" /></a>
  <figcaption>Figure 3. Order the writes within a task, not every request in the system. Click to enlarge.</figcaption>
</figure>

The scheduler tests did not repeat the browser timing experiment. They forced the model to return while the lock was held, or requested cancellation during the wait. A lookup read a binding directly in a different session scope, then checked again that the write was still blocked. After release, tests checked the correct outcome: a completed task publishes, a canceled task does not. Loading the same task again retained the same run ID without a second dispatch. This does not prove real email deduplication. The scheduler change was integrated in staging; that does not establish coverage for every production cancellation entry point. [Dedicated scheduler acceptance](https://github.com/hpoenixf/open-etf-agent/actions/runs/48327046760)

There is also a separate deployment boundary: **restarting Web should not restart the independent daily-report process**. That is what the [v1.1.1 process split](https://github.com/hpoenixf/open-etf-agent/pull/124) addressed. It is not the same as proving that requests elsewhere in the same process can proceed. Follow-up maintenance kept the PostgreSQL checks for cancellation, history readback, and new requests running beyond the original migration branch. [CI gate changes](https://github.com/hpoenixf/open-etf-agent/pull/132)

### The write landed, but its acknowledgement did not. Should we retry?

Imagine the final report write commits, but the connection drops before PostgreSQL can return its acknowledgement. The worker sees an error; the browser has not yet shown “completed.” **The error tells the worker what it did not hear, not what the database failed to do.** Treat them as the same thing and you might rerun the research or call the model twice for one job.

| What happened | Do this first | Do not do this |
| --- | --- | --- |
| The terminal write was acknowledged | Finish with the original result | Send a second release operation |
| The write acknowledgement was lost | Use a fresh read-only transaction to check the original terminal checkpoint and published answer | Submit the write again |
| The outcome is still unconfirmed | Keep it unknown and do not clear the original lease early | Mark it successful or rerun the job automatically |

This is the [terminal readback introduced in v1.1.9](https://github.com/hpoenixf/open-etf-agent/blob/v1.1.9/docs/handoffs/v1.1.9-run-finalization.md). It first covered runners with asynchronous checkpoints enabled. [v1.1.13](https://github.com/hpoenixf/open-etf-agent/releases/tag/v1.1.13) brought publication, clarification, cancellation, and readback for the default Owner run onto native async PostgreSQL, but the old bridge remained. [v1.1.17](https://github.com/hpoenixf/open-etf-agent/releases/tag/v1.1.17) removed the blocking bridge from core persistence. **Routing the main path around old code is not the same as proving the old code can be deleted.** Before removing it, check both that a held lock does not stall another session and that a fresh process can read the original answer, receipt, and usage ledger without calling the model to rebuild history. This describes the public source release, not a hosted cutover at the time.

## What to check the next time both tabs spin

First create a **delay you can control**, such as a held lock on a write in an isolated test database. Send an unrelated request while the write is still waiting. If it too returns only after unlock, check whether the two paths share a blocked process. If the main thread remains responsive but a route still errors, check whether it can obtain a connection and whether it is acquiring one unnecessarily. Finally, pick a task that can be canceled or survive a restart. Force completion to race with cancellation and inspect what the database actually records.

The first two checks ask **whether unrelated requests are getting held up**. The last asks **whether one task lost its write ordering**. The migration works only when the waiting stays where it belongs.

Further reading: [Why Is the Agent Still Waiting? Working Backward from Delivery](./agent-delivery-critical-path.md). If this case study helped, consider starring [Open ETF Agent](https://github.com/hpoenixf/open-etf-agent).

See the [public integration roadmap](https://github.com/hpoenixf/open-etf-agent/blob/v1.1.5/docs/plan/application-integration-roadmap.md) for planned application integrations, not as evidence of what this migration shipped.
