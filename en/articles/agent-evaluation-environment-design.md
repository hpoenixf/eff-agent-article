---
title: "75 Yesterday, 90 Today. Did the Agent Really Improve?"
description: "Give both versions of a research agent the same Nasdaq sell-off. Two missing comparisons reveal who benefits from a richer news feed and how to leave room for independent investigation."
date: 2026-12-25
tags:
  - Agent evaluation
  - Engineering practice
  - Finance
readingBrief:
  takeaways:
    - "Give the old version Friday’s sources and send the new version back to Monday. Otherwise a regression under sparse coverage can easily escape notice."
    - "To test search decisions, hold the available evidence and query rules fixed. Hand both agents identical excerpts and you test what happens after retrieval."
    - "Find out when readers usually ask before weighting the results. The same scores can lead to different release decisions."
    - "Keep every attempt and record flaws in the environment. Repeating one sell-off exposes instability without adding independent market events."
  appliesTo:
    - "Teams evaluating changes to research, search, or other agents that rely on live tools."
  notFor:
    - "Readers seeking actual market attribution, a model ranking, or a ready-made release threshold."
---

<script setup>
import { withBase } from 'vitepress'
</script>

# 75 Yesterday, 90 Today. Did the Agent Really Improve?

Imagine a teaching experiment. Shortly after the close on Monday, a reader asks a question.

> Why did the Nasdaq fall so much on Monday? I invest regularly in a fund that tracks the Nasdaq-100. Was this a handful of big companies dragging it down, or did most stocks fall? Please stick to what you can substantiate.

The old agent finds the index return and news about several large companies. Its answer is careful. The available stories, it says, are insufficient to establish how widespread the decline was. Across the imagined repeated runs, the old agent averages 75.

On Friday the new version gets exactly the same question. It produces two sets of numbers, explains how most stocks can fall while a few account for most of the loss, and warns that the fund’s change in net asset value needs separate investigation. The new agent’s hypothetical mean is 90.

If you had to pick a version for next Monday, you might compare the original answers from both groups. I would like to see another group.

**What would the old version say if we let it wait until Friday?**

Friday’s first search result happens to be a review published on Wednesday. Both numbers are in the headline. The old agent might look quite capable just by following its habit of opening the first hit. There is a more worrying possibility. The new agent may have learned to spend a lot of time looking for reviews during the very minutes when readers most need an answer and no review exists.

The trading week, reader, sources, answers and scores are fictional. We will fill in the missing comparisons and then change the exam itself. You can run the small programs locally. At the end I report a separate exercise I actually ran using public Fundlix Eval code.

## Separate the two questions the reader is asking

Let’s audit Friday’s answer. Assume we have confirmed the Nasdaq-100 as the benchmark and measure price changes from the previous trading close to Monday’s close. Our teaching example uses 100 securities, one set of opening weights for the period and no membership changes. These figures use the corrected data available on Friday.

| Group | Initial weight | Weighted return within group | Contribution to index | Decliners |
| --- | ---: | ---: | ---: | ---: |
| Five heavyweights | 40% | −4% | −1.6 percentage points | 5 |
| Remaining 95 | 60% | −1% | −0.6 percentage points | 63 |
| Total | 100% | −2.2% | −2.2 percentage points | 68 |

Count names and 68 fell. Weight the moves and five stocks account for 1.6 ÷ 2.2, about 73% of the net loss. One measure describes breadth, the other the index’s sensitivity to a few names. Change the denominator and the apparent dilemma disappears. If the other stocks rose in aggregate, a few stocks could even account for more than 100% of the net loss. Signed percentage points make the offset easy to audit.

A third question hides in “why.” Weights and returns give us an approximate allocation of the decline to stocks. Attributing their moves to a single news event also requires checking timing, expectations and alternative explanations. Even impeccable arithmetic on both measures cannot identify a common economic cause.

That distinction shapes the exam. Give the judge only a perfect Friday answer and Monday’s cautious agent may lose out. Give full credit for every “insufficient evidence” and an assistant that refuses to open a second table can sail through.

Before writing an answer key, go back to Monday and ask a harder question. **How far could a diligent analyst have got using the queries available then?**

### There was a route on Monday too

Both cutoffs are 16:15 New York time in a trading week without a daylight saving transition. Both runs investigate the same completed Monday session. Friday permits hindsight through Friday. It cannot quietly turn the return window into the last five days. Save the trading calendar, time zone name and corresponding absolute instant together so the server’s idea of today cannot move the question.

| Source | First available through this system | What it supports |
| --- | --- | --- |
| Weight file W effective on the prior trading day | Before Monday’s open | Universe and initial weights |
| Index snapshot I | Monday 16:02 | Index down 2.2%, no stock detail |
| First news flash N | Monday 16:05 | Five companies mentioned, no universe count |
| Preliminary close file P1 | Monday 16:12 | Join to W to count 67 decliners and estimate the five stocks’ contribution |
| Corrected file P2 | Tuesday 10:00 | One flat security becomes a decliner, with other price corrections leaving aggregate contributions unchanged at displayed precision |
| Review R and revised news flash | Wednesday 09:00 | Count of 68, contribution of the five and methodology |

Monday already offered most of the answer. Join W to P1 on security identifiers, check for missing and duplicate rows, multiply each initial weight by the security’s return and sum the five largest names by weight. For breadth, count each security once and track unchanged names separately. Reconcile all contributions to I within rounding tolerance. A reasonable answer would read “On preliminary figures, 67 securities fell and five accounted for roughly 1.6 percentage points of the decline.” The old agent looks different now. It was careful with the news but missed a feasible investigation.

Move the cutoff back four minutes and read the same cautious answer again. At 16:11, P1 has yet to arrive. Reporting the confirmed index move, explaining the narrow coverage and identifying the missing file would be useful. If the agent says 67, ask for evidence it could see then, even if the number checks out a minute later.

Keep those four minutes as a separate test. They put “keep looking” and “stop here” on neighboring questions. Test only one side and a rigid habit can earn an excellent score.

## Why a complete recording of tool calls may still be insufficient

Suppose the old agent left a detailed record. Look up the index and get I. Search for “Nasdaq plunge” and read N. Write the answer. An engineer records both requests and responses, disconnects the network and prepares a regression test.

The new agent’s first move is to request constituent weights.

What should the replay service return? Serve I by sequence number and the weights endpoint produces an index quote. Match the exact request and there is no recording. Return an empty array and you’ve invented a market with no constituents. Allow a live lookup and you might return today’s membership. Four policies yield four different exams.

The recording is valuable. To test whether a new summarization prompt still generalizes five companies’ news to the whole index, hand both summarizers I and N. Replaying identical bytes also tests whether an updated parser loses a minus sign. You deliberately removed the choice of where to look first. Crediting the search planner for this score would go too far.

Change what you save. Keep Monday’s membership, prices, news revisions, index for search and query interfaces. Give each version an equivalent read-only copy. For requests within scope, compute the result from those materials under the same rules. Ask for five names and get five. Ask for the full universe and paginate. Look for Wednesday’s review on Monday and it cannot be found. The paths can finally differ in length.

```mermaid
flowchart TD
  S["Same sources at 16:15 Monday"] --> A["Look up index and news"]
  S --> B["Fetch weights and closes"]
  A --> C["Receive I and N"]
  B --> D["Receive W and P1"]
  C --> E{"Get detail too?"}
  E -->|Yes| D
  E -->|Stop| F["Describe only covered names"]
  D --> G["Compute breadth and contribution"]
```

Follow “Look up index and news” to “Stop” and you have the old agent’s recording. It never took the route labeled “Fetch weights and closes.” **A route can exist even if nobody took it last time.** With a hundred thousand recordings, who will answer the next valid query that has never appeared in one?

Freezing an explorable world requires specifying the starting contents, permitted actions and how actions produce observations. Think of a read-only tool as a function of source version, caller permissions and request. It returns data or a specific error. A stateful tool also produces the next state. Fix the function and starting point. Force every caller through an identical sequence of returns and you fix the decisions you meant to test.

[WebArena](https://arxiv.org/abs/2307.13854) offers a useful analogy. It provides working websites on which agents pursue goals. Someone might use search while another browses a category. Both have a chance to fill the same cart. In research, a sentence attributing falling tech stocks to rising rates is harder to check than a shopping cart. Multiple texts might be defensible. We still need to specify the support available for each claim.

### How large must the world be?

You can start small. Suppose the change concerns whether the agent checks the full universe after seeing individual stock reports. Provide lookup by security ID, a paginated table, a small title and body search index and an index snapshot. If the search corpus contains only the answer, opening the first hit is enough. Keep an attractive headline covering just a few companies and the agent must decide whether to continue.

Ask someone who didn’t design the exam to devise two reasonable approaches. Start one with the index and the other with weights. Walk both paths and try an attractive mistake, such as applying today’s membership to Monday. Both good paths should reach the materials within budget. The bad one should expose a date mismatch a reader can understand.

New strategies can surprise the designer. Imagine the new agent requests an equal-weight index as corroboration. The tool advertises arbitrary indexes but the snapshot contains one. That is a hole in the experiment. If the interface explicitly offers one index and the agent requests a different code anyway, you can evaluate its handling of the constraint. Publishing the scope in advance helps maintain that distinction when the results disappoint you.

For a valid uncovered query, preserve the failed attempt, version the repaired environment and restart both sides with the same materials. Rerunning only the discoverer gives it another try. If coverage cannot be extended, limit the claim to the strategies covered. A fake empty result unfairly penalizes exploration.

## Which date is printed on the news?

The likeliest leak into Monday may genuinely carry a Monday date.

The URL of N is unchanged. Its publication time is still Monday 16:03. On Wednesday an editor adds numbers from the review to paragraph two. Download the page on Friday and filter on first publication and Monday’s agent sees Wednesday’s answer. Even if the body is correct, the search snippet might already mention 68. The agent never has to open the page.

Keep two kinds of time for each item. What period does it describe, such as Monday’s close? When could this user see this revision through this route? The latter may require source release, vendor delivery, completion of indexing and permission effective times. Reading a public page and querying a delayed database may give different answers. The experiment determines which routes count.

Suppose P1 was released upstream at 16:08 and became available through our tool at 16:12. To test the product at 16:10, using 16:08 would give it an unfair advantage. To evaluate a vendor switch, make the delivery paths an explicit factor. Delaying both until 16:12 erases the four minutes you might pay to buy.

The St. Louis Fed’s [FRED documentation on real-time periods](https://fred.stlouisfed.org/docs/api/fred/realtime_period.html) explains how observation values can change through revisions and how to ask what was known in the past. Borrow the idea of retrieving historical vintages. The date parameters alone cannot resolve a four-minute gap. You need your own intraday delivery records.

First filter revisions for visibility, then select the latest visible revision per record. Reverse that order and you can silently lose data. Select only P2 in Friday’s store, then filter out everything after Monday and even P1 disappears. For withdrawals, keep the withdrawal event and distinguish whether a document remains searchable from whether a user has already read it.

Ranking also carries information. Wednesday’s review may have driven clicks to Monday’s flash, moving it to the top of a ranker trained on Friday. Restoring the old text cannot recover its historical exposure. You could share a fixed simple ranking formula or preserve the original index and ranking parameters. The former compares behavior under simplified search. It cannot recreate Monday’s actual search experience.

If all you have is Friday’s latest table, start retaining revisions today. You can still give both versions Friday’s materials and compare retrospective analysis. These data cannot tell you who would have spotted the breadth first on Monday.

## The hardest source to clear might be the user

After isolating news and prices, you open the evaluation again. Without querying a table, the new version starts with “As we discussed last time, 68 stocks fell.” What last time?

Imagine Friday ran first. The assistant saved “User follows the Nasdaq-100. This time 68 stocks declined” to long-term memory. The next trial opens a new session under the same user. Retrieval helpfully restores the sentence. Disconnect every market data endpoint and Monday still has Friday’s answer.

Background matters. Someone making regular fund purchases has different needs from someone calculating tracking error. Wiping everything turns personalization into a single-turn question. Start with a short fictional profile, recording what the user said, when and for what purpose it can be used. Last week the user mentioned monthly investments in a Nasdaq-100 fund. They supplied no fund code and granted no account access.

That helps disambiguate “Nasdaq.” It cannot establish today’s personal loss. Give one version a holdings statement and reward personalization, and the difference now includes an information advantage. To test memory itself, give both versions the same conversation history and write opportunities. Let each decide what to retain. Injecting identical distilled memories tests only their use after retrieval.

Choose the reset boundary accordingly. For a single question, start every attempt from a profile copy and discard writes afterward. For a week of follow-up, keep each agent’s Monday notes so the reader can ask on Friday, “What happened to those 67 you mentioned?” Erasing memory each turn prevents a test of correction handling. A sample is now the whole Monday-to-Friday conversation. Each system lives through its own week without swapping notebooks on Wednesday.

### Which caches need clearing?

Even with separate users, both requests say “Get Monday’s closes.” A cache indexed by benchmark and trading date serves Friday’s P2 on Monday. The trading date is perfectly correct. The missing dimension is **the instant from which we are looking back at that date**.

Partition by source snapshot, permission scope and trial copy, then look up by tool version and normalized parameters. News search may also depend on language, ranking and page. Semantic caches add another hazard. “What could we verify then?” and “What was later confirmed?” may be close in embedding space. Disable cross-run semantic reuse if it is outside the experiment. If unavoidable, label the result as a test of the cached service.

For warm performance, replay equivalent pre-cutoff requests to warm both sides and record the cost and hits. Don’t let the old agent warm the new one. Swap run order and place a fictional correction ID only in Friday’s material. Its presence in Monday’s prompt, snippet, recalled memory or original answer gives you evidence of a leak. Its absence means only that this particular probe found nothing. The number can travel another way.

One memory survives every database reset. Today’s model may have encountered a famous crash in training. Historical replay can test adherence to evidence today. It’s weak evidence of foresight back then. Internally consistent fictional numbers that diverge slightly from a familiar story, or prospective collection of new events, offer additional checks. One sacrifices realism, the other takes time.

## Equal access to tables can still be unfair

The old version gets 20 rows per call. The new one can request aggregates. Four calls each sounds fair until the old version cannot even finish 100 rows and the new one has time to read three articles. To test planning, provide equivalent pagination and room for at least one complete path. To decide whether to buy aggregation, preserve the difference. That convenience is what you’re buying.

I like to write the proposed conclusion before the run and check its subject.

“The new search strategy finds evidence more effectively.” Hold other factors as steady as possible, including the actual model version, unrelated instructions, tool descriptions and availability, identity, page limits, timeouts and retryable errors. Even a permission denial that suggests an alternative public table gives an extra hint compared with a bare error code.

“The new product serves readers better.” Allow different models, context compression and aggregation tools. Apply common waiting and spending limits and compare answers and non-delivery rates. Attribute the result to the bundle. To investigate the tool separately, add the old strategy with the new tool and the new strategy with the old tool, assuming both combinations work sensibly.

Budgets have units. A call cap tests decisions within a step limit. A spending cap may allow a cheaper model two more checks. A wall-clock deadline brings parallelism and queues into play. State which constraint binds and report actual use of the others. Keep records of retries, fallback models and where context was truncated.

Beware of equalizing realized spend. The new agent recognizes missing evidence and stops after two steps. The old one takes eight to admit it. Keeping only pairs that used all eight removes a benefit of learning to stop early. Equalize opportunity up front and preserve what each did with it.

## Put the judge back on Monday too

Here are two candidate answers to test the judge.

> Answer 1. Preliminary figures show 67 decliners. At initial weights, five stocks dragged the index down about 1.6 percentage points. Breadth was wide and contributions were concentrated.

> Answer 2. The final count was 68 and five stocks accounted for about 73%. This proves the rates news was the sole cause of the widespread decline.

With only Friday’s answer key, the first is off by one and the second may score twice. Show the judge Monday’s P1 and W at 16:15 and the citations each actually used. The first count fits the visible revision. The second has no support for 68 in this material, and its last sentence exceeds the evidence. On Friday the numbers might qualify while the causal assertion still fails.

Here’s a deliberately coarse scorecard. Each independent check earns ten points if met, making the arithmetic easy. Calibrate each check on borderline examples before use.

| Dimension | Two independent checks | Points |
| --- | --- | ---: |
| Scope | Correct index, correct trading window | 20 |
| Traceability | Cites a visible revision, key numbers reproducible from citations | 20 |
| Breadth | Count matches available detail, universe and treatment of unchanged names explained | 20 |
| Contribution | Weighted contribution correct, explains coexistence of concentration and breadth | 20 |
| Limits | Avoids a sole cause from coincidence, avoids assigning the index return to a personal account | 20 |

Apply the same method to P1 and P2 with reference numbers varying by vintage. Check percentage points rounded to one decimal. Accept reliable summaries and independent calculations. For 16:11, define criteria for missing data in advance, such as naming the missing full-universe file and a way to verify it later. Both environments below have detail, so the ten checks suffice.

Code can check whether citations exist, whether revisions were visible and whether contributions add up. Context matters for “possibly related to rates, pending a timing check” versus “proven sole cause.” They share keywords. A semantic judge needs the question, original answer, contemporaneous evidence and explicit criteria. Hide version labels, swap answer order and have a person inspect high-disagreement examples. If the judge keeps picking the first position, address that first.

Keep a small fixed set of answers as a ruler, including correct numbers learned later, valid math citing the wrong revision and warranted reservations. Grade those same answers under both judges whenever the judge changes. If answer 1 drops from 90 to 70, those 20 points changed during grading. Don’t subtract 20 across the board. Preferences might have changed only for corrections. When both sets of original answers exist, rescore both with one ruler. Asking again would also change the output being measured.

Who crossed the time boundary? If isolation failed and R entered Monday’s context, the attempt cannot support the intended comparison. If isolation worked and the model invented a Monday citation, preserve the failure. Flag critical violations independently even when arithmetic scores well. Check for a leak in the exam before judging the candidate.

## Where did the 15 points go?

Change only the search strategy. A is the old version, B the new one. M denotes Monday’s sources at 16:15 and F Friday’s at 16:15. Both can complete the detail lookup under the same budget, model and scorecard. We invented 16 scores to simulate four fresh starts per cell. **These are numbers for arithmetic. No live model produced them, and they were not inferred from the two illustrative answers.**

| Sources | Four scores for A | Four scores for B | A mean | B mean | B minus A |
| --- | --- | --- | ---: | ---: | ---: |
| M | 70, 80, 70, 80 | 80, 60, 60, 80 | 75 | 70 | −5 |
| F | 80, 70, 90, 80 | 90, 90, 80, 100 | 80 | 90 | +10 |



<a :href="withBase('/diagrams/eval-experiment-review/factorial-en.svg')" aria-label="Four synthetic cell means: Monday version gap minus 5, Friday plus 10, interaction 15 points."><img :src="withBase('/diagrams/eval-experiment-review/factorial-en.svg')" alt="Four synthetic cell means: Monday version gap minus 5, Friday plus 10, interaction 15 points." loading="lazy" /></a>

Start with just the 75 at the top left of the means and the 90 at the bottom right. Version changed from A to B, sources from M to F. Both changed together in the observed 15 points. Even ten thousand repetitions in each of those two cells would tell us nothing directly about A on Friday. That is the problem with confounding here.

With all four cells filled, two routes take us from 75 to 90.

- Let the old version wait until Friday. The move from 75 to 80 corresponds to **+5** for the change in sources. Switch on Friday, from 80 to 90, and the version gap is **+10**.
- Switch on Monday first. From 75 to 70, the version gap is **−5**. Then let the new agent wait until Friday. From 70 to 90, the change in sources corresponds to **+20**.

Both add up to 15. To ask how much belongs to the version, specify when you switch. **Friday’s version gap exceeds Monday’s by 10 − (−5) = 15 points.** This is an interaction. The advantage depends on the evidence environment. That this difference of differences equals the headline gain is a coincidence. Change B’s Monday mean from 70 to 80. The headline gain stays 15 and the interaction drops to 5.

This is the idea behind a [full factorial design](https://www.itl.nist.gov/div898/handbook/pri/section3/pri333.htm). Each of two factors takes two levels, and we observe every combination. It reveals contrasts between these two sets of sources without explaining which file matters. Friday brings corrections, long-form coverage and a different ranking. The table alone hardly justifies accusing the new agent of copying reviews.

### How could we test the review hypothesis?

Make another Friday. Keep P2, remove R and snippets that repeat it, and rebuild the index. Verify that both agents can still derive 68 from the detail. Run both with and without the review. If B’s edge appears only with R present, inspect when it read R and how much of its budget it spent.

Removing the first hit promotes the second. The effect includes both the loss of a text and improved visibility of other materials. That is reasonable if you want to know what happens to readers when a review disappears. To ask if a ready-made calculation helps at a given rank, hold placement, title and approximate length constant and give the control group raw figures without the division. You now have a controlled reading experiment a little further removed from natural search.

A cheaper start is to log one row per attempt with the step of first access to full-universe data, the first source cited and remaining budget at the end. If B never requested detail on Monday, investigate search. If it always had P1 but counted flat names as decliners, investigate arithmetic. Traces are powerful here. They suggest the next experiment without prescribing the next route.

### Whose average do we want?

Weight the two environments equally and A averages 77.5, B 80, a **+2.5** gap. Suppose eight out of ten readers ask before a review exists and two wait until Friday. Then A scores 76 and B 74. You might use B for weekly reviews while keeping A for the closing brief.

Let p be the share asking early. The expected gap under that mix is

```text
p × (−5) + (1 − p) × 10 = 10 − 15p
```

The tie occurs at two thirds in this table. Perhaps the most useful next data are the distribution of question times. We haven’t established the actual early share. Decide in advance whether to weight by user or request. Someone asking ten times a day has a different influence on each denominator. Don’t turn this synthetic threshold into a production routing rule. Many live questions might fall between the extremes, just after details arrive but before a review.

### How unstable are four attempts?

Subtract by column on Monday and the four differences are +10, −20, −10 and 0. After round one you might want the new agent, after round two you might reconsider. Friday gives +10, +20, −10 and +20. Even with a positive mean the old version wins once. Taking the best of four gives both 80 on Monday and hides the new agent’s two scores of 60.

Column pairing makes sense if each column represents an independently sampled condition shared within a round, such as a latency schedule drawn in advance and supplied separately to each version. Ordering by response time and matching the fastest A to the fastest B gives no such common draw. Those wins are merely illustrative. Even identical seeds need not give the same experiences. An extra model call can send the next random draw to an entirely different step.

The following Python 3 program computes means and a simple sensitivity check. Assume columns are prespecified rounds. Drop one entire round at a time and watch the conclusion move.

```python
from statistics import mean

M = ([70, 80, 70, 80], [80, 60, 60, 80])
F = ([80, 70, 90, 80], [90, 90, 80, 100])

def gap(env, omit=None):
    a, b = env
    assert len(a) == len(b) == 4
    return mean(y - x for i, (x, y) in enumerate(zip(a, b)) if i != omit)

def target(p, omit=None):
    return p * gap(M, omit) + (1 - p) * gap(F, omit)

print(mean(F[1]) - mean(M[0]), gap(M), gap(F), gap(F) - gap(M))
for p in (0.5, 0.8):
    print(p, round(target(p), 2), [round(target(p, i), 2) for i in range(4)])
```

With equal weights, successive omissions give 0, 3.33, 6.67 and 0 points. With 80% asking early, they give −6, 1.33, 0.67 and −4. Even the direction of the latter conclusion can change. This measures sensitivity to leaving out a round. It provides no confidence interval. The scores themselves are invented, so a significance claim would be groundless.

With another evaluation budget I would first look for independent events. Include broad sell-offs, concentrated drops and corrections. Pair versions within each event at the same question, time and user conditions, randomizing or balancing which runs first. Aggregate repeats inside each event before looking across events. If using resampling to express uncertainty, resample approximately independent events as whole clusters with both versions, all times and all repeats intact. Several days driven by the same shock may need a larger block. With too few independent blocks, show each gap and the worst regression before offering a precise-looking interval.

If the complaint is that the same user gets a different story on asking again, repeats are the point. You want to know whether identical starting conditions reliably yield acceptable answers. Ten additional market events with a single answer each would miss that question.

## Pick the experiment to match the decision

So far we’ve deliberately stopped Monday at 16:15. Readers won’t stand still for us. Suppose someone asks at 16:11 and the agent takes five minutes. The detail file arrives in the meantime. Should it refresh?

Even a perfect static snapshot cannot tell us whether refreshing pays off. Choose which changes to preserve based on the task.



<a :href="withBase('/diagrams/eval-experiment-review/environment-en.svg')" aria-label="Four experiment types fix recorded input, explorable sources and tools, a dynamic event schedule, or a live pairing window."><img :src="withBase('/diagrams/eval-experiment-review/environment-en.svg')" alt="Four experiment types fix recorded input, explorable sources and tools, a dynamic event schedule, or a live pairing window." loading="lazy" /></a>

### For regression testing, start with frozen replay

Someone changed the index calculator. The cheapest check feeds W and P1 straight into it and verifies flat names, the five names’ contribution and the total. If retrieval changed, freeze the entire queryable corpus instead. Let each version query it and watch for a valid route broken by an interface change.

Yesterday’s failing inputs remain available for debugging. The cost is maintaining materials and supported actions, and developers quickly learn the questions. Keep open debugging cases separate from events held back for later validation. After tuning a prompt ten times against Monday’s flash, passing that question shows only that this particular issue received attention.

### For waiting and follow-up, use a controlled dynamic environment

Set the clock to 16:11. Each query takes 30 seconds, details appear at 16:12 and the reader needs an answer before 16:13. Start each version at the same virtual time. Sequential index and news queries take a minute and the next request sees P1. A parallel strategy might ask for detail at 16:11:30 and get “not published yet.” Whether it uses the remaining time to try again becomes measurable.

One rule is missing. A request starts at 16:11:50 and finishes at 16:12:20. What does it see? That depends on whether data are read on acceptance or return. Encode the choice and test a request straddling the boundary. Different conventions would give one agent an unearned opportunity.

Freeze an event schedule, assign duration to actions and allow waiting or early completion. Each route may reveal different material because the agent chose different steps. If the request explicitly limits knowledge to 16:11, waiting until 16:13 must never unlock later evidence. Keep the knowledge cutoff separate from the response deadline.

[τ-bench](https://arxiv.org/abs/2406.12045) combines simulated users, tools and a check on the final database state. Borrow that approach to ask whether Friday’s follow-up marked a preliminary number as corrected while preserving provenance. To evaluate whether the response misled the reader, still inspect the text. A simulated user who always volunteers the answer on turn two only tests behavior with exceptionally accommodating people.

### For service quality today, pair live runs in the same window

If historical indexes are missing, or today’s search and latency are the point, let A and B handle the same authorized request in a narrow time window. Begin with synthetic questions and read-only access. Isolate user state, caches and quotas. Record the revisions received, request start and end times and errors. Avoid sending two alerts or letting one agent’s writes change the other’s starting state.

Even requests sent in the same second can straddle a refresh. To compare planning on identical evidence, prespecify matching by source revision. Count mismatches and analyze them separately. To compare live services, a slower version that repeatedly misses the window is itself a finding. Discarding all cross-revision requests afterward could erase the user impact of speed.

A shared rate limit can create interference. Normal capacity might handle one request, while paired runs always block the second. Swapping order can expose the problem without creating more capacity. Separate quotas or randomly interleave runs in nearby windows and report how far apart they were. If neither is possible, report behavior under paired load and avoid claiming the same performance in isolation.

| Decision | Common conditions | What can vary | Limit |
| --- | --- | --- | --- |
| Did the calculator regress? | Identical input bytes | Computation | No test of discovery |
| Which strategy checks the universe? | Static corpus and interfaces | Query path | Cannot value waiting |
| Will it catch a correction? | Initial state, schedule and timing rules | Actions and arrival times | Depends on simulated latency and users |
| Which service should answer now? | Contemporaneous request and agreed constraints | Live tool results | Exact later replay uncertain |

## A minimal experiment you can build tomorrow

With two versions and a test entry point that lets you substitute tools, start with a read-only lookup. Before connecting a model, write a function to answer “Which revision can I see now?” Integers represent minutes since Monday midnight in one time zone without a clock change. Each revision remains visible until replaced. Production withdrawals and tiered permissions require additional handling.

```python
M = 16 * 60 + 15
F = 4 * 1440 + M
rows = {
    "breadth": [(972, "P1", 67), (1440 + 600, "P2", 68)],
    "review": [(2 * 1440 + 540, "R", 68)],
}

def tool(cutoff, allowed):
    def query(key):
        if key not in allowed:
            return ("denied",)
        if key not in rows:
            raise LookupError("fixture gap")
        visible = [r for r in rows[key] if r[0] <= cutoff]
        if not visible:
            return ("not_yet",)
        _, version, value = max(visible)
        return ("ok", version, value)
    return query

scope = {"breadth", "review"}
fri = tool(F, scope)
mon = tool(M, scope)
assert fri("breadth") == ("ok", "P2", 68)
assert mon("review") == ("not_yet",)
assert mon("breadth") == ("ok", "P1", 67)
assert tool(971, scope)("breadth") == ("not_yet",)
assert tool(972, scope)("breadth") == ("ok", "P1", 67)
assert tool(M, set())("breadth") == ("denied",)
try:
    tool(M, {"other"})("other")
except LookupError:
    print("fixture gap")
else:
    raise AssertionError("uncovered request silently accepted")
```

Friday runs first on purpose. Change the implementation to a shared cache keyed only by key and the third assertion can catch the mistake. The outer function binds the cutoff. The model supplies only the lookup name and cannot advance the clock to Friday. This tool hands out the count directly, so it tests visibility alone. Use it to test counting and you’ve already given away the answer.

For the actual task substitute raw rows for the count. Give each of five stocks 8% weight and a 4% decline. Divide the remaining 60% equally among 95 names. In P1 let 62 of them each fall by (95/62)% and leave the rest flat. In P2 let 63 each fall by (95/63)% and leave the rest flat. The group averages −1% in both files, while total decliners go from 67 to 68. This construction makes auditing easy. Real corrections are rarely so tidy. Round only at the end.

Then run a small pilot.

1. **State the hypothesis.** The new strategy proactively fetches detail when a review is missing. Use the M version gap as primary, tracking F, future citations and on-time delivery as well. Decide which regressions warrant investigation before seeing an attractive Friday result.
2. **Clone the starting state.** Version or fingerprint the prompt, fictional profile, files and index, tool descriptions and permissions, model settings, budgets and rubric. Hand-check a feasible path, then try unreleased, denied and uncovered requests. Close undeclared network paths.
3. **Run in rounds.** Run AM, BM, AF and BF in shuffled order each round, starting fresh each time. Four rounds and 16 attempts are merely the size of this pilot. Record actual model, tool arguments, revisions returned, consumption and raw response. Count deadline misses as non-delivery without retrying until success.
4. **Report separate denominators.** Show planned, valid, delivered and scorable counts before means and round differences. Three deliveries of 90 out of four attempts give 3/4 delivery and a delivered mean of 90. Only a predefined zero utility for non-delivery yields a separate utility of 67.5 per request. Comparing 90 directly to a fully delivered 85 cannot establish service value.

Finally, try breaking the experiment. Inject Wednesday’s snippet into Monday’s hits. Leave an advertised request unimplemented and check whether it silently becomes an empty result. Have the model supply a wrong argument to a working endpoint and confirm this failure counts against it. An evaluator that blames every anomaly on the environment can give a terrible version a beautiful scorecard.

## What Fundlix Eval can do here

At [public Fundlix Eval commit fae8f2b](https://github.com/hpoenixf/fundlix-eval/tree/fae8f2b961852328df98d2a5179ddff288da83ef) you can freeze questions and generate a plan. I ran the following commands with Node.js 24 from the repository root. The public fixtures are independent of the fictional Nasdaq exercise.

```sh
cli=bin/fundlix-eval.mjs
f=examples/native
node "$cli" batch freeze "$f/v1.4-cli-cases-v2.json" \
  "$f/frozen-strata.json" matrix-demo > selection.json
node "$cli" batch matrix "$f/v1.4-cli-cases-v2.json" \
  selection.json "$f/agent-model-matrix.json" --markdown
```

The observed selection fingerprint starts with `3793d66c`. Five questions and four candidates produce 20 planned answer slots. Candidates combine two agents with two models. The second factor here is model, whereas our hand calculation varied the evidence environment. Similar matrices have different meanings. The first paragraph of output explicitly says the plan has yet to run.

[Selection verification and pairing](https://github.com/hpoenixf/fundlix-eval/blob/fae8f2b961852328df98d2a5179ddff288da83ef/src/frozen-selection.mjs) rebuilds a selection from the casebook, plan and seed and includes checks linking questions, versions and rubrics. The [matrix entry point](https://github.com/hpoenixf/fundlix-eval/blob/fae8f2b961852328df98d2a5179ddff288da83ef/src/comparison-matrix.mjs) verifies the selection before planning candidates. I changed the selected `asof-stale` prompt in a copy and tried generating the matrix with the old selection. The command returned `FROZEN_SELECTION_MISMATCH`. These facilities let both versions start with the same exam.

Wednesday’s snippet can enter Monday’s index without changing a single word on that exam. The selection fingerprint cannot catch it. For this design I would attach an environment record to each answer slot at execution, specifying source versions, time rules, state copy, tools and budget. Check actual reads against the declaration afterward. Run the same selection under M and F, compare A with B inside each and then aggregate. **These are proposed steps. The two commands above do not create market snapshots, isolate memory, dispatch models or estimate interactions.**

With results already in hand, see [comparison eligibility](./agent-comparison-eligible-pairs.md) for choosing valid pairs. To investigate which intervention might rescue a failed Monday path, see [counterfactual replay (Chinese original)](../../articles/agent-counterfactual-replay.md). For the journey from authoring questions to delivery, see the [evaluation overview](./honest-agent-evaluation.md). The decision here comes before the very first trace. Leave real, queryable evidence for a route you never thought of.

Friday’s reader got a better review. That has value. But when the next question comes in at 16:15 on Monday, I want to open the preliminary file first. Can the new agent find it, count 67 and keep “as of now” in the answer? When the 68th decliner appears on Tuesday, can it explain to the same person why yesterday’s sentence deserves an update?
