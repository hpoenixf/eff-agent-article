---
title: "A Timer Is Not a Queue: Timely and Recoverable Agent Jobs"
description: "Separate durable enqueueing, immediate wakeup, periodic recovery, leases and uncertain external effects using a synthetic research task."
readingBrief:
  takeaways:
    - "A failed trigger must not lose the task."
    - "Short claims and conditional commits protect concurrent workers and late results."
    - "A timeout does not prove an external service did nothing."
  appliesTo:
    - "Personal applications with asynchronous research, generation and notifications."
  notFor:
    - "Broker throughput benchmarks."
---

# A Timer Is Not a Queue: Timely and Recoverable Agent Jobs

> **Fundlix v2.2.2 public module · Worker:** Worker consumes the original task binding, lease, context and report contract; stop/reopen follows the admitted execution record. A possibly dispatched call without a receipt is not replayed by a new Worker. [Fixed source](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/worker.mts) · [Related test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/worker-composition.test.mjs). These are source and test references, not a new run or production acceptance claim.


Suppose a report takes two minutes to generate while a scheduler scans a jobs table every five minutes. Normal queue waiting can approach five minutes; longer model timeouts cannot fix it. These numbers are teaching assumptions. Frequent scans can also increase idle database activity.

Use a daily synthetic research brief as the running example. An ad-hoc web request and the scheduled morning occurrence should go through the same submission boundary. The timer answers “which job is due when?” The durable record answers “does the work exist?” The worker answers “who is running it?” If the web process also owns the timer, a release can cross the trigger time. Recovery then needs a schedule ledger that can discover a missed occurrence. Separate processes can help on a single host without adding a broker; they do not turn a shared host and database into high availability.

## Two trigger paths, one durable task

Commit task ID, authorized input revision and state in one transaction. Send a short wakeup after commit. If that fails, a scheduled scan discovers the same task rather than creating another. HTTP 202 only acknowledges a trigger.

| Stage | Record | Recovery boundary |
| --- | --- | --- |
| Enqueue | ID, revision, authorization | Rollback creates no task |
| Claim | Attempt, lease, execution identity | Reconcile external effects on expiry |
| Execute | Provider request and known/unknown outcome | Do not blindly repeat paid calls |
| Publish | Immutable report revision | Read the original ID after restart |

## Claim in a short transaction

Assume a jobs table with primary key id and due_at, state, run_id and lease_until fields. This is an unexecuted standalone design fragment:

```sql
WITH candidate AS (
  SELECT id FROM jobs
  WHERE state = 'pending' AND due_at <= now()
  ORDER BY due_at, id
  LIMIT 1 FOR UPDATE SKIP LOCKED
)
UPDATE jobs j
SET state = 'running', run_id = $1,
    lease_until = now() + interval '2 minutes'
FROM candidate c WHERE j.id = c.id
RETURNING j.*;
```

Commit before calling the model. Completion must check task ID, execution identity, state and unexpired lease. Renew long-running leases; late executions cannot commit. [PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html) explains that SKIP LOCKED suits queue-like contention rather than general consistent reads.

Leases cannot cancel an external request. Connection loss after dispatch may hide a charge or a delivered notification. Preserve unknown and attempt identity; reconcile before retrying, and expose an explicit recovery choice when reconciliation is impossible.

### A lease is not a retry policy

A real implementation must decide which jobs can be claimed again. The sample SQL claims only pending work. A timed-out running job needs an explicit transition back to eligibility after reconciliation, or a fresh run token with the old attempt preserved. Work that has not reached a billable phase may be safe to retry; the scanner must not silently turn an unknown external outcome back into pending.

Suppose A is stuck on a model call, B takes over after expiry, and then A returns before B. A write keyed only by job ID could install the stale result as today's report. Check the current execution token and unexpired lease in the conditional update and commit publication in the same transaction. If A updates no row, it cannot publish. This fences local writes, not network requests that have already left the host. For delivery, a [transactional outbox](/en/articles/agent-app-transactional-notification-outbox) separates report commit from the external send so the research job does not have to pretend it knows what is in the inbox.

## Which rules apply to yesterday’s queued email after an upgrade?

Suppose the job emails a summary once the report is ready. Try a hypothetical upgrade of that step. A v1 job stores only the recipient and summary. Its contract promises immediate delivery in a fixed language. In v2, users can choose a language and time zone for delivery at 9 a.m. local time. A new worker decodes an old message and fills missing fields from the current profile. An email due immediately now waits until tomorrow.

I would start with a mixed-version test. Enqueue a v1 job at noon, pause consumption, change the profile preferences, then let v2 take over. With permission still valid, the email should go out immediately in the original language. Run it again with permission revoked and expect zero sends. The job preserves the original intent. The worker still checks current permission.

| What can the worker establish? | How to proceed |
| --- | --- |
| The old contract is clear and the new format can express it | Convert deterministically, keeping the job identity and idempotency key |
| The old contract is clear but the new format supports only scheduled delivery | Route by version to a handler that still supports immediate delivery |
| The recipient or delivery time is ambiguous | Pause for confirmation instead of guessing from current preferences |
| The connection dropped after dispatch and delivery is unknown | Reconcile the original attempt before considering a resend |

Test the rollout order too. Deploy readers for both versions to all eligible workers before enabling v2 writes. Leave a v2 message queued during a simulated rollback and verify that a v1-only worker cannot claim it. Finally, replay a v1 message from the dead-letter queue. Keep a compatible reader or a tested conversion path as long as delayed jobs, retries or dead-letter replays can bring back old messages.

## Acceptance

Simulate competing workers, a failed post-commit wakeup, a worker crash, a late expired execution and an external simulator that loses the response after executing. Verify tasks persist, stale workers cannot publish and unknown effects are not unconditionally replayed. Qualify real providers separately.

Fundlix has its own [scheduled research and delivery contract](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/schedule-delivery.md); this SQL is not its implementation. Future event and messaging integrations are in the [application roadmap](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md).
