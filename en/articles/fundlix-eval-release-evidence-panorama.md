---
title: "From Ten Live Questions to a Release: The Fundlix Eval Evidence Trail"
description: "A trailing slash in Fundlix 1.4.4 shows why releases should pin the candidate, read back original answers, and separate grading, reruns, and human review."
date: 2026-12-19
readingBrief:
  takeaways:
    - "Bind the candidate, questions, and rubric before dispatch. Old answers describe the old candidate; they cannot qualify new code."
    - "Preserve each run's original answer and status, then grade from those materials. Keep unanswered questions in the batch."
    - "When the rule changes, regrade the original separately. When the model or candidate changes, start a new run."
    - "Ten cases can catch release regressions. Model comparisons need larger, paired samples, and an uncalibrated semantic judge should not block a release."
  appliesTo:
    - "Teams setting up the first live release check for an agent CLI or workbench."
  notFor:
    - "Ranking models from ten cases, or establishing financial research quality and production rollout."
---

# From Ten Live Questions to a Release: The Fundlix Eval Evidence Trail

Fundlix 1.4.4 sent ten live questions and recovered ten original answers. The open-source evaluator passed nine. The one miss concerned a directory name related to the release's packaging change: the model added a trailing slash, which the frozen literal rule did not accept. The team did not resubmit the question or change the rule to make the result ten out of ten. The [release notes](https://github.com/hpoenixf/fundlix/releases/tag/v1.4.4) tie the result to the [candidate commit that actually ran](https://github.com/hpoenixf/fundlix/commit/a023bcdca81accf7d2ea140f5350664bfbf6937c).

A few days later, the useful question is **“Can I still identify the original answer, the rule that rejected it, and the code that produced it?”** That determines whether to fix the model, the rubric, or the release process. Pin what you're about to test, retrieve the original answers from that execution, then grade independently. Each step has to leave something the next step can use.

![The release evidence trail: pin the candidate, questions, and rubric; dispatch and read back same-run originals; grade offline and hand the findings to the release owner. Regrade for rule changes; rerun for candidate changes.](../../visuals/fundlix-eval-release-evidence-panorama/fundlix-eval-release-evidence-panorama-en.svg)

[Open the full vector diagram](../../visuals/fundlix-eval-release-evidence-panorama/fundlix-eval-release-evidence-panorama-en.svg)

## 1. Start with what the packaging change should make observable

Version 1.4.4 fixed a packaging problem in the final image. An image can build and its program can start while an optional module is missing. Test the behavior you can observe, not whether the model can recite the feature description. The release's Compose CI checked whether the module loaded inside the final image without network access. The live batch exercised the agent from question to answer. A correct directory name would not replace the container check, and passing that check would not fill in a model answer.

Cut a branch from the reviewed scope and pin the staging commit rather than testing whatever happens to be on main. The [public Fundlix preflight plan](https://github.com/hpoenixf/fundlix/blob/v1.4.4/docs/release-preflight-plan.md) divides ten questions into three fixed fundamentals, three drawn from an eligible pool before dispatch, and four tied to release changes. Fixing the seed, question text, and rubric does not make the sample representative. It stops you from changing the sample once you have seen the answers. For each change-linked case, write down what a user should observe; identifying a changed file is not a test of the behavior.

If a fix lands after testing, keep the old results, but treat them as evidence for the old candidate. An unchanged version number does not imply unchanged runnable code. The release owner should verify that the runnable content still matches what was tested; changes to publication metadata must not bring untested code along. A preflight plan fixes scope. It is not a live run, a grade, or permission to publish.

## 2. The ten originals came from readback, not a count of requests

The 1.4.4 notes specify that the originals came from the same runs that received the questions. Dispatch is only the first step. A successful request or a partial line streamed to the screen does not establish that the complete answer can be retrieved. Bind the question and candidate to a run before sending, then read the answer using that same run identifier. Keep the original intact. Extracting the last line, normalizing line endings, or dropping punctuation belongs to grading, not to rewriting the source.

If one of ten questions times out, keep the timeout. If the request may have been accepted but its outcome is unknown, look up the existing run rather than automatically dispatching again. If a follow-up run is needed, give it a separate record. Missing or pending cases stay in the denominator; an unset grade is not the same as an answer scored zero. The distinction tells you whether to troubleshoot dispatch, persistence and readback, or the answer itself.

A CLI that produces answers, a place that won't overwrite a previous batch, and a way to retrieve the same run are enough to start. You do not need a new scheduling service. The collector owns run identity, execution status, and original content; Eval consumes frozen material, without asking the collector to call the model again. Share the casebook and redacted findings when appropriate, while keeping private answers within their authorized audience.

## 3. Does the extra slash call for a regrade or a rerun?

If a downstream consumer requires an exact directory name, an extra character is worth flagging. If the interface already accepts both spellings, revise the rubric and regrade **the same original answer**. Save the result separately and retain the old verdict. This asks, “How would the new rule treat the answers we already have?” If you change the model, prompt, tools, or candidate, start a new run instead. That asks, “What does the new candidate produce?”

The [pinned public Fundlix Eval source](https://github.com/hpoenixf/fundlix-eval/tree/5d5c7f2f83ba06f8aa537e71c360c398e110284a) provides offline literal grading, frozen sampling, and controlled regrades. It can read saved answers or Fundlix CLI reports; read the verdict from the result file rather than inferring it from a successful exit code. The 1.4.4 record still says nine passes under the rule in force at the time, not a hypothetical perfect score under a relaxed rule. That awkward number makes it possible to see what moving the line would change.

## 4. A model comparison starts with a different question

The 1.4.4 result describes a single candidate, ten live cases, and one rubric. Fixed questions were deliberately selected, change-linked questions only cover that release, and random cases came from a defined pool. Nine passes do not imply 90% accuracy on arbitrary financial research. A trailing slash and a thousandfold unit error might both fail while having very different consequences. The release owner needs to read the failed case, identify the affected behavior, and consider the independent tests.

If the question is whether a different model or architecture improves research, run a separate paired experiment. Give the baseline and candidate the same frozen questions under the same relevant data cutoff and permissions. Compare their results case by case. Report dispatch and readback separately from quality, latency, cost, and abstention. An answer given when the model should have abstained is a different error from backing away when the evidence was sufficient. Plan the sample around the differences you need to detect, report uncertainty, and keep a held-out set if you repeatedly tune the system. The ten-question smoke check can stay small.

Literal rules cannot tell whether a citation supports a claim. For this job, give an independent model judge the same original answer and the evidence it is authorized to see, and calibrate it against human labels. Establish how often people agree on the criterion, then check which high-risk failures the judge misses on held-out examples. Route disagreements and incomplete evidence to human review. The [public advisory pilot](https://github.com/hpoenixf/fundlix-eval/blob/main/docs/advisory-judge-pilot.md) reconciles external judgments with human reviews. It was not the basis of the 1.4.4 outcome and is not evidence that a live judge is ready to block releases unattended.

## 5. A release gate need not keep a model online

A live run requires a connection, but revisiting saved answers does not require another model call. Start with deterministic checks in everyday CI, run live questions when they matter for the candidate, and put the grading and reasons for failures in front of the release owner. If a judge is unstable, data cannot leave its approved environment, or provider failures repeatedly cause unrelated blocks, do not put an online judge in front of every merge. A hard rule for a known error and an advisory semantic finding need not share a gate.

Automate a rule once it is stable, someone can act on its failures, and the policy for missing evidence is clear. Automation can read the same report as a person, but must not substitute a different candidate, silently relax the rubric, or drop unanswered cases. When the next person asks why only nine passed, they should be able to get from the release notes to the original answer without asking the model again.
