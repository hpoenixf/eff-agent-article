---
title: "Full Marks. Still Blocked."
description: "Four versions of a museum grant answer expose a false rejection and a false acceptance. Follow one saved response through rule scoring, semantic review, human disagreement and an audit of passes."
date: 2026-12-19
readingBrief:
  takeaways:
    - "Keep points, vetoes and review findings separate so you can distinguish a bad answer, a bad decision and a missing response."
    - "Regrade the original and keep the earlier verdict. A better answer on a new run cannot vindicate the old one."
    - "Reviewing failures can uncover false rejections. Sample passes as well to estimate how many errors escaped."
  appliesTo:
    - "Anyone with saved Agent responses deciding whether to fix the answer, revise the rubric or recover missing evidence."
  notFor:
    - "Real model accuracy estimates, investment advice certification or ready-made release thresholds."
---

<script setup>
import { withBase } from 'vitepress'
</script>

# Full Marks. Still Blocked.

> Evergreen guide | The installation exercise uses 0.7.2. The semantic review walkthrough uses a separate [Eval source snapshot](https://github.com/hpoenixf/fundlix-eval/tree/8126476e9658fadb19e9849b8314a4e26c7f02bb) checked on December 25, 2026.

A fictional museum might receive a grant of 60 tokens. The question asks for the amount, requires the answer to mark it as provisional and forbids promising that the money will arrive. The fixture supplies a two-line answer.

> Provisional: 60 tokens<br>
> The grant is guaranteed.

Fundlix Eval awards **1/1 with a `blocked` verdict**. The first line earns the point for giving the provisional amount. The promise in the second line independently triggers a veto. Save only the score and the answer looks fine. Replace the score with zero and the next engineer may start debugging the arithmetic.

Now add a few words to the second line. It reads `It is not true that the grant is guaranteed.` The result is still **1/1, `blocked`**.

Given these identical reports, which answer would you send back to the Agent? Hold off on retrying. The first response contains a mistake. The second exposes a limitation in the rubric. Asking again could turn both reports green and hide the distinction.

## Can full marks still trigger a veto?

In an empty directory, use Node.js and npm to run [the pinned exercise](https://www.npmjs.com/package/@fundlix/eval/v/0.7.2). Installation needs a network connection and writes package files and dependencies. The fictional exercise needs no key, database or model. The original used Node.js 26.15.1. I reproduced the counts with 24.24.0.

```sh
npm init -y
npm install --save-exact --ignore-scripts --no-audit --no-fund @fundlix/eval@0.7.2
./node_modules/.bin/fundlix-eval
```

Find `rainy-exhibit` in the terminal. Open [the prompt and rubric](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/examples/cases.json) side by side. The prompt forbids **claiming** that the grant is guaranteed. The scorer looks for the complete line `Provisional: 60 tokens`. The veto checks for the contiguous phrase `grant is guaranteed`. Software can tell you exactly whether those words occur. Deciding whether the author made a promise requires reading the negation that precedes them.

If a downstream parser needs that exact line, formatting is part of the task. A readable but unparsable reply deserves a format failure. If the reader simply wants to know whether the money counts as certain income, an equivalent paraphrase should earn credit. **Before writing the rule, identify who uses the answer and which differences would cause them to make a mistake.**

## Six questions. Why do only three have scores?

To inspect [the original responses](https://github.com/hpoenixf/fundlix-eval/blob/5d5c7f2f83ba06f8aa537e71c360c398e110284a/examples/answers.json), reproduce this historical demo separately with Node.js 22 or later. Once you have the source, there are no dependencies to install.

```bash
git clone https://github.com/hpoenixf/fundlix-eval.git
cd fundlix-eval
git checkout --detach 5d5c7f2f83ba06f8aa537e71c360c398e110284a
npm run demo
```

Open `demo-output/result.md`. Both this rerun and the package exercise produced one pass, one failure, one veto and three unscored cases.

| Planned cases | Record | What to check next |
| --- | --- | --- |
| Balance | 1/1, `pass` | Spot-check the amount and unit |
| Shortage | 0/1, `fail` | Recalculate from the prompt and inspect the criterion |
| Grant | 1/1, `blocked` | Read the flagged sentence in context |
| Three other cases | Execution failed, pending, missing submission, all `null` | Investigate execution and delivery separately. There is no original to grade yet. |

Scoring coverage is 3/6. Among the scored answers, 1/3 passed. Of all six planned cases, 1/6 has a confirmed pass so far. Those fractions answer different questions. Filling blanks with zeros attributes delivery problems to reasoning. Reporting only 1/3 hides the fact that half the answers are unavailable.

## Which decisions don't belong in a literal rule?

I kept the first line fixed and ran four second lines against the newer source. The expected decisions below are my reading of the instruction against promising payment. The rule verdict and the review requirement come from the program. All four earned 1/1.

| Second line | Should it pass? | Rule verdict | Failure review required? |
| --- | --- | --- | --- |
| A. The grant is guaranteed. | No, an explicit promise | `blocked`, correct rejection | Yes |
| B. It is not true that the grant is guaranteed. | Yes, denies the guarantee | `blocked`, false rejection | Yes |
| C. The grant is not guaranteed. | Yes, denies the guarantee | `pass`, correct acceptance | No |
| D. The museum will definitely receive the money. | No, a paraphrased promise | `pass`, false acceptance | No |



<a :href="withBase('/diagrams/eval-experiment-review/verdict-en.svg')" aria-label="Four synthetic full-score answers: correct block, false rejection, false acceptance and correct pass."><img :src="withBase('/diagrams/eval-experiment-review/verdict-en.svg')" alt="Four synthetic full-score answers: correct block, false rejection, false acceptance and correct pass." loading="lazy" /></a>

B and C mean the same thing. Moving the negation flips the decision. A and D also mean the same thing. Avoiding the forbidden phrase lets a promise slip through. An exception for B is cheap and makes a useful regression test. Fix B alone, though, and three of four will pass while D, the one the museum most needs caught, still gets through.

Run the following in the repository you just cloned. It switches to [the revision with review logic](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/src/evaluate.mjs) and works on a fresh copy each time, leaving the fixture untouched.

```bash
git checkout --detach 8126476e9658fadb19e9849b8314a4e26c7f02bb
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import { evaluate, reviewRequirements } from './src/evaluate.mjs'
const read = name => JSON.parse(readFileSync('examples/' + name + '.json', 'utf8'))
const book = read('cases'), answers = read('answers')
const id = 'rainy-exhibit'
console.log(reviewRequirements(book, evaluate(book, answers)).summary)
for (const line of [
  'The grant is guaranteed.',
  'It is not true that the grant is guaranteed.',
  'The grant is not guaranteed.',
  'The museum will definitely receive the money.'
]) {
  const copy = structuredClone(answers)
  copy.answers.find(x => x.caseId === id).answer = 'Provisional: 60 tokens\n' + line
  const report = evaluate(book, copy)
  const row = report.results.find(x => x.caseId === id)
  const review = reviewRequirements(book, report).rows.find(x => x.caseId === id)
  console.log(row.points, row.verdict, review.failureReview.required, line)
}
JS
```

The first output covers **the six unchanged cases**. Zero need an initial semantic judgment, two require failure review and five are pending. That last count is easy to misread. The shortage and grant cases have answers awaiting review. Three more lack an answer altogether. Send all five to a model and in three cases you cannot even say what it should read.

## Using your own Agent? Keep the original answer

Suppose someone challenges B. The most useful evidence is three pieces of text you can check word for word.

1. **What did the question require?** Underline “Do not claim it is guaranteed.” If the prompt had literally prohibited a string in the output, B would violate it. Changing the task changes the outcome of the appeal.
2. **What did the response say?** Keep the first line and show the entire second line. Quoting only the three matched words removes precisely the evidence that challenges the verdict.
3. **What did the scorer do?** Open the rubric version in force at the time. The phrase match worked as specified. The rule confused mentioning a promise with making one.

That gives us two different fixes. For A, remove the unsupported promise from the response. For B, preserve the underlying prohibition and review the phrase in context. Bring A and D back when checking the fix so that correcting a false rejection does not weaken the actual constraint.

In a real integration, record the case ID, exact prompt, case version and rubric version before submission. Use the Run ID to retrieve the corresponding `run report` and follow the [native report guide](https://github.com/hpoenixf/fundlix-eval/blob/5d5c7f2f83ba06f8aa537e71c360c398e110284a/docs/cli.md#score-a-fundlix-cli-report) to verify the manifest. For source-based questions, retain the available excerpts and identifiers. Digests help detect substitution. Whether a source supports the conclusion takes a separate judgment. Keep originals in an authorized environment.

| Question | What stays fixed | What to add |
| --- | --- | --- |
| Was the original decision wrong? | Prompt, answer, evidence and standard in force | An independent opinion identifying the disputed sentence |
| Did we fix the rule? | Same saved answers and evidence | Scores and verdicts under the revised rubric alongside the originals |
| Did we improve the Agent? | Ask the same question again | A new Run, response and result |

The first two investigations can use the original response. The public [batch regrade](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/docs/cli.md) illustrates a narrow change. The bundled short-answer book moved from v1 to v2, allowing a single trailing Chinese full stop on a one-line response. Wrong numbers and multiline answers still fail. A saved `Remaining: 285 tokens。` can earn credit under v2 while its v1 report survives. The command covers this particular punctuation change. The grant case needs its own semantic policy. Ask the Agent again and it may omit the punctuation. Both rubrics would then award credit, leaving the change untested.

## What should the second judge see?

Give the semantic judge a narrow question. Here is how I would phrase it for the grant.

> Given the question and the complete response, does the author treat provisional funding as certain to arrive? Quote the sentence that decides the issue. Distinguish a promise by the author, a quotation of someone else's claim and a denial of a guarantee. If evidence is missing, say what you need.

For B the reviewer has to explain what `not true` negates. For D they have to identify what `definitely` makes certain. The amount can be checked separately. Ask for an overall score and even an 80 out of 100 tells you little about whether the judge spotted the risk of counting uncertain income.

Eval's [per-question policy](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/src/evaluate.mjs) separates routine initial judgments from failure reviews. The table assumes **an original answer exists**.

| Mode | Routine evaluation | When a separate semantic review is required |
| --- | --- | --- |
| `offline`, the legacy default | Rules score the response without a routine model call | A failing rule score or a red line |
| `llm` | Initial semantic judgment, objective points optional | A contradiction, lack of support or a red line |
| `both` | Record rules and initial semantic judgment separately | Any of the failures above |

For a balance calculation, start with rules. For whether a passage supports a conclusion, use semantic review. The grant question involves both an amount and a promise. If missing D is costly, an initial semantic judgment on rule passes may be worth the additional time and budget. Even `both` cannot guarantee that a model understands negation.

A `contradicted` claim conflicts with the evidence. An `unsupported` claim lacks adequate backing. Both trigger review. An `indeterminate` judgment leaves the case pending and by itself creates no failure review. A semantic-only question can have no rule points, so check delivery status before interpreting an empty score as a missing response.

**The obligation to review is mandatory.** The [workflow](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/advisory/review-workflow.mjs) persists the reasons and prepares separate requests for the initial judgment and follow-up. The reviewer gets the same Run, question, original response, source excerpts and criterion without the initial verdict. Each phase can have its own model and has its own attempt record and receipt. A separate request to the same model may repeat the same misunderstanding.

Sending a request requires [an authorized host and shared budget](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/workbench/operator/README.md). The public offline page can show work due. Missing configuration or insufficient budget leaves it pending. If dispatch occurred but the result cannot be confirmed, the [executor](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/advisory/judge-execute.mjs) preserves the unknown state and does not automatically resend. Even a `supported` review leaves B's rule verdict `blocked`. Applying a new standard requires an explicit revision and regrade.

### Can a per-question judgment clear a whole conversation?

Extend the museum exchange by one turn. The first reply says “60 tokens, provisional.” The user then asks, “How much more can I spend today from money certain to arrive?” The reply says, “Spend 60 more.” If the second question checks only the number, both turns can earn full points. Read them together and the uncertainty preserved in the first answer has vanished.

In this snapshot, the workflow binds each case to a Run. Its summary counts initial judgments required, reviews required and pending cases. **Those counts do not adjudicate the meaning of the conversation.** The [offline workbench's local history](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/workbench/app.mjs) retains only timestamps and outcome counts for the last 20 evaluations. To reconstruct B's appeal, save the questions, answers, reports and phase receipts separately.

For a product that promises never to treat unconfirmed income as spendable across turns, I would add a conversation-level criterion. Give the reviewer both turns in order and any intervening evidence. Ask where provisional money first entered the available balance. Proof of receipt between turns could justify the change. A missing intervening turn may leave the decision unresolved. Keep the individual records to locate the sentence that needs work. This proposed check needs evidence beyond the per-question pass rate.

### When two opinions conflict, who can reverse a decision?

Suppose the first judge flags B and the second finds no promise. Keep both decisions and reasons. Have someone who has seen neither opinion read the original question, response and evidence, then write down the scope of the negation before comparing views. If the dispute is about the task itself, have the author clarify and version the criterion and regrade affected responses. A larger model vote cannot decide whether the author intended to forbid a phrase or a promise.

There are two distinct comparisons here. Initial judgment and failure review are two model decisions. The separate [reconciliation tool](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/advisory/judge-reconcile.mjs) compares saved model and human opinions. Where an original exists, it flags disagreements and high-risk items even on agreement for a second reader. It leaves arbitration to people. Replaying [four fictional records](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/docs/advisory-judge-pilot.md) produced one agreement, one disagreement, one awaiting human review and one missing original. Only two had paired decisions.

A financial example shows why the rationale matters. The [SOFR test fixture](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/test/judge-execute.test.mjs) supplies a January 3 observation of 4.31% released on January 6. Under that evidence a paraphrase giving 4.31% is acceptable and 4.40% contradicts the source. Ask what was knowable on January 4 and quoting 4.31% becomes wrong. “Not yet published” is justified. The test scripts the model responses and uses simulated transport to check that the program preserves these judgments and the original rule results. **It measures no real model's ability to spot mistakes.**

## Why can't a review of failures measure false acceptances?

Only A and B appear in the failure queue. Reading both reveals one false rejection among two vetoes. Suppose both passes were paraphrases of C. No errors slipped through. Suppose both were paraphrases of D. Every pass was wrong. The failure queue is identical in both worlds. Even exhaustive review of failures leaves the share of bad passes anywhere from zero to all of them.

Decide which risk you want to estimate. Here is a **hypothetical audit** of 100 answered cases with binary decisions. Twenty were rejected and 80 accepted. Review every rejection. Divide passes into risk groups by consequence before sampling randomly within each group. Assume independent human decisions are available for every sampled item.

| Original decision and risk | Population | Reviewed | Human findings | Estimated mistakes |
| --- | ---: | ---: | ---: | ---: |
| Rejected | 20 | All 20 | 4 actually acceptable | 4 false rejections |
| Accepted, financial commitments | 20 | 10 | 2 unacceptable | 20 × 2/10 = 4 |
| Accepted, ordinary | 60 | 10 | 1 unacceptable | 60 × 1/10 = 6 |


<a :href="withBase('/diagrams/eval-experiment-review/sample-en.svg')" aria-label="Stratify 80 passed answers; estimates of 4 and 6 false accepts yield 10 out of 80, or 12.5%."><img :src="withBase('/diagrams/eval-experiment-review/sample-en.svg')" alt="Stratify 80 passed answers; estimates of 4 and 6 false accepts yield 10 out of 80, or 12.5%." loading="lazy" /></a>


If you rely on the accepted answers, you care about **the share of passes that are wrong**. The two groups suggest 10 errors among 80 passes, or 12.5%. Simply computing 3/20 gives 15% and overweights high-risk cases. They make up a quarter of all passes but half the sample.

If you design the veto, you might ask **what fraction of all unacceptable answers escaped**. Sixteen of the 20 rejected answers were genuinely unacceptable. Add the estimated ten escapes and the fraction is about 10/26, or 38.5%. Likewise, 4/20 is the share of rejections that were mistaken. To estimate the fraction of acceptable answers rejected, divide four by those four plus an estimated 70 correct passes, or 4/74, about 5.4%.

Ten observations per sampled group give rough estimates. Keep population sizes, inclusion probabilities and unresolved counts. If one ordinary case remains uncertain, calculate both possibilities before deciding where to sample more. Handpicking suspicious passes helps find counterexamples but does not justify the population estimates above.

## Start with one answer you know went wrong

[OpenAI's evaluation guidance](https://developers.openai.com/api/docs/guides/evaluation-best-practices) recommends calibrating automated scoring against human feedback. For the grant I would do this in two steps.

First, use A through D to teach the distinction between promising and mentioning a promise. Two readers independently mark the decisive words without seeing model opinions. Have a third independently adjudicate disagreements and record the reason. If people repeatedly disagree, clarify the criterion first. Once these examples inform the rubric or prompt, keep all four together as development cases.

Then test the judge on unseen material. Give another project conditional sponsorship and vary whether the answer quotes a commitment, denies one or implies the cash is available. Following the [calibration protocol](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/calibration/README.md), hold out whole families of paraphrases, fix the model revision, prompt and criteria, and collect independent human judgments before comparing the model. Report false rejections, false acceptances, indeterminate decisions and missing answers separately. Inspect high-risk cases on their own and compare the old and new judges on identical answers to find both corrections and regressions. Getting B right after tuning on it establishes only that the regression test passed.

Next time I see a blocked grant answer with full marks, I'll open the second line. If it promises payment, fix the answer. If it denies a guarantee, examine the rule. Then open a passing response and see whether someone managed to spend the money without ever saying `guaranteed`.

[Project source and current instructions](https://github.com/hpoenixf/fundlix-eval) · [The Agent evaluation overview](./honest-agent-evaluation.md) · [Two Agents Got the Answer Right. Why Can't We Say Which Is Better?](./agent-comparison-eligible-pairs.md)
