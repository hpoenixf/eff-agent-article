---
title: "When the Web App Fails, Why Keep the Worker Running?"
description: "Trace a daily brief through systemd, a PostgreSQL advisory lock and a task record. Replay an unknown result offline to see how it changes a recovery decision."
readingBrief:
  takeaways:
    - "Recover just the failed role so the other process can finish its work."
    - "Process identity, scheduler ownership and the daily record tell you who is running, who can claim work and which slot was claimed."
    - "A fresh claim can appear as unknown. Keep the original task identity and wait for a result."
  appliesTo:
    - "Applications that run separate web and scheduling processes and store task history in PostgreSQL."
  notFor:
    - "Systems that require exactly-once email, payment or model calls outside the database."
---

# When the Web App Fails, Why Keep the Worker Running?

At 8 a.m. the worker claims today's research brief. At 8:01 the website goes down. The operator clicks “restart application” and the page comes back. Now come the harder questions. How far did the brief get? Did the model receive the request? Should we run it again?

In this example, the only failure we know about is the website. If the worker is still writing, its task history may soon answer those questions. Killing both processes leaves us investigating whether the interruption came before or after the model call.

Here is the recovery condition I would write down first. **After the web app recovers, the same worker invocation should still be running and able to finish its job.**

## Three reasons a service may be down

On Linux, `systemctl enable` wires a service into its configured startup target. `start` starts it now. Running only the second command can leave nobody responsible for bringing it back after a reboot. Conversely, `enabled` says little about its health right now.

If both roles can start independently and safely, enabling each at boot and setting `Restart=on-failure` may be enough. The [systemd restart rules](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html#Restart=) respect an administrative stop. The manager will not immediately undo it through the restart policy. A manual stop exercises a different path from a crash.

Things get harder when startup depends on application state. A release handoff might have put a new package on disk while the database transition remains incomplete. In that case I would have a coordinator start at boot and read the local records first. In the following single-host design, every operation that can change service state shares a write lock.

| Observation | Recovery decision |
| --- | --- |
| First start after boot, desired state running, previous handoff complete | Check the approved package and environment, then start in order |
| One role exited unexpectedly during operation | Rate-limit retries and recover just that role |
| An administrator stopped the service for maintenance | Honor the stop until an authorized request resumes it |
| Incomplete handoff or an unexplained stop | Pause automatic action and record the missing evidence |

The word `inactive` cannot capture that table. Persist the desired state and maintenance flag separately, and consider the current boot ID and failure records. The maintenance command should record intent before stopping a service. Otherwise the next scheduled check might undo the operator's work.

## After recovery, check what stayed put

On a systemd test machine, run this read-only command before and after the fault. Substitute your own unit names.

```sh
systemctl show brief-web.service brief-worker.service \
  -p Id -p ActiveState -p SubState -p MainPID \
  -p InvocationID -p NRestarts
```

For a web-only recovery I expect the web `InvocationID` to change and the worker's to stay the same. This identifies one invocation of a unit, which is more useful than a PID that may be reused. Check that the expected web process owns the listening socket, then test an authenticated route. If the application promises a redirect to login at the root and a 401 for anonymous access to a protected API, test both. A reverse proxy's welcome page tells us little about the app.

The [process reader in Fundlix v2.0.3](https://github.com/hpoenixf/fundlix/blob/v2.0.3/scripts/deploy/read-hosted-systemd.py) also checks the control group, user, working directory and role entry point. It reads the process start time again after inspecting the installation record to catch a process that changed during sampling. One field stands out. Even with both processes running, `schedulerLease` still reads `unknown`.

The next piece of evidence lives in the database.

## One process, one lock, one record

Suppose only the worker needs recovery. First check whether anyone holds scheduling rights for that workspace. If an old session still holds the lock, find its owner. A process count or database connection name alone is insufficient. Match the database, lock key and holding session to the expected worker. If the ownership is unclear, hold off on starting another instance.

The [scheduler](https://github.com/hpoenixf/fundlix/blob/v2.0.3/src/postgres/scheduled-worker.mts) uses a dedicated connection to try to acquire a PostgreSQL session-level advisory lock. Even if two candidates see an opening simultaneously, the database decides. A candidate that fails to acquire the lock cannot begin consuming work. The holder checks the backend and lock key on the original connection and gives up leadership if it cannot verify them. [A session-level lock is released when its session ends](https://www.postgresql.org/docs/current/explicit-locking.html#ADVISORY-LOCKS). The new worker can acquire it after the old worker already claimed today's task.

How can we tell whether that happened? Two fragments from the [daily task writer](https://github.com/hpoenixf/fundlix/blob/v2.0.3/src/gui-host/daily-postgres.mts#L245-L266) determine who gets the work.

```sql
ON CONFLICT(scope,watch_id,day) DO NOTHING
```

```ts
if (result.rowCount === 1)
```

Within one scope, a daily schedule can insert just one occurrence for a business date. Only the successful inserter receives the work. The key also sets a limit on this design. Change the brief to run every morning and evening, and day-level deduplication will suppress the evening edition. Give each scheduled slot a stable identity and define the time zone and catch-up rules.

### Two different claims

“The host claimed it. Should I rerun today's brief?” My first question would be where the operator saw the word “claimed.”

| Record | Who claimed what? | What to inspect next |
| --- | --- | --- |
| `CLAIMED` in the [operations receipt](/en/articles/github-issue-start-service-receipt) | The host accepted a check or start request | Follow the same `requestId` to its outcome and the role invocation IDs |
| `claimed` in the daily task table | The worker obtained this occurrence of the brief | Look up the original run by workspace, schedule and due time |

Both can be true. The original worker may already have claimed the brief when the host restores the web app. Even if [Suite Ops](/en/articles/agent-engineering-suite) reports a successful start, the brief still needs its own history check. Leave both identifiers for the next operator so they know which one leads to the model's answer.

## The easiest second to misread

I came across this line in the [task history mapper](https://github.com/hpoenixf/fundlix/blob/v2.0.3/src/gui-host/daily-watch.mts#L132-L143).

```ts
status: row.status === 'claimed' ? 'unknown' : row.status
```

A fresh claim appears as `unknown`. Submission may be in progress, or the worker may have stopped just after making the claim. That field alone cannot distinguish them. Here are three synthetic observations you can replay with Python 3.

```python
history = [
    ("brief", "08:00", "unknown", None),
    ("brief", "08:00", "submitted", "run-7"),
    ("brief", "08:00", "completed", "run-7"),
]
target = ("brief", "08:00")
for watch, slot, state, run in history:
    if (watch, slot) != target:
        continue
    print(state, run)
    if state in {"completed", "failed", "cancelled"}:
        break
else:
    print("unconfirmed")
```

Keep all three rows and the replay reaches `completed run-7`. Remove the last row and it ends at `unconfirmed`. These are three snapshots of one record. In a real check, pin the workspace, schedule ID and a `scheduledAt` with a date and time zone. Once you have a Run ID, keep checking it too. Bound the wait. If the deadline passes without a result, preserve the original record for investigation. Creating another schedule would change `watch_id` and neatly sidestep the constraint we just relied on.

## A lost response during an upgrade

Suppose a production Issue shows a successful preflight, then the connection drops. A working login page could still belong to the old web process. Open the original job and look for the handoff under that same Issue. Check the digest on each role, the single worker lease and open ingress. For a scheduled task, compare its occurrence and claim before and after the switch.

An authorized `/production vX.Y.Z` already starts the checks and handoff. Another Issue could request another operation. Keep the outcome unknown until the original receipt arrives. [Try a missing handoff offline](/en/articles/github-issue-start-service-receipt) before practicing on a live service.

## The drill I would run

The [Fundlix application roadmap](https://github.com/hpoenixf/fundlix/blob/4be1720d128296f9d986f9cf0c65022f9b60ad0c/docs/plan/application-integration-roadmap.md) separates queue, provider and delivery status. To test the first of these, create one schedule in isolated staging with both individual and digest email disabled. Record both invocation IDs. After the claim, cause only the web process to fail. Check that the original worker survived, that the scheduled slot has one history entry, and that the same Run completed with a readable result. Submit the [same start request](/en/articles/github-issue-start-service-receipt) again. Neither invocation ID nor the execution record should change.

Test a worker failure and a full reboot separately. The first asks who holds the lock after the old session exits. The second asks who performs the initial start when nobody logs in. A successful manual start cannot answer either question.

One gap remains outside the database. The model may have produced an answer just before the worker exited without saving it. The history still has one row, yet the provider may have billed the call. Before retrying, look up the original request receipt or use an idempotency key supported by the provider. Without that evidence I would show “today's brief is awaiting confirmation.” A website outage is a poor reason to buy the reader a second copy.
