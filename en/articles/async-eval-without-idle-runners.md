---
title: "Can GitHub Actions Exit While a Live Evaluation Is Running?"
description: "One live ten-question evaluation separates host processing, human delay and GitHub runner occupancy. A harder problem follows when several successful reads point to the same request."
date: 2026-12-22
readingBrief:
  takeaways:
    - "Release the runner after registration and retrieve the result by the original request."
    - "Missing evidence calls for a lookup before another submission can spend a second model call."
    - "Measure occupancy with job times, latency with elapsed time and charges with the bill."
  appliesTo:
    - "Developers coordinating long remote tests or batch jobs from CI."
  notFor:
    - "Teams needing a hard real-time guarantee or a forecast of their own bill."
---

# Can GitHub Actions Exit While a Live Evaluation Is Running?

The host is waiting for the model to answer question seven. A GitHub runner is waiting too. Both look busy. Only one of them can make progress on that answer.

Putting the wait in one job made sense. Submit, poll and return the score. One log page holds the story and one exit code signals failure. For a task that finishes in a few seconds I would still start there.

We wanted the laptop closed and the cloud runner free. That left a concrete problem. After the first job exits, how can a second job know it received answers to the exact ten questions that were sent?

## Put three clocks on one scale

Set the start of the Fundlix v2.0.8 registration job to zero. The job exited at 14 seconds. Staging recorded its result at 121 seconds. Retrieval started at 182 seconds and took 15 seconds.

![The two runner intervals total 29 seconds. The elapsed time from registration job start to retrieval job end was 197 seconds.](../../visuals/async-eval-without-idle-runners/en-1.svg)

The operator waited 3 minutes and 17 seconds. The two jobs occupied runners for a combined 29 seconds. The 168-second gap included host work and a further 61 seconds during which the result was ready but nobody had requested it.

This observation cannot establish a 168-second speedup. Two short jobs have separate startup costs and may be rounded separately for billing. Preflight, inference, hosting and publication have their own costs. To evaluate the change I would track runner occupancy alongside the time a user spent waiting.

## Leave the second job something it can verify

Consider a simplified example. Request 41 selected package A and question set P. Registration fixed a run for each question. A later package B might carry the same version number. A lookup for the latest result by version can return a genuine report for the wrong build.

The record must identify who approved execution, exactly what they selected and the unique request. Start retrieval from that record. Check the source, package and question set, then match each original response to its assigned run. Only then does a total mean anything.

![Two reads can exit cleanly. The first sees pending work. Only the second creates the terminal archive for the original request.](../../visuals/async-eval-without-idle-runners/en-2.svg)

The first reader contacts the service successfully, gets a pending response and exits normally. The next reader succeeds too, this time writing a final record. An operator checks the record again. Picking the latest green job selects the reread. Picking the first selects the pending observation.

**Which read created this particular archive?** Find the change that introduced the record, then check the receipt for the job that made it. Conflicting writers or a missing piece of required evidence leave the publisher without a basis to proceed. Searching deeper in history cannot recreate a receipt that was never saved.

## What can we retry after losing the connection?

| Observation | First move | Condition for proceeding |
| --- | --- | --- |
| Connection dropped during submission | Look for the original registration | Consider submission only after confirming it was never accepted |
| Host is still working | Read the same request later | A verifiable terminal result arrives |
| Nine originals for ten questions | Preserve the nine and trace the missing run | Resolve the original attempt without splicing in a replacement |
| Perfect score for a different build | Set it aside and trace the request | Both the original package and question set match |

The third row makes a good drill. Disconnect the reader while the executor continues. When the network recovers, see whether the system looks up the old request or submits another batch. Fixed synthetic answers suffice to test that recovery decision. They carry no weight in a live quality score.

## Could the server wake the next job?

There is a useful comparison in the [anonymous installation after publication](https://github.com/hpoenixf/fundlix/actions/runs/50986352166). GitHub emits a [workflow_run event](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run) for the upstream run. It knows which workflow ended and its conclusion. The downstream job still checks the repository, event and successful outcome, then resolves the exact version from the upstream commit.

An external host writing a result file does not generate that GitHub event. A narrowly authorized notification channel can wake a reader. An authorized operator can also initiate a single read, which is what happened here. A future notification need only identify the request worth checking. The reader would still obtain the score from its trusted source.

If a report has to arrive within a minute, those 61 seconds deserve attention. If releases happen once a day and someone already needs to inspect the result, a single read may be enough. Put all three clocks on the table before deciding.

The [application roadmap](https://github.com/hpoenixf/fundlix/blob/v2.0.8/docs/plan/application-integration-roadmap.md) describes planned work. Continue with [From 8/10 to 10/10: Why One Release Keeps Both Scores](/en/articles/release-eval-second-candidate).

---

[Fundlix on GitHub](https://github.com/hpoenixf/fundlix) · If you found this useful, a star helps other readers find the project.
