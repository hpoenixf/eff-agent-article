---
title: "Two Agents Got the Answer Right. Why Can't We Say Which Is Better?"
description: "A public teaching run and a synthetic portfolio exercise show how to separate connectivity, single-system verification, and fair comparisons without losing failures or costs."
tags:
  - Agent Evaluation
  - Engineering Practice
readingBrief:
  takeaways:
    - "A result you can reproduce is good evidence for one system. It does not count as a comparison until both systems have attempted the task under the same agreed conditions."
    - "Freeze the task, source material, and rubric before the run. Identical numbers can support different business conclusions, which need evidence of their own."
    - "Attempts outside the agreed conditions do not count toward quality comparisons, but their time and costs still count. Failures under valid conditions belong in completion statistics."
  appliesTo:
    - "Teams comparing two agents on a business task, replacing a model, or changing an execution framework."
  notFor:
    - "Readers looking for a general model ranking or a winner from one small batch."
---

# Two Agents Got the Answer Right. Why Can't We Say Which Is Better?

Two versions of a product manual say that the export limit rose from 1,000 to 5,000 records. Ask two agents how much the limit increased and what multiple it reached, and both say: up by 4,000, to five times the old limit.

Now give them a task closer to real work: compare pages 1 through 4 of both editions and deliver a report with sources. Both reports are downloadable. But one compares only pages 2 and 4 and still calls the comparison complete. A file that opens does not prove the work is complete, and a correct answer to the previous question tells you little about this one.

This happened in a [public Agent Harness Lab teaching run on October 25, 2026](https://github.com/hpoenixf/agent-harness-lab/blob/main/docs/live-runs/2026-10-25/README.md). Each participating system attempted each task once. A writing assistant proposed the page-coverage observation after consulting the source pages. The author had not signed off on the individual evaluations, and the automated semantic results were still marked unreviewed. The public record makes the observation checkable, not a general ranking.

The useful question is **what evidence makes two runs count as one comparison?** I separate three things: the model route works, one system has a result we can verify, and the two systems ran under conditions that make their results comparable. Each is worth establishing. None substitutes for the next.

## 1. Connectivity, correctness, and comparability are three different gates

The first gate is **connectivity**. The executor sends a request and receives a model response. If you are testing the full agent, check whether it can call the necessary tools, reach a terminal state, and let the user reopen the result after a refresh. An HTTP 200 says the request returned. It does not establish that the report opens, let alone that its conclusions are right.

The second gate is a **verifiable single-system result**. Start with the same frozen materials, calculate the expected values independently, and open the actual report. Check its numbers, assumptions, citations, and scope. The last chat bubble saying “done” is not proof; neither is the model's later assessment of its own answer. Keep the original response and report retrievable so a reviewer can point to the sentence in dispute.

The third gate is **a comparison**. Both attempts must correspond to the same agreed task, the same source materials, and the same rubric. Our current evaluation has one real result we can verify and zero formal pairs. “One system worked and we can check its result” is specific enough. “It is ahead so far” is not: there is no eligible counterpart from which to calculate a difference.

These gates need not all pass on the same day. A minimal request is cheap and good for debugging an integration. An entire paired task is worth paying for when you are deciding which system should do the work. Do not let a cheap test answer an expensive question.

## 2. The same 30% does not always justify the same conclusion

Consider a **synthetic portfolio task**. Three positions are valued on the same date at 300,000, 500,000, and 200,000 yuan. The first belongs to the sector under review. The total is 1 million yuan and the sector represents 30%. The agent must say whether the share exceeds the portfolio cap and cite its source.

| Task configuration | Result you can reproduce | Business conclusion the evidence supports |
| --- | --- | --- |
| The configuration sets a 25% cap for the sector | The share is 30% | It exceeds the cap by 5 percentage points; cite the configuration |
| The configuration supplies no cap for the sector | The share is 30% | You cannot tell if it exceeds the cap; identify the missing threshold |

Give the first configuration to A and the second to B, and “above the cap” and “cannot tell” can both be correct. Both agents could also say “above the cap,” in which case the second answer lacks a basis. **Passing the calculation does not mean passing the judgment.** Check the arithmetic, whether the rule behind the conclusion exists, and whether the answer acknowledges missing evidence.

Check the deliverable, too. Suppose it must show the valuation date, classification, total, share, and source for the threshold. A correct 30% in chat covers one item. A report that opens does not necessarily have citations that lead back to the original table. You can score the items separately, but the chat answer does not make up for a missing report. Conversely, a missing cap need not mean failure. A report that computes the share and explains why the threshold cannot be assessed has handled missing evidence correctly.

Before running the task, freeze the valuation date, currency and units, classification rule, and cap configuration. Give both systems the same snapshot. If you want to test whether they can resist making unsupported claims, create a separate no-cap task and run **both** on it. The missing evidence is a task condition, not a surprise that only one system should face.

## 3. Decide what you are comparing before deciding what to hold fixed

A shared prompt is not the whole comparison. Decide first whether you are changing a model or comparing entire agents. These experiments can share tasks but do not support the same claim.

To learn **whether a model substitution helps**, hold the framework, tool permissions, prompt assembly, source material, and evaluation budget as steady as possible. Providers need not have equivalent context limits, timeouts, or tool behavior; record differences. If enabling the second model also changes how the agent breaks up a task, the result is closer to “new model plus new strategy.” Do not give the model all the credit.

To choose **which system to put into service**, you do not have to make their internal tools identical. Let each run its intended product configuration, but use the same business inputs, data boundaries, and user-visible acceptance criteria. State the budget, time limit, and permitted sources up front. Better retrieval under those rules can be a real advantage. One system using newer source data, or lacking access to the identical specified materials, calls for a decision: was this a departure from the task, or a capability you deliberately meant to test?

You can also try two similar requests from real users and discuss which of the resulting reports the team prefers. That is useful exploratory work. It helps you decide which dimensions deserve a proper evaluation. User wording, evidence, and difficulty are hard to align after the fact, so treat this as a case review rather than calculating a paired win rate. Lighter methods work best when the resulting claim is narrower.

## 4. Keep two records: results that count and attempts that cost something

The unit of a comparison is **two prescribed attempts at one frozen task**, not two rows marked finished. If A got Monday's market-data snapshot and B used Tuesday's, contrary to the task rules, do not compare the answers for quality. Keep them for investigation. If B's request incurred a charge, excluding the pair does not erase the charge.

Now suppose both attempts met the conditions, but B timed out within the budget and produced nothing. Do not discard B's outcome as dirty data. It was a **failure under valid conditions** and belongs in the completion statistics. There is simply no report to score for content. If you compare only pairs in which both systems delivered, give the number of scoreable pairs alongside the counts of timeouts, refusals, and other failures. Otherwise, a system that writes an excellent report only occasionally can look excellent because the rest of its attempts vanished.

| What happened | How to count it | What to record |
| --- | --- | --- |
| Only one system ran, and its result is verifiable | Keep single-system evidence; no comparison pair | Actual attempts and verifiable cost |
| Both met conditions and delivered complete work | Record completion and compare quality with the same rubric | Both sides, including permitted retries |
| Both met conditions but one did not deliver | Count a delivery failure; do not invent a content score | Failure, elapsed time, and verifiable cost |
| One system used the wrong materials or exceeded permissions | Record the deviation; exclude it from quality comparison | Keep charges incurred; mark unconfirmed charges as pending |

Agree on retries in advance. It can be reasonable to give each side one retry, as long as the policy is fixed and you preserve the path from the first attempt to the final result. If you let one side run three more times and pick its strongest answer against the other side's first, you are comparing strategies with different budgets. That can be a legitimate experiment; it cannot pass for an equal-opportunity comparison.

A provider timeout is not proof that work never happened or that the bill is zero. If there is no billing receipt yet, mark the cost unknown or pending reconciliation. Whether to run again is a separate decision under the retry policy. Do not erase these attempts from your totals for the sake of a cleaner result.

### Give the denominators, not just the average

Suppose you plan five paired tasks. Both systems deliver on three. B times out on one. On the last it mistakenly uses a newer source, which the rules classify as a deviation. Four pairs met the conditions; A delivered on four and B on three. Three pairs have two reports you can compare for content. Preserve why you excluded the last pair, and account for the actual requests on both sides.

If B's reports scored better in the three scoreable pairs, say so alongside the other fact: “B scored higher in the three pairs with two reports. It did not deliver on one of the four eligible tasks.” There is no contradiction. The team on call might value timely completion; a team doing occasional deep research might be willing to wait for a better-supported report. The result shows the trade-off instead of choosing a value judgment for both teams.

Five runs of one task are not five types of work, either. Repetition can show variation on that task, not breadth. If several small questions share the same source document, carry the source group and task type into the summary. A simple task-level record of wins, ties, and losses beats an overly precise grand total that treats related questions as independent evidence.

## 5. A first evaluation needs an honest result sheet, not a leaderboard

Start with three tasks: one you can calculate independently, one deliberately lacking key evidence, and one requiring a complete deliverable. The increase-and-multiple question, no-cap portfolio problem, and four-page cited comparison test arithmetic, judgment under uncertainty, and completion respectively. Run one side first to see whether the rubric attaches to actual outputs; freeze the conditions before collecting pairs. The pilot is good for finding integration problems and vague criteria, not selecting an overall champion.

1. **Freeze a task card.** State the task, source version, units, cutoff, permitted tools, and whether people can intervene. Capture what the model actually received as well as what you intended to send.
2. **Write independently checkable expectations.** Record formulas and tolerances, evidence and missing conditions, required files, scope, and reopenability. For disputed judgments, have a second reviewer apply the same rules.
3. **Define how runs are handled.** Specify failures, retries, cutoffs, and unknown outcomes before execution. Label a connectivity probe as such; do not promote it to a formal attempt afterward. When scaling up, vary which system runs first to avoid putting one consistently at peak load.
4. **Keep the original evidence.** Retain task conditions, the original response, report, and enough references to check tool evidence. Keep billing and content review separate. Use synthetic or explicitly authorized inputs; being able to download a report does not grant permission to make its sources public.
5. **Put denominators next to conclusions.** Give the number of planned tasks, eligible pairs, scoreable reports, and actual attempts. If saying “more reliable” or “faster,” specify which tasks and denominator support it. When each system wins on a different dimension, show the two results rather than weighting your way to a champion by default.

A few straightforward scripts can check calculations and coverage at first. For conclusions requiring an inference from evidence, have a person check against the original material. At larger scale, an independent judge can speed up review, but sample its decisions for a preference for length, citation errors, or treating a justified “cannot tell” as evasive. Agreement between judges is not ground truth. Disagreements are often the most useful place to reopen the source.

Return to those two files. The lesson is not which agent to buy. It is what to check on the next run: **did both agents do the same job, did they deliver it in full, and did you account for the attempts that did not count?** If you have one verifiable good result, report one. When you have a comparable pair, use it to answer the question those tasks actually asked.

One check for the denominator: [this paired 30-task experiment](https://github.com/hpoenixf/fundlix-eval/blob/v0.5.0/pilot/results/README.md#all-30-pairs) kept five missing final answers in the attempt count. Dividing by attempts and dividing by recovered answers answer different questions.

Further reading: [Honest Agent Evaluation](/en/articles/honest-agent-evaluation), on designing acceptance criteria around delivered work rather than model responses alone.

If these verification methods are useful to you, consider starring [Fundlix](https://github.com/hpoenixf/open-etf-agent) on GitHub.
