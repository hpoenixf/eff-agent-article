---
title: "From 8/10 to 10/10: Why One Release Keeps Both Scores"
description: "Two questions about a scheduled reporting change were hard to grade fairly. Separating interface contracts from operational reasoning explains why the old score stays and why the new one cannot prove a model improved."
date: 2026-12-22
readingBrief:
  takeaways:
    - "A failed item without the original answer does not establish why the answer lost credit."
    - "Test exact identifiers against a contract. Give a diagnostic question the evidence needed to distinguish its conclusions."
    - "A new build can earn its own result. Scores from separate cohorts cannot be spliced together."
  appliesTo:
    - "People who write regression questions, qualify releases or investigate failed evaluations."
  notFor:
    - "Ranking models from two ten-question evaluations."
---

# From 8/10 to 10/10: Why One Release Keeps Both Scores

Ten questions dispatched. Ten original answers recovered. Eight passed. The release required at least nine, so this batch fell short.

Then someone asked a much harder question. “What exactly did those two answers get wrong?”

We could see the topics and inspect the code. Question seven concerned a scheduler sweep that claimed no work. Question eight concerned the phase in which a check of pending mail failed. Both required exact internal identifiers in English. The prompts supplied too little evidence to derive their spelling. The investigation view available at the time did not show the original answer text.

**Knowing which item lost credit leaves a gap in the explanation of why.** The respondent might have misunderstood the behavior or described it correctly with another term. There could have been a different error altogether. Without the text, those explanations remain hypotheses.

## Try answering first

Here is a teaching example adapted from the [public tests](https://github.com/hpoenixf/fundlix/blob/v2.0.8/test/daily-brief-scheduler-diagnostics.test.mjs). The times and choices are illustrative.

At 08:02 the worker completes a sweep without claiming a new task. At 08:06 another sweep encounters an error while processing pending mail. At 08:09 a third sweep claims nothing. All three fall within one 15-minute window. Each distinct signal appears once per window, even when it repeats.

![Three sweeps leave two kinds of signal. The third repeats the first. The failure during the mail check remains visible.](../../visuals/release-eval-second-candidate/en-1.svg)

Try these two questions.

**Question A.** Write the exact English value used in the log protocol for the second sweep's failure phase.

Without a field definition, `mail-check`, `outbox` and `pending-mail` are plausible English labels. Demanding the last one also tests prior exposure to a local convention.

**Question B.** An operator sees two records, concludes that the worker ran only twice and says today's morning report failed to send. Which claims should the operator withdraw? What should they look up next?

First, repetition suppression prevents the record count from revealing the number of sweeps. Second, an error while handling a backlog does not identify the message affected. Look up the occurrence by date and edition, then find its delivery evidence. A vague answer about a mail problem would still fall short.

## Where exact strings belong

Suppose an alert filters on `pending-mail` and a new worker emits `pending_mail`. A human can read either one. The alert might fall silent. One character matters here.

I would let a deterministic test compare strings with the declared schema. If a model has to interpret a manual, give it the field table and require an exact reference. If the task is diagnosis, look for the limits it places on the observations and the next piece of evidence it requests.

From the root of the [v2.0.8 source tree](https://github.com/hpoenixf/fundlix/tree/v2.0.8), use a supported Node.js 26 runtime to run the focused tests.

```sh
node --test test/daily-brief-scheduler-diagnostics.test.mjs
```

The first test emits each of three signals twice. No claim, failure during the pending mail check and failure during claim should leave exactly three distinct records. The second breaks the log sink once and checks that a later phase can still be reported. Passing these tests establishes the illustrated diagnostic behavior. Neither test delivers a message to a real inbox.

## One version, two separate examinations

We preserved the earlier questions and added a check when drafting new ones. “Where can the respondent find the evidence for this conclusion?” For an internal constant, find the material that supplies it. If that material is unavailable, ask about observable behavior instead. The passing threshold stayed fixed.

The code also changed. The [new candidate](https://github.com/hpoenixf/fundlix/commit/d97b9ff12ac99ea3d229ce09cf49f44b5fbd6f73) derives its suppression key from visible status, reason and phase fields. It adds tests for mixed sweeps and a failing log sink. The candidate had its own package, a newly frozen question set and ten fresh runs.

![Two complete cohorts under one version. The first retains eight passes. The second earns ten independently. No credit crosses the boundary.](../../visuals/release-eval-second-candidate/en-2.svg)

The [release notes](https://github.com/hpoenixf/fundlix/releases/tag/v2.0.8) report ten originals, ten passes and zero unknown outcomes for the new candidate. Keeping the earlier batch explains why publication stopped the first time. Keeping the second one separate identifies the package that eventually qualified.

It would be tempting to claim a twenty-percentage-point gain from improving the prompt. Both the candidate and the questions changed, and each sample contained just ten items. To estimate the effect of the wording we would need a separate experiment. Hold the software, model and source materials fixed, ask about the same behaviors in two ways and have blind reviewers apply a rubric written in advance.

We solved a narrower problem. A team can repair its questions, change the software and evaluate a new candidate while retaining the full reason it held the first one back.

[How ten questions inform a release decision](/en/articles/fundlix-eval-release-evidence-panorama) · [Retrieving the same batch after execution](/en/articles/github-actions-release-costs#can-github-actions-exit-while-a-live-evaluation-is-running)

The [application roadmap](https://github.com/hpoenixf/fundlix/blob/v2.0.8/docs/plan/application-integration-roadmap.md) covers future work. Check the release record for what shipped.

---

[Fundlix on GitHub](https://github.com/hpoenixf/fundlix) · If you found this useful, a star helps other readers find the project.
