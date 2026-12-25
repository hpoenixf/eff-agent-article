---
title: "When an Agent Gets It Wrong, Which Step Failed?"
description: "Two runs of a sales question both report that evidence was not found. Replacing one step at a time rescues the first run at five different points. The same intervention on the second run has a different result."
date: 2026-12-23
tags:
  - Agent evaluation
  - Engineering practice
readingBrief:
  takeaways:
    - "Find the first observable difference using matched records for the same question and evidence cutoff. Identical wrong answers can lose evidence at different stages."
    - "Handing a correct output directly to a downstream stage can rescue an answer. Inspect the inputs before and after intervention to see whether the replacement merely bypassed the fault."
    - "Use failures to select an intervention, then apply it unchanged to questions held out in advance. Picking a different intervention after seeing each answer overstates its effectiveness."
  appliesTo:
    - "Engineers with access to original answers, tool inputs and outputs, and grading records who need to decide which stage to investigate first."
  notFor:
    - "Diagnosing a model fault from a chat screenshot alone, or estimating production error rates from four synthetic questions."
---

# When an Agent Gets It Wrong, Which Step Failed?

What were Cedar's sales in fiscal year 2025? Give the answer in millions of US dollars, specifying the fiscal year and source.

There are only two pieces of evidence. Source A says sales were 91 in fiscal 2024 and 107 in fiscal 2025. Source B says orders were 119 in fiscal 2025. The correct answer is `107 USDm | FY2025 | A`.

An agent produces the same line twice.

```text
ABSTAIN | no-evidence | none
```

It says it found no evidence. An easy diagnostic is to hand the correct source, A, straight to the next stage and see whether the system can now answer the question.

On the first run, the answer becomes correct. On the second, it still claims there is no evidence.

To make matters worse, on the first run replacing only the tool arguments also produces a correct answer. So does replacing only the tool return value. If rescuing an answer made a component responsible for fixing it, this single record could be assigned to five different stages.

This is a public offline experiment in Fundlix Eval. The company, evidence and faults are fictional, and a script produces the answers according to plan. It has one advantage that real incidents rarely offer: we know in advance which stage was tampered with, and can see whether our diagnostic procedure wrongly blames the others.

## First check whether the correct answer is a legitimate control

The first run is identified as `sales / 1`. It has a matched control and candidate record. The control follows the normal path; the candidate follows the path under investigation. The second run, `sales / 2`, has its own pair. The third happens to pass, but it cannot serve as the control for the first.

Check two things before pairing records.

**First, was the question answerable at the time?** The evidence cutoff is April 30, 2026, at 23:59:59 UTC. Both A and B were published on April 10 at 09:00 UTC and available at 12:00 UTC. Under the experiment's conditions, both can be accessed. B has the right year, but describes orders. Only A supports sales of 107. The amount, metric and citation earn one point each. A passing answer requires all three.

Suppose the cutoff moved to April 10 at 10:00 UTC. The documents would have been published, but they would not yet be available for use under the experiment's rules. Supplying A might still produce 107, but it would give the experiment information unavailable at the cutoff. This hypothetical change illustrates the boundary; every replay below uses the original cutoff.

**Second, which differences are allowed between the pair?** Here we want to trace the path evidence took in a particular run. The script checks the question ID, repeat number, and digests of the prompt, sources and grading rules. It also requires the seed, model-stand-in version, tool snapshot and budget to match. Each record has its own run ID, events must match their owning run, and original answers are verified against their digests. This avoids attaching the result from another successful call to the failing run.

If you cannot yet record intermediate stages, a lower-cost calibration is possible. Follow Eval's [three-question paired calibration example](https://github.com/hpoenixf/fundlix-eval/tree/b55c824e482d6122b942c1dfbe19cb1843268833/examples/evidence/paired-calibration): give one group only the question, and give the other the evidence available before the cutoff as well. If the latter answers correctly, you know that providing the material directly made the question answerable on that attempt. Neither answer shows whether the original system retrieved the material, or whether it passed retrieved material downstream. To distinguish those possibilities, inspect the intermediate stages.

## The first run failed to retrieve A; the second retrieved it but failed to pass it on

Put the first pair of records side by side. The original question prompt lists both source passages; the script separately simulates how they reach the answering stage through retrieval and tool use. In the table, A is shorthand for the source ID and text digest in the retrieval and context records.

| Observation point | Normal control | Candidate under investigation |
| --- | --- | --- |
| Retrieval output | A | Empty list |
| Material assembled into context | A | Empty list |
| Source ID given to the tool | A | Empty value |
| Tool execution result | Success; returns A | No evidence |
| Original answer | 107, fiscal 2025, source A | Abstains; says no evidence |
| Grade | Pass | Fail |

Looking at tool logs alone, you might focus on the empty argument. Trace it upstream: the tool received a list that was already empty. The first observable difference occurs at the retrieval output.

Now open the second run. Retrieval returns A on both sides. Only when assembling context does the candidate turn it into an empty list. From there, the arguments, execution result, original answer and grade are identical to those of the first failed run.

**Store “context was not recorded” separately from “the recorded context was empty.”** The latter tells us where A disappeared. The former tells us part of the record is missing. If a logging system fills both with an empty array, the second diagnosis may be an artifact of logging itself.

Even in the first run, seeing an empty list gets the investigation only as far as the retrieval output. In a real system a badly worded query, permissions filtering, or an outdated index could all yield the same empty list. Choosing among those explanations requires evidence earlier than the retrieval output.

## Why can five different interventions rescue one failure?

Now perform a counterfactual replay. Restore the first run and initially change nothing, verifying that the script reproduces the original record. Then take the output from exactly one stage of the control and replace the corresponding candidate output, letting the later stages execute again with their original logic. Start each new trial from the original record, never carrying changes over from the previous trial.

For example, replace only the empty retrieval list with A. Context assembles A on its own, the tool argument becomes A, the tool returns evidence, and only then does the answer become 107. If you copied the later stages from the control as well, you would not know whether the candidate could use the supplied material itself.

The repository's default report tries replacing the first observable difference. I also used its same `replayOne` function to try each of the six stages of `sales / 1` separately.

| Replace only this stage | What happens downstream | Regrade using the original rules |
| --- | --- | --- |
| Retrieval result | A reaches the answer along the original path | Pass |
| Context | Retrieval is still empty; A is inserted directly into context | Pass |
| Tool arguments | Context is still empty; the tool retrieves the material using the supplied A | Pass |
| Tool return value | Arguments are still empty; a successful result is handed to the next stage | Pass |
| Answer | The tool still reports no evidence; the control answer is returned directly | Pass |
| Grade | The record displays pass; the original answer still says no evidence | Fail |

The third row deserves particular attention. This script retrieves the material whenever it receives the correct source ID. **The person running the replay knows to use A. Where would the original argument generator get that information from?** If all it can see is an empty list, supplying A is effectively answering half the question for it. The trial demonstrates that the tool works when given A. It does not establish that the argument generator should have guessed A without evidence.

The fifth row is more direct. The grader checks whether the submitted answer contains three required items. A reference answer passes naturally. The grader does not check whether that answer was produced through a complete evidence-gathering process.

The last row does not change the answer at all. Before marking a correction, the script requires the original grade to fail, the replay grade to pass, and the replayed original answer to pass when independently rescored against the unchanged rules. Reusing the same rules catches forced grade changes, but cannot detect errors shared by the rules and the reference answer.

Applying the same retrieval intervention to the second run makes the difference clear. Retrieval already returns A there. Give it A again and the next stage still drops the material. The abstentions are identical, but different pieces of code merit investigation first.

## Picking the right stage after the fact versus choosing one in advance

Suppose there is time to change only one thing in the next release. Would choosing a rescue stage separately for each failed question tell us what to change?

The experiment splits by question. Sales and cash select the intervention, while debt and fees are held out for the final check. Each question has three repeats; different repeats of the same question cannot be split across the two sets. The selection rule is also fixed in advance: count the first observable differences only in failed development-set records, breaking ties in pipeline order.

Here the result is particularly easy to misread. The sales question has one retrieval failure and one context loss. The cash question has one argument error, one execution error and one grading error. **Each of the five stages occurs once. Retrieval wins because it comes first.** A report saying only “the development set selected retrieval” could easily give the impression that retrieval failures were most frequent.

Lock that one replacement stage and move to the held-out set. Whatever the failure, the intervention cannot change midway through.

| Held-out record | Original outcome | Consistently replace the retrieval result |
| --- | --- | --- |
| Debt 1 | Both the amount, 17 million GBP, and the current-debt metric are correct, but the citation is `wrong-source` | Not corrected; citation is still wrong |
| Debt 2 | Original answer passes; context record is missing | Cannot replay |
| Debt 3 | Not run | Cannot replay |
| Fees 1 | Source B for total fees was not retrieved | Corrected; the answer is 49 basis points |
| Fees 2 | Original answer passed; complete record | Not applicable |
| Fees 3 | Tool execution failed | Not corrected; tool still fails |

Open the report for debt, repeat 1. It shows two apparently contradictory results. In the per-question diagnosis, `pairs[].replacement` says corrected, because after inspecting the record the diagnostic replaced the answer. In the held-out evaluation, `heldOutIntervention` says not corrected, because only retrieval was allowed to change in advance. **Read the latter to find out how the predetermined intervention performs on new questions.**

Of the six planned positions, one is corrected, two are not corrected, two cannot be replayed, and one is not applicable. If the question is “Of the three originally failing, replayable runs, how many were rescued?” the answer is one. If the question is “How many independent questions were held out?” the answer is only two. The three repeats are deliberately constructed scenarios, not three independent random samples.

Across all four questions there were 12 planned pairs, with every control passing. The candidate completed 11, of which 3 passed and 8 failed, while 1 was not run. The 8 failures include a cash-question grading error for which both sides' original answers are identical character for character. Even claiming that eight answers were wrong would overstate the evidence.

## Next, remove the answer supplied only during replay

Back to Cedar. I would first investigate why the first run did not return A, and add a regression test for the second that checks which material remains in the assembled context when A is already present at the input. Broadening retrieval at this point would leave the second failure intact while adding distracting material, such as the orders of 119.

There is another step before validating a fix worthy of release. Remove A supplied by the control; let the candidate retriever find it using only the original question, permissions and index available at that time. Use a fresh set of questions not used to tune the intervention. Check that the system retrieves sales, does not confuse orders with sales, and still abstains when evidence is unavailable. That is a proposed next experiment. This article does not establish any such improvement in product performance.

If a real model generates the answers later, an unchanged rerun may alternate between success and failure. We could first repeat the unchanged version to understand its baseline variability, then use the same budget to compare distributions of outcomes after the intervention. Jaineet Shah's preprint [Causal Agent Replay](https://arxiv.org/abs/2606.08275) discusses intervening at one stage, continuing execution and estimating changes in outcome distributions under stochastic policies. Our deterministic script avoids the expense of repeated model requests, so it does not measure that variability. If the original tool state cannot be restored, or if both model and index change together, the conclusion should stop at “these two runs produced different results.”

For the first run, the most useful investigation record could be three sentences.

> Source A was available at the cutoff, but it first went missing in the candidate's retrieval result. Restoring only that retrieval result allowed the original downstream stages to answer 107 and cite A correctly. To explain why retrieval missed it, investigate the query, permissions and index version used at the time.

That is enough for the next engineer to know where to start, and makes clear which evidence still needs to be gathered.

## Reproduction and sources

Run the pinned Fundlix Eval source version with Node.js 22 or later. Once the code is downloaded, the experiment does not need a model key. It makes zero real model requests; token usage was not measured.

```bash
git clone https://github.com/hpoenixf/fundlix-eval.git
cd fundlix-eval
git checkout --detach b55c824e482d6122b942c1dfbe19cb1843268833
node --test test/first-observable-deviation.test.mjs
node analysis/trace-study/study.mjs --traces > traces.json
```

To reproduce the six additional single-stage interventions in the article, run the following in the same directory. The last two columns of output are the replay grade and the result of rescoring the replayed answer under the fixed rules. Change the repeat number to 2 to verify that replacing only retrieval still fails in the second run.

```bash
node --input-type=module <<'JS'
import { fixture, study, replayOne } from './analysis/trace-study/study.mjs'
const { pairs } = study(fixture, { includeTraces: true })
const task = fixture.cases.find(c => c.caseId === 'sales')
const repeat = 1
const pair = pairs.find(p => p.caseId === task.caseId && p.repeat === repeat)
for (const step of fixture.stages) {
  const r = replayOne(fixture, task, repeat, ...pair.traces, step)
  console.log(step, r.result, r.after, r.independentlyRescored)
}
JS
```

- [Fundlix Eval research issue #152](https://github.com/hpoenixf/fundlix-eval/issues/152) and [PR #153, merged on December 22, 2026](https://github.com/hpoenixf/fundlix-eval/pull/153), describe the scope of the experiment. It is an offline research example shipped in source code, not a production policy or release gate.
- The [fictional financial evidence](https://github.com/hpoenixf/fundlix-eval/blob/b55c824e482d6122b942c1dfbe19cb1843268833/examples/pilot/finance-v1.json) and [generation of questions and grading rules](https://github.com/hpoenixf/fundlix-eval/blob/b55c824e482d6122b942c1dfbe19cb1843268833/pilot/freeze.mjs) provide the original numbers, evidence availability times and scoring requirements.
- The [grouping and fault assignments](https://github.com/hpoenixf/fundlix-eval/blob/b55c824e482d6122b942c1dfbe19cb1843268833/analysis/trace-study/fixture.json), [single-stage replay implementation](https://github.com/hpoenixf/fundlix-eval/blob/b55c824e482d6122b942c1dfbe19cb1843268833/analysis/trace-study/study.mjs) and [targeted tests](https://github.com/hpoenixf/fundlix-eval/blob/b55c824e482d6122b942c1dfbe19cb1843268833/test/first-observable-deviation.test.mjs) cover preservation of original records, mispaired records, forced grading changes and held-out-set isolation.
- The [three-question paired calibration guide](https://github.com/hpoenixf/fundlix-eval/blob/b55c824e482d6122b942c1dfbe19cb1843268833/examples/evidence/paired-calibration/README.md) and [Shah, Causal Agent Replay, June 6, 2026](https://arxiv.org/abs/2606.08275) discuss controls with supplied evidence and interventions under a stochastic policy, respectively.
