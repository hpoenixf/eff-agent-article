---
title: "From Ten Live Questions to a Release: The Fundlix Eval Evidence Trail"
description: "A trailing slash, ninety model answers and disagreement over financial reasoning: how to separate software acceptance, architecture experiments, model judgments and human decisions."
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

> Runnable practice | The release account keeps its historical versions. The separate exercise below pins @fundlix/eval@0.7.2: rerunning it in an empty directory yielded three unknowns and zero original answers. Rerun after CLI or fixture changes; this is not a production measurement.

Fundlix 1.4.4 sent ten live questions and recovered ten original answers. The open-source evaluator passed nine. The one miss concerned a directory name related to the release's packaging change: the model added a trailing slash, which the frozen literal rule did not accept. The team did not resubmit the question or change the rule to make the result ten out of ten. The [release notes](https://github.com/hpoenixf/fundlix/releases/tag/v1.4.4) tie the result to the [candidate commit that actually ran](https://github.com/hpoenixf/fundlix/commit/a023bcdca81accf7d2ea140f5350664bfbf6937c).

A few days later, the useful question is **“Can I still identify the original answer, the rule that rejected it, and the code that produced it?”** That determines whether to fix the model, the rubric, or the release process. Pin what you're about to test, retrieve the original answers from that execution, then grade independently. Each step has to leave something the next step can use.

![The release evidence trail: pin the candidate, questions, and rubric; dispatch and read back same-run originals; grade offline and hand the findings to the release owner. Regrade for rule changes; rerun for candidate changes.](../../visuals/fundlix-eval-release-evidence-panorama/fundlix-eval-release-evidence-panorama-en.svg)

[Open the full vector diagram](../../visuals/fundlix-eval-release-evidence-panorama/fundlix-eval-release-evidence-panorama-en.svg)

## Can a missing answer count as a pass?

In an empty practice directory, use Node.js 26.15.1 and npm. Installing [the pinned package](https://www.npmjs.com/package/@fundlix/eval/v/0.7.2) needs network access and writes package files and dependencies here. The exercise itself only reads a synthetic example and prints to the terminal. No key, database or model call is needed.

```sh
npm init -y
npm install --save-exact --ignore-scripts --no-audit --no-fund @fundlix/eval@0.7.2
./node_modules/.bin/fundlix-eval native-data --empty
```

Look for lookup, missing and explain: all three are unknown, with zero originals. Missing evidence is neither a wrong answer nor a pass. This is a separate exercise, not a replay of the historical run below.

## Are you accepting software or studying a model?

A maintainer asks whether a candidate package works and whether a familiar behavior regressed. A researcher asks whether changing the model or adding a research agent pays off. A user asks whether an answer about their own problem is justified. All three can ask for a pass rate. No single percentage answers all three questions. Ten targeted cases are useful precisely because they can expose release regressions quickly. A model study requires controlled comparisons. Real user experience also needs representative users and tasks.

Follow four different failures. The test program never starts. A model receives a question but its complete answer is lost. An answer arrives with the wrong unit. Or the answer is sound and a literal rule rejects an equivalent expression. A leaderboard can color all four red, but they belong to four different owners. Separating execution from grading makes even a bad result diagnostically useful. Otherwise a team might keep editing prompts to address retrieval failures, or relax a value check to eliminate a style disagreement.

Take an illustrative question: “Using the two supplied public disclosures, identify the NAV dates and say which missing information prevents a return conclusion.” Reading the evidence is a host capability. Correct dates, units and missing values admit deterministic checks. Recognizing what cannot be inferred may require semantic review. Blocking a release depends on the behavior's risk and the candidate's scope. One execution can supply evidence to each layer; none substitutes for the others. The example is a teaching case, not a published pilot question.

## Start with what the packaging change should make observable

Version 1.4.4 fixed a packaging problem in the final image. An image can build and its program can start while an optional module is missing. Test the behavior you can observe, not whether the model can recite the feature description. The release's Compose CI checked whether the module loaded inside the final image without network access. The live batch exercised the agent from question to answer. A correct directory name would not replace the container check, and passing that check would not fill in a model answer.

Cut a branch from the reviewed scope and pin the staging commit rather than testing whatever happens to be on main. The [public Fundlix preflight plan](https://github.com/hpoenixf/fundlix/blob/v1.4.4/docs/release-preflight-plan.md) divides ten questions into three fixed fundamentals, three drawn from an eligible pool before dispatch, and four tied to release changes. Fixing the seed, question text, and rubric does not make the sample representative. It stops you from changing the sample once you have seen the answers. For each change-linked case, write down what a user should observe; identifying a changed file is not a test of the behavior.

If a fix lands after testing, keep the old results, but treat them as evidence for the old candidate. An unchanged version number does not imply unchanged runnable code. The release owner should verify that the runnable content still matches what was tested; changes to publication metadata must not bring untested code along. A preflight plan fixes scope. It is not a live run, a grade, or permission to publish.

## Spend ten slots on observable behaviors

Three stable basics protect behaviors users expect on every release: identify a source date, stop when information is insufficient, and return an output downstream software can read. Three questions drawn before execution reduce the habit of testing only familiar examples. Four release-specific cases test what changed for the user. A random draw from a maintained question bank is not a random sample of all financial research questions. It reduces cherry-picking; it doesn't turn the whole batch into a model benchmark.

![A release smoke set is not a benchmark sample。3 fixed fundamentals: Protect the capabilities every build needs；3 reproducible draws: Broaden coverage; keep the seed；4 release-linked cases: Exercise this release and its assertions](../../visuals/fundlix-eval-release-evidence-panorama/eval-three-three-four.en.svg)

[View full figure 2](../../visuals/fundlix-eval-release-evidence-panorama/eval-three-three-four.en.svg)

Suppose the host now installs the data package by default but does not enable network access by default. A clean install should expose the offline example. Without explicit permission the host should not contact a remote source. Opting into one source should yield that source's basis, and a missing day should not become an invented chart point. Some of these are artifact or program tests, not questions for a model. The natural-language cases can test interpretation of the supplied observation. Whether a module is *actually in the package* belongs with a test of the delivered package. Release notes should pair those pieces of evidence rather than force them into the same score.

Name what each case tests. Asking an agent to explain a missing datum in a run report tests its treatment of evidence. Verifying that a workbench button launches a genuine run tests the host. An answer reciting an installation command doesn't prove deployability. A visible button doesn't establish that the model can interpret a disclosure. Good cases include an observation that could falsify success: reporting zero for a missing day, or linking an answer from another project, must fail.

Bind the candidate, question and grading rule before seeing any output. If a version-specific question turns out to be ambiguous, record the defect and version the fix. Don't swap it out for an easier question in the historical batch. Preserving an awkward question is an inexpensive defense against turning evaluation into a retrospective success story.

## The ten originals came from readback, not a count of requests

The 1.4.4 notes specify that the originals came from the same runs that received the questions. Dispatch is only the first step. A successful request or a partial line streamed to the screen does not establish that the complete answer can be retrieved. Bind the question and candidate to a run before sending, then read the answer using that same run identifier. Keep the original intact. Extracting the last line, normalizing line endings, or dropping punctuation belongs to grading, not to rewriting the source.

If one of ten questions times out, keep the timeout. If the request may have been accepted but its outcome is unknown, look up the existing run rather than automatically dispatching again. If a follow-up run is needed, give it a separate record. Missing or pending cases stay in the denominator; an unset grade is not the same as an answer scored zero. The distinction tells you whether to troubleshoot dispatch, persistence and readback, or the answer itself.

A CLI that produces answers, a place that won't overwrite a previous batch, and a way to retrieve the same run are enough to start. You do not need a new scheduling service. The collector owns run identity, execution status, and original content; Eval consumes frozen material, without asking the collector to call the model again. Share the casebook and redacted findings when appropriate, while keeping private answers within their authorized audience.

## The two answers missing from the denominator

Consider a fictional batch: ten planned, ten submitted, eight complete originals. Six of the eight pass and two fail. Report “ten sent, eight retrieved, six qualified.” Six out of eight, or 75%, describes the completed subset. Six out of ten, or 60%, is the minimum qualification already established for the complete plan. If both missing originals eventually pass, eight out of ten, or 80%, is the maximum. Retaining unknowns does not mean recording them as observed zero scores. Changing the rubric for the eight originals is not the same as retrieving the missing two.

![Synthetic example, not a release result。10 sent: The locked denominator is ten；8 originals: Two original answers are missing；6 passes: Strict result: 6 / 10, not 6 / 8](../../visuals/fundlix-eval-release-evidence-panorama/eval-denominator.en.svg)

[View full figure 3](../../visuals/fundlix-eval-release-evidence-panorama/eval-denominator.en.svg)

That 60%–80% range is not a confidence interval. It follows from two unknown outcomes without making any sampling assumption. Once both outcomes are recovered it collapses to the result for this batch. Uncertainty about new questions or tomorrow's model remains. A statistical interval concerns a different uncertainty and relies on its assumptions; appending one to ten purpose-built release cases doesn't establish population accuracy. Is the next step to recover originals or to design another sample? Label the interval so the reader knows.

Abstention has its own denominator. No complete response is not a cautious refusal. An explicit, well-supported statement that the input is insufficient may be the right answer; refusing an answerable question may be a costly miss. Keep missingness, appropriate abstentions, inappropriate abstentions and substantive errors apart. Optimizing indiscriminately for fewer refusals can make the system guess. Optimizing for never being wrong can make it refuse useful work.

For an unresolved run, retain its non-secret identity, the frozen question and rule, and the last observed stage. Read back that run, not a conveniently similar one. A billing receipt is not necessary to decide whether a retained answer meets an evaluation rule. Conversely, a text fragment is not a complete original. Lead with delivery, readback and qualification. Record costs and latencies where observed; lack of a cost observation should not prevent offline examination of an answer already available.

## Does the extra slash call for a regrade or a rerun?

If a downstream consumer requires an exact directory name, an extra character is worth flagging. If the interface already accepts both spellings, revise the rubric and regrade **the same original answer**. Save the result separately and retain the old verdict. This asks, “How would the new rule treat the answers we already have?” If you change the model, prompt, tools, or candidate, start a new run instead. That asks, “What does the new candidate produce?”

The [pinned public Fundlix Eval source](https://github.com/hpoenixf/fundlix-eval/tree/5d5c7f2f83ba06f8aa537e71c360c398e110284a) provides offline literal grading, frozen sampling, and controlled regrades. It can read saved answers or Fundlix CLI reports; read the verdict from the result file rather than inferring it from a successful exit code. The 1.4.4 record still says nine passes under the rule in force at the time, not a hypothetical perfect score under a relaxed rule. That awkward number makes it possible to see what moving the line would change.



<span id="from-8-10-to-10-10-why-one-release-keeps-both-scores"></span>
<span id="try-answering-first"></span>
<span id="where-exact-strings-belong"></span>
<span id="one-version-two-separate-examinations"></span>

## Two scores for one version: fix the question and behavior, not the historical score

On December 22, 2026 the first v2.0.8 candidate sent ten questions and recovered all ten answers; eight qualified, below the 9/10 threshold. The misses concerned scheduler diagnostics and the stage of a historical mail-check failure. Both expected precise internal labels without providing a source from which the spelling could be derived; the investigation view did not show the original answers, so no specific explanation of their mistakes is established. A better behavior question uses three checks in one 15-minute window: duplicate signals are suppressed and distinct signals survive. Two logs cannot establish two executions or prove that today's report did not arrive. Inspect its particular date, slot, task, and delivery receipt. Deterministic interface tests should still require the exact label.

The [published test](https://github.com/hpoenixf/fundlix/blob/v2.0.8/test/daily-brief-scheduler-diagnostics.test.mjs) checks repeated distinct diagnostics and failed log writes without sending mail. The [new candidate](https://github.com/hpoenixf/fundlix/commit/d97b9ff12ac99ea3d229ce09cf49f44b5fbd6f73) fixed mixed diagnostics and deduplication with an independent package and frozen question set; the [release record](https://github.com/hpoenixf/fundlix/releases/tag/v2.0.8) records ten answers, ten qualifiers, zero unknown. Both program and questions changed, and ten is a small sample. It cannot establish a twenty-point gain in model quality. Isolating question-design effects requires a separate fixed program/model/material/rubric experiment.

![Two independent candidate records, not eight scores borrowed into ten](../../visuals/release-eval-second-candidate/en-2.svg)

[Fixed historical edition and original diagnostic figure](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/release-eval-second-candidate.md). These are historical observations, not a new run.

## Failed runs, regrades and new experiments deserve separate rows

Keeping old answers doesn't make them valid for a new question. Change a cutoff date, evidence document or allowed tool and you change what the respondent could see. An old answer cannot demonstrate the behavior of a model presented with the new world. Changing only whether a trailing slash is acceptable is different: the same prompt and original answer can receive a separately versioned regrade. A useful first question is: *Did the world visible to the respondent change?* If it did, run again. If not, still check that the new scoring rule applies.

![Preserve the original answer and grade。Original answer and grade: Keep original batch and rubric；Controlled regrade: Same answer, new rubric result；Authorized rerun: New run, answer and cohort](../../visuals/fundlix-eval-release-evidence-panorama/eval-regrade-rerun.en.svg)

[View full figure 4](../../visuals/fundlix-eval-release-evidence-panorama/eval-regrade-rerun.en.svg)

Settings can change halfway through a study. The public model study preserved stopped and exploratory cohorts separately instead of using partial results to complete a formal table. Unsent planned positions in an interrupted ninety-position design aren't wrong model answers. Nor should they vanish from the description of the intended cohort. Give the replacement design a new identity and explain why the old one ended. Combining flattering successes from two incompatible configurations is no substitute for a complete experiment.

A ledger also has evidentiary limits. Binding identifiers and content digests can show that files differ from the originals you fixed. By themselves they do not prove an external provider served a request, a particular sum was charged, or an institution approved a release. Published anonymized outcomes can support recomputing the statistics without publishing raw private answers or licensed documents. Say which layer a reader can verify. Access to the private original does not itself confer permission to publish it.

## A model comparison starts with a different question

The 1.4.4 result describes a single candidate, ten live cases, and one rubric. Fixed questions were deliberately selected, change-linked questions only cover that release, and random cases came from a defined pool. Nine passes do not imply 90% accuracy on arbitrary financial research. A trailing slash and a thousandfold unit error might both fail while having very different consequences. The release owner needs to read the failed case, identify the affected behavior, and consider the independent tests.

If the question is whether a different model or architecture improves research, run a separate paired experiment. Give the baseline and candidate the same frozen questions under the same relevant data cutoff and permissions. Compare their results case by case. Report dispatch and readback separately from quality, latency, cost, and abstention. An answer given when the model should have abstained is a different error from backing away when the evidence was sufficient. Plan the sample around the differences you need to detect, report uncertainty, and keep a held-out set if you repeatedly tune the system. The ten-question smoke check can stay small.

Literal rules cannot tell whether a citation supports a claim. For this job, give an independent model judge the same original answer and the evidence it is authorized to see, and calibrate it against human labels. Establish how often people agree on the criterion, then check which high-risk failures the judge misses on held-out examples. Route disagreements and incomplete evidence to human review. The [public advisory pilot](https://github.com/hpoenixf/fundlix-eval/blob/v0.4.0/pilot/results/ADVISORY.md) compares a real second model with the strict rubric and proposes independent human review; it reports no collected human judgments. It was not the basis of the 1.4.4 outcome and is not evidence that a live judge is ready to block releases unattended.

## Receiving a score immediately does not give the grader execution authority

[Fundlix Eval v0.4.0](https://github.com/hpoenixf/fundlix-eval/blob/v0.4.0/README.md) exposes a core library. A host supplies a casebook and a function that returns an answer for each question. The function can call a real agent, run a script, return a previously collected human response, or serve a clearly labeled fixture. The core builds an answer set and report. Saved answers can be evaluated again without invoking the agent. The host controls authentication, deadlines and expenditure. A package that can score asynchronously supplied answers does not need to own everybody's provider account.

“Real time” can mean three things. Score a complete answer as it arrives rather than waiting for an entire batch. Execute independent attempts concurrently to reduce elapsed time. Or ask a genuine second model to review semantics as soon as an answer is available. These are feedback timing, throughput and judgment quality. The release's sequential callback, saved outputs and offline replay aren't a universal concurrent dispatcher. A real judge experiment and independent human calibration have their own status below. A public product description needs all three distinctions.

A future concurrent runner should freeze case identities and rules before dispatch, not assign originals by arrival order. An early answer to the last question still belongs in the last position. “Stopped waiting locally” must not become “confirmed not executed remotely.” Rate limiting one attempt must not erase an original from another. A progress view can show collected answers and current passes, alongside the full planned denominator and pending positions. That gives users a quicker view without making the final comparison unreadable.

## Why the architecture study didn't make two agents the default

The question isn't whether two agents can be connected. It is whether most users should pay for the extra handoff. The [published architecture study](https://github.com/hpoenixf/fundlix-eval/blob/v0.4.0/pilot/results/ARCHITECTURE.md) held one model and one candidate fixed across thirty questions. In the direct condition a model read the evidence and answered. In the other condition an independent researcher wrote notes; the answering agent still saw the original question and checked the notes itself. Only the final answer counted. This tests a specific two-run design, not every native child-agent capability. The workflows naturally consume different amounts of computation.

Direct answering submitted 30, recovered 28 and strictly passed 24. Researcher plus answerer submitted 30, recovered 28 and passed 25. Median end-to-end latency was 2.763 versus 8.646 seconds, roughly three times as long. Among complete pairs the two-agent path won two cases and lost one; two pairs lacked full observations. In the insufficient-evidence stratum, direct answering had ten qualified abstentions against nine. This isn't evidence that extra research is always harmful. It supports a measured product decision: keep direct answering as the default and test an extra research stage for tasks where it has a plausible benefit.

![Design: same cases, rubric and time window。A · Single agent: Model A baseline；A · Multi-agent: Compare architectures with A；B · Single agent: Pair with A in the same design；B · Multi-agent: Check whether the gain repeats](../../visuals/fundlix-eval-release-evidence-panorama/eval-factorial.en.svg)

[View full figure 5](../../visuals/fundlix-eval-release-evidence-panorama/eval-factorial.en.svg)

Per-case differences make better hypotheses than a total score. Research notes helped in a diluted earnings-per-share result and in the derivation field for a revenue amendment. On one underspecified-definition case, both workflows abstained and selected the appropriate citation; the strict rule accepted the wording of only one explanation. A sensible next experiment selects independent tasks with amendments, unit reconciliation or multiple periods. Does the researcher find consequential evidence the direct answer would have missed, or merely summarize the material a second time?

All thirty research notes were recovered and provided to the answerer. That verifies delivery, not use. Token observations were available for parts of the runs, but actual amounts paid were unknown. You can already say the observed change in score and waiting time does not justify a universal default. To argue that extra cost is worthwhile for difficult, high-value tasks, collect representative tasks and comparable cost evidence rather than inventing a bill.

An [earlier thirty-pair trial](https://github.com/hpoenixf/fundlix-eval/blob/c9e8deb504a1fa0800446eba5cf699496e87c404/pilot/results/README.md) remains separately identifiable. Don't combine its best scoring result, a later trial's best completion rate and a model study's fastest timing into a workflow that was never run. Even repeated direct answering with the same nominal model describes a new cohort when conditions or missing outcomes differ.

## Ninety answers from three models: what does the ranking rank?

The [model study](https://github.com/hpoenixf/fundlix-eval/blob/v0.4.0/pilot/results/MODELS.md) held direct single-agent answering and thirty fictional finance questions fixed, then changed the model. All three submitted thirty and returned thirty. Strict passes were 15 for Luna, 27 for Terra and 28 for Astra. Respective median end-to-end latencies were about 2.112, 2.746 and 2.708 seconds. These complete cohorts do not fill the two missing answers in the separate architecture study. All three models are in one provider family; the results do not amount to a matched Claude/GPT/DeepSeek comparison.

Why not simply recommend the model with 28 passes? Astra and Terra differed on one strict case. Eleven Luna answers failed only the derivation field; in some, the expected expression appeared with an equals sign and an additional numerical answer. That addition may break a literal parser and improve an explanation for a reader. The strict rubric is a real contract, but it was not designed as a complete measure of financial judgment. Decide whether your product depends on an exact machine-readable format or on evidence-backed reasoning expressed in natural variations.

Don't award those eleven points by intuition. Define a separate question and run an independent judgment on the retained original answers. Only one strict difference between the high-scoring models provides little basis for a stable ordering. Likewise, examine the lower-scoring cohort's task strata and failure fields. The study rotated model execution order per question and checked request summaries with model choice removed. It did not control unobservable provider strategies or prove that weights behind a model identifier never change. It observed usable defaults in that experiment.

A future two-by-two evaluation could vary both model and workflow. Read across a row to compare models with architecture fixed; read down a column to compare workflows with model fixed. Use the same cases, versions, permissions and information cutoff. Leave unobserved cells blank. You can't add a gain from one model study to a gain from one architecture study and infer a fourth cell. A better direct answerer might benefit less from extra research notes. The matrix is an experimental design, not a claim that all four cells have been measured.

## Fifteen versus twenty-nine: a more useful disagreement than a leaderboard

In a [real independent model review](https://github.com/hpoenixf/fundlix-eval/blob/v0.4.0/pilot/results/ADVISORY.md), Terra examined Luna's same thirty original answers and their evidence. No one asked Luna to answer again. The strict rule accepted fifteen. Terra regarded twenty-nine as financially supported. They answer different questions: did result, derivation and citation identifier all match the contract, versus was the reasoning supported by the supplied material? **Twenty-nine is a model's judgment, not independently human-confirmed correctness or a retroactive correction to fifteen.**

Inspect disagreements. The judge accepted all eleven derivation-only strict failures. It also accepted other failures and questioned one strictly passing answer. The literal rule may reject equivalent phrasing; the judge may overlook important flaws. Agreement, too, can conceal a blind spot shared by both. Send disagreements *and some agreements* to independent human review. Do not resolve different judgments solely by preferring the bigger number.

![Proposed layers; calibrate before gating。① Deterministic checks: Check structure and numeric rules；② Model judgment: Review meaning and evidence；③ Human review: Calibrate and arbitrate hard cases](../../visuals/fundlix-eval-release-evidence-panorama/eval-grading-layers.en.svg)

[View full figure 6](../../visuals/fundlix-eval-release-evidence-panorama/eval-grading-layers.en.svg)

A reviewer who is told “the best model produced this and another model approved it” isn't blind. Give reviewers an anonymous question, evidence available at the time and the candidate answer. Withhold the answering model, strict score and the other reviewer's votes. Have two people independently identify support, unit and period alignment, and the appropriateness of abstention; preserve the initial votes before a third person resolves a material disagreement. For a year-on-year claim recast as quarter-on-quarter, a judgment about prose quality isn't enough. A reviewer must locate the actual comparison period.

The thirty answers were selected after a derivation discrepancy had been noticed. Valuable as exploratory material, they no longer constitute an unseen acceptance set for the judge. Repeatedly tuning a prompt on those answers and publishing the subsequent agreement rate would mistake development performance for validation. Hold out independent material by task and risk. First measure where human reviewers disagree; split a vague rubric into answerable questions if necessary. For a rare consequential failure, report misses among the actual high-risk examples, not just overall agreement.

Use deterministic checks for units, magnitudes and prohibited acts where possible; inspect whether a citation supports the same entity and period; treat model judgment as an attributable opinion; reserve consequential or uncalibrated disputes for people. Store strict, model and human judgments side by side. Promoting an advisory signal to a blocking one requires evidence for the particular class of tasks to which it will apply.

## From matching citations to checking claims

A correct citation identifier is a good reproducible test. The same annual report can support “revenue rose year on year” while contradicting “revenue rose quarter on quarter.” A grader that only finds the report number accepts both. Conversely, an agent might retrieve the wrong document but guess an answer from an excerpt supplied in the question. Measure source retrieval and claim-level support independently.

The [public synthetic citation exercise](https://github.com/hpoenixf/fundlix-eval/blob/v0.4.0/pilot/CITATIONS.md) recovered all five required sources. Of nine claims, four were supported; the remainder included a contradiction, insufficient support and conflicting evidence that did not permit a decision. Those counts verify that a grading workflow expresses distinct outcomes. They are not observations of a real retrieval engine. For real financial disclosures, validate availability dates and document revisions as well: a later amendment cannot justify an answer about what was known earlier.

“Management expects revenue to recover next period” is not “revenue has recovered.” Correct document and page, wrong temporal claim. A useful reviewer identifies the lost qualification. Where equally applicable documents conflict and no correction resolves them, an answer that names the conflict and abstains may be right. A judge lacking access to the relevant authorized evidence cannot settle the question by being confident.

Memory presents an analogous distinction. A retriever may find a new preference and the answerer still use the old one. A future-dated correction can be accurately retrieved yet inapplicable. The [public memory exercises](https://github.com/hpoenixf/fundlix-eval/blob/v0.4.0/memory/README.md) separate missing, current, stale, cross-profile and future records. A separate offline simulated transport verified what arrived at tool input: zero of seven expected records with memory off versus seven with it on. No model was called. That establishes a retrieval boundary, not the improvement in real answer accuracy.

For a real memory study, fix profiles, time anchors, questions and other tools; vary memory, then retain both retrieval observations and answers. Examine “retrieved but ignored,” “retrieved when forbidden,” and “answered when abstention was required.” To separate retrieval improvements from governance improvements requires another controlled comparison. Forgetting a preference and revealing somebody else's record have different consequences; a single average should not erase the difference.

## What judgment remains after computing the statistics?

In the Terra architecture trial, one additional strict pass over thirty planned positions is about 3.3 percentage points. Two outcomes were unscored on each side. Allowing those unknowns to take opposing extreme values yields a difference from approximately −3.3 to +10.0 points. The [paired analysis](https://github.com/hpoenixf/fundlix-eval/blob/v0.4.0/analysis/README.md) separates planned-denominator differences, complete-pair differences and the effect of missing results. Missingness alone can reverse the ordering, before considering sampling uncertainty. Deleting incomplete questions would not solve that.

In the complete model cohorts, two high-scoring models differed on only one strict decision. A paired comparison focuses on such discordant questions instead of treating sixty outcomes on the same thirty tasks as independent. Ties still belong in the denominator, strata and error analysis. If a study compares many models, settings and outcomes, predeclare primary measures and report exploratory ones separately. Statistical evidence does not imply that a costly or risky default should ship.

For a ten-case release, a narrow explicit rule is often more useful than institutional ceremony. A trailing slash can remain a literal failure while separate package tests and a recorded decision establish why the known discrepancy did not block delivery. An error of four orders of magnitude in a material amount is not excused by nine other passes. A gate exists to make consistent decisions possible, not to transfer responsibility to a number.

If several routes fail together, see [how to diagnose a wrong answer key or rubric](./honest-agent-evaluation.md) before using the result to decide whether to release.

Version-specific questions should change with the version. Scores on two different sets of ten are not a trend in model ability. Keep a separate common cohort for a head-to-head comparison. Also inspect strata where a regression matters independently: information cutoff, undisclosed truncation or source authorization. A better total and a worse high-risk stratum can coexist. A metric no one knows how to act on does not yet belong in a release gate.

## A release gate need not keep a model online

A live run requires a connection, but revisiting saved answers does not require another model call. Start with deterministic checks in everyday CI, run live questions when they matter for the candidate, and put the grading and reasons for failures in front of the release owner. If a judge is unstable, data cannot leave its approved environment, or provider failures repeatedly cause unrelated blocks, do not put an online judge in front of every merge. A hard rule for a known error and an advisory semantic finding need not share a gate.

Automate a rule once it is stable, someone can act on its failures, and the policy for missing evidence is clear. Automation can read the same report as a person, but must not substitute a different candidate, silently relax the rubric, or drop unanswered cases. When the next person asks why only nine passed, they should be able to get from the release notes to the original answer without asking the model again.

## The literal contract works. The ambition goes further.

The present release has a standalone package, casebooks, per-case outcomes, offline replay and a host callback for real or synthetic answers. It also ships public studies that outsiders can read and challenge: ninety retained and graded model responses, fixed-model workflow comparisons, and another model's review of an entire answer cohort. They do not certify an institution or estimate performance across all finance. They do expose concrete product decisions and evidence for disagreeing with them.

Next come gaps that could change a decision, not another architecture diagram. The [public roadmap](https://github.com/hpoenixf/fundlix-eval/issues/14) separates matched cross-provider comparisons, actual use of memory in answers, independent human calibration, and optional release decisions. For a judge, obtain unseen, independently marked cases and characterize consequential misses. For cross-provider evaluation, keep materials, tools, permissions and stopping rules comparable; retain unknown costs. For retrieval and memory, verify access, actual use and final claim separately. Each study can publish a useful partial result without waiting for the entire program.

In a mature flow, ordinary changes get fast offline contract replay. A release candidate gets targeted real questions and original-answer readback. Larger or periodic changes get independent samples, calibrated review and quality analysis. Properly authorized, de-identified incidents can become regression negatives. State the scope of deterministic rules, model opinions and human decisions. Without calibration or a response owner, a signal may remain advisory; once failures are understood and actionable, consider blocking the release for that specific risk. This is a proposed operating practice, not a claim that each installing team already has it.

An outside maintainer can start today with ten questions of their own. Write what success, failure and appropriate abstention look like. Score a saved answer set and find one judgment you dispute. Is the question ambiguous, the rule too narrow, the answer missing, or the evidence inadequate? Classifying the disagreement can prevent an expensive change to the wrong component. The enduring capability is keeping the question, original answer and contemporaneous judgment together, so each confident claim has a route back to its evidence.
