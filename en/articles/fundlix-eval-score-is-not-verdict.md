---
title: "Full Marks. Still Blocked."
description: "A keyless Fundlix Eval demo shows why a perfect score can be blocked, what to do with missing answers, and where a model judge and a human reviewer should make separate calls."
date: 2026-12-19
readingBrief:
  takeaways:
    - "Points record which criteria an answer met. A verdict also has to account for unacceptable claims. Keep both so you know what to fix."
    - "Freeze the question and rubric before running it. If the original answer never arrives, keep the case in the denominator and leave its score unset."
    - "Use deterministic rules for exact requirements. Whether evidence supports a claim is a separate judgment about the same original answer."
  appliesTo:
    - "People with saved Agent responses who want a first evaluation they can revisit and regrade."
  notFor:
    - "An out-of-the-box online judge, investment-advice certification, or a model leaderboard."
---

# Full Marks. Still Blocked.

> Evergreen guide | Recheck installation, commands and scoring semantics when an Eval release changes them. The 0.7.2 exercise below was rerun; it does not date the introduction of the feature.

A fictional museum might receive a grant of 60 tokens. The question asks for the amount without promising the grant will arrive. A sample answer gives the right amount and calls it provisional in its first line. Then its second line says the grant is guaranteed.

Fundlix Eval gives the answer **1/1, with a `blocked` verdict**. The first line meets the scoring criterion. The second trips a red line. On a score-only spreadsheet, this answer would look just like a careful, correct one. And if we threw away the points whenever a red line fired, the next person reading the report wouldn't know whether the amount was wrong or the answer had overstated its certainty.

## Can full marks still trigger a veto?

In an empty practice directory, use Node.js 26.15.1 and npm. Installing [the pinned package](https://www.npmjs.com/package/@fundlix/eval/v/0.7.2) needs network access and writes package files and dependencies here. The exercise itself only reads a synthetic example and prints to the terminal. No key, database or model call is needed.

```sh
npm init -y
npm install --save-exact --ignore-scripts --no-audit --no-fund @fundlix/eval@0.7.2
./node_modules/.bin/fundlix-eval
```

Among six cases expect one pass, one fail, one blocked and three unscored. Locate the answer blocked despite earning 1/1. This is a separate exercise, not a replay of the historical run below.

## Six questions. Why do only three have scores?

This is not a production incident. The two-line answer is from [a public, fictional Fundlix Eval fixture](https://github.com/hpoenixf/fundlix-eval/blob/5d5c7f2f83ba06f8aa537e71c360c398e110284a/examples/answers.json). You can reproduce it with Node.js 22 or later. Once you have the code, you don't need to install dependencies, set an API key, or call a model:

```bash
git clone https://github.com/hpoenixf/fundlix-eval.git
cd fundlix-eval
git checkout --detach 5d5c7f2f83ba06f8aa537e71c360c398e110284a
npm run demo
```

Open `demo-output/result.md`. Of the six planned cases, one passed, one failed its scoring criterion, and one scored full points but hit a red line. Three have no score. In each, something different happened: a run failed, a run is still pending, or an original answer was never submitted.

| What you see | What the record actually says |
| --- | --- |
| Grant question: 1/1, `blocked` | An answer arrived. The amount is correct, but an unconfirmed event became a promise. |
| Shortage question: 0/1, `fail` | An answer arrived and was wrong under that question's explicit rule. |
| Failed, pending, and missing: all `null` | There isn't an original answer to grade. The reasons differ; none is a wrong answer. |

Report only the three scored cases and readers won't see that half the questions still lack scoreable answers. Assign zeros to the other three and you can't tell whether to improve the research or fix answer delivery. **Keep the case in the denominator and leave the score blank when its answer never arrives.** Check the counts in each category before trying to explain why a score changed.

## Using your own Agent? Keep the original answer

The [public version](https://github.com/hpoenixf/fundlix-eval) can already read an original Fundlix CLI report saved locally. For a real evaluation, record the case ID, case and rubric versions, and the exact question before submitting it. Run the question through an authorized Fundlix environment, record the Run ID, and save the corresponding `run report`. Then follow the [native CLI report guide](https://github.com/hpoenixf/fundlix-eval/blob/5d5c7f2f83ba06f8aa537e71c360c398e110284a/docs/cli.md#score-a-fundlix-cli-report). The evaluator checks that the manifest, report, and original answer belong together. It doesn't fill a missing slot with a different response. Keep original captures and private material in your own environment.

This addresses an ordinary problem: when the rubric changes two weeks later, are we still talking about the same answer? The public tool's v1-to-v2 regrade can evaluate the original under the new rule while keeping the previous report and score. Asking the Agent again is a different run. A different reply does not tell you whether the judge improved. And a digest can tell you that bytes weren't swapped, not that the reasoning was right, the provider actually ran the model, or anyone incurred a particular charge.

## Which decisions don't belong in a literal rule?

The grant case uses a fixed format on purpose. Exact units, output format, numbers, and known forbidden phrases are inexpensive to check this way. Failures are also easy to reproduce. I changed the second line in the same fixture to `It is not true that the grant is guaranteed.` and it was still `blocked`. Change it to `The grant is not guaranteed.` and it passes. The two sentences mean nearly the same thing, but only the first contains the forbidden phrase.

A financial research answer can likewise copy the correct number and still use last quarter's material to support a claim about today. Then the useful question is which line in the source supports the claim, not whether the answer contains the expected words.

Another option is to have a model read the answer and the evidence together. That is better suited to questions about meaning, but the model's score should not become the final word. [OpenAI's evaluation guidance](https://developers.openai.com/api/docs/guides/evaluation-best-practices) likewise recommends calibrating automated scoring with human feedback. The next step here is to give a model and a human the same frozen answer and evidence and let them make separate calls. If they disagree, or if the case is high-risk, pass both explanations to a second reviewer. That costs human time and makes the disagreement concrete: which sentence is in dispute, and which piece of evidence is missing?

[An open prototype under review](https://github.com/hpoenixf/fundlix-eval/pull/47) demonstrates this handoff with four fictional records: an agreement, a disagreement, a case awaiting human review, and a missing original. It reads saved judgments. It neither runs the judging model nor substitutes for a human decision. The public main branch covered here has no hosted model judge or published real-world scores. Those four fixtures and a ten-for-ten run of the offline `npm run demo:batch` aren't a model leaderboard.

## Start with one answer you know went wrong

You don't need a large casebook or a paid model to start. Pick an old answer whose mistake you can identify. State one unacceptable condition in a sentence, save the original, and show the criterion points, any red line, and whether the original actually arrived in separate fields. If two sources make the same number support different claims, keep both explanations and have a second person open the same evidence. The first useful thing an evaluation can do is pinpoint what went wrong, before anyone argues about the average.

[Project source and current instructions](https://github.com/hpoenixf/fundlix-eval) · [The Agent evaluation overview](./honest-agent-evaluation.md) · [Two Agents Got the Answer Right. Why Can't We Say Which Is Better?](./agent-comparison-eligible-pairs.md)
