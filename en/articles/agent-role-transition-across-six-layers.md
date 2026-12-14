---
title: "How Do Frontend and Backend Developers Move into Building Agents?"
description: "One research workflow shows what frontend, backend, agent, domain, and operations teams bring to an agent, where each has gaps, and what it takes to own a complete outcome."
date: 2026-12-14
tags:
  - Agent Architecture
  - Engineering Practice
readingBrief:
  takeaways:
    - "Contributing to an agent, taking responsibility for an end-to-end outcome, and having an agent job title are different things."
    - "Frontend starts with visible promises; backend starts with recoverable work. Both must learn to verify model behavior against a task."
    - "Ambiguous intent, insufficient evidence, and an unknown external outcome require different responses."
    - "Domain and operations teams contribute acceptance criteria and reproducible failure cases, not just requirements and adoption reports."
  appliesTo:
    - "Engineers, domain specialists, and operators choosing how to contribute to or lead an agent product."
  notFor:
    - "Not a ranking of job titles, a hiring-market survey, or a requirement that one person implement all six layers."
---

# How Do Frontend and Backend Developers Move into Building Agents?

A research workspace receives this request: “Compare two funds’ fees and sector exposure, and give me a report whose sources I can open.”

The workspace has started producing text when the user switches devices. On the phone there is a conclusion, but one citation does not open. One indicator says the work is complete; another says notification is pending. The user asks: “Is this actually done? Should I click again?”

Put that teaching scenario in front of people with different backgrounds. A frontend developer might ask what “done” means on screen and why another device cannot resume the original task. A backend developer might ask whether reconnecting launched a second execution, and where the report and its notification were recorded. An agent engineer might ask whether the model ever opened the original document or relied on a search snippet. A fund specialist might notice first that the materials describe different share classes, so a comparison with perfect citations can still be invalid. An operations colleague might ask whether users know how to supply missing material or recover after the failure.

The same “this isn’t working” can mean that different promises have failed. A professional background affects which promise someone notices first, and which one they are most likely to overlook when taking on a new responsibility.

[![Five perspectives on one report](../../visuals/en/agent-role-transition-across-six-layers/01-one-case.svg)](../../visuals/en/agent-role-transition-across-six-layers/01-one-case.svg)

## 1. Building an agent, changing responsibilities, and having a job title

**Building an agent is product work. Moving into agent work changes which outcomes you own. An “agent” job title is what an organization calls some combination of those responsibilities.** Using an agent to write code is useful, but it is a different activity. Here, building an agent means making a system to which someone else can hand off work and from which they can recover a usable, checkable result.

I find it more useful to think of agent work as a recombination of existing skills than as a separate career rail everyone must enter from scratch. People bring interaction design, service reliability, domain judgment, operational feedback, search, or machine learning. A senior frontend developer can contribute substantially without changing titles; someone with an agent title might still own only a prompt or a demo. Someone early in their career can start directly in agent work, but still needs to begin with a responsibility they can actually own.

Two questions follow: **What can I contribute without changing jobs? If I move into broader agent work, what will I need to take responsibility for myself?** Not every contributor needs a career change, and changing careers does not require implementing all six layers.

## 2. Lay out the responsibilities before assigning the people

The six layers come from [Six Layers Behind One Daily Brief](/en/articles/agent-from-four-to-six-layers). They can change independently; they are not six services or six job descriptions.

| Layer | Question in this report |
| --- | --- |
| **User interaction** | How do people start, supply material, see progress, cancel, or resume on another device? |
| **Service orchestration** | Who accepts the task, when does it run, and how are report persistence and notification failure handled separately? |
| **Execution engine (harness)** | Which tools and context is the model given? What happens when it cannot read an original? When should the run stop or ask for confirmation? |
| **Business domain** | Which share classes, dates, and definitions are comparable? When must the report say there is insufficient evidence? |
| **Data and evidence** | Which document, revision, and page were used? Was it available at the cutoff, and who can open it now? |
| **Model** | How is the question understood, which next step is chosen, and how does task quality change when the model is replaced? |

[![Six kinds of responsibility, not six jobs](../../visuals/en/agent-role-transition-across-six-layers/02-six-layers.svg)](../../visuals/en/agent-role-transition-across-six-layers/02-six-layers.svg)

Persistence, deployment, observability, and evaluation support several layers. A database can answer whether an original report still exists, but not whether two fees belong in the same column. An interaction event can tell you the user clicked Retry, not why they stopped trusting the result.

Frontend work tends to start at the promises users can see and work inward. Backend work tends to start at the promises the system can execute or recover and work outward. Both need to learn to manage a model that changes its next step after it observes a result.

## 3. Frontend: from displaying a state to owning a user promise

Frontend developers have practice noticing how software is interrupted or misunderstood. Users close pages, switch devices, click confirmation repeatedly, and may take streamed text for a published conclusion. These are product states, not merely error toasts.

“Loading, success, failure” is too coarse here. Losing a connection is not stopping a task. Acknowledging cancellation is not completing cancellation. Saving a report is different from delivering a notification. A frontend developer who separates those states can ask for a real contract: a stable task identity, recoverable progress, a separate report identity, and actionable failure states. That changes the agent product; it is more than putting a chat UI around model output.

Frontend can also improve the decision boundary. If the user asks to compare two funds but supplies three documents, ask them to confirm the relevant share classes instead of making the model guess. If a conclusion lacks a citation, show what evidence is missing rather than making the whole report look successful. Interaction shapes the work itself.

**The dividing line is whether you can explain what the system is doing after the page closes.** If progress exists only in browser memory, reconnect silently starts a new task, or disabling a button is your only duplicate guard, the implementation is still mostly client-side. Start by following one visible state to its authoritative server record. Then own a small tool’s inputs, permissions, and errors. Add task cases that check whether the model uses that result to investigate, ask, or stop.

A strong project is an **evidence workspace that can survive disconnects**. Disconnect mid-run, reconnect to the same report, open its citation at the original page, and show an unavailable state if access has been revoked rather than substituting a similar document. Explaining these cases shows that you own something across the client and execution boundary.

[![Frontend works inward; backend works outward](../../visuals/en/agent-role-transition-across-six-layers/03-two-paths.svg)](../../visuals/en/agent-role-transition-across-six-layers/03-two-paths.svg)

## 4. Backend: from a completed job to a result worth delivering

Backend developers are used to distinguishing an HTTP request from the work behind it. Jobs can queue, be delivered twice, or be interrupted; a side effect may already have happened before the caller receives acknowledgment. State machines, transactions, idempotency, concurrency control, and observability all transfer to agent work.

A browser disconnect must not rerun the model. A notification timing out after the report is committed must not regenerate the report. Keep **task, report, and notification attempt** as separate identities and inspect existing state before resuming. For an external action, distinguish confirmed failure from an unknown outcome. Missing acknowledgment alone is not a reason to retry: it can turn an ordinary reliability mechanism into duplicate charges, writes, or notices.

Backend notions of success have a limit. An endpoint returned a response; that does not make the conclusion true. A tool returned a document; that does not prove the model used the right page. Even if every request completed, incompatible fee definitions can still make the report undeliverable.

**The dividing line is whether you can explain the distance between “the system did not crash” and “the task was not done correctly.”** Follow context into the model, watch how tool results affect its next step, and add evaluations with a domain standard. If a citation is missing, check separately whether retrieval found the candidate, whether the harness supplied the original, whether the model used it, and why the final business check approved it. These are not all “the model is weak.”

A strong project is a **recoverable reporting task**: duplicate intake does not execute work twice, a restart after commit returns the same saved report, and the same workflow refuses to compare nonmatching share classes. The first two checks demonstrate reliable services; the third demonstrates ownership of the quality of the agent’s work.

## 5. Three kinds of uncertainty demand three different responses

**Uncertain intent.** “Compare these two” may leave share class, date, and output format ambiguous. Choose a reversible default for layout if useful; ask when guessing could invalidate the comparison. Frontend can make the question less disruptive, domain experts decide which ambiguity matters, and agent engineers put that decision into execution.

**Uncertain evidence.** A link does not establish the right version; a document does not necessarily support a claim. More confident model prose cannot fix that. The domain establishes the definition, the evidence layer provides version and page, the harness decides whether to read more or stop, and the UI shows the missing part.

**Uncertain execution.** The report may be saved despite a lost response, and the message may be sent despite a lost receipt. Do not ask the model to guess. The service looks for an authoritative record and preserves an unknown outcome if needed; the UI shows that it remains unresolved. A poor draft can be revised; an earlier notice cannot be safely investigated by sending it again.

[![Ambiguous intent, insufficient evidence, and unknown effects](../../visuals/en/agent-role-transition-across-six-layers/04-three-unknowns.svg)](../../visuals/en/agent-role-transition-across-six-layers/04-three-unknowns.svg)

This is a division of **who can decide, who can stop an action, and who can produce evidence.** The model proposes source material; the harness decides whether an available tool may be invoked; domain rules can reject an invalid comparison; the service records publication; the user retains confirmation or withdrawal where applicable. Read-only drafts can allow more exploration than irreversible writes or external delivery. Do not give them the same confirmation rules.

A team that assigns only buttons and endpoints can miss the important question: who has the authority to say this report is ready? Assigning every risk to the agent specialist does not work either. Model evaluation cannot define fee comparability or prove an external action occurred.

## 6. Change what you own, not just what your title says

For an agent engineering role, a useful additional skill is **connecting model behavior to task execution and checking it with evaluations**. Application work may emphasize domain and experience; runtime work may emphasize tools, state, and recovery. You need not write every layer. You should be able to take a clear task-quality promise and explain what changes if the model lacks evidence, cannot reason correctly, or should never have been allowed to act.

Changing both model and harness and then comparing reports can tell you something about the complete configurations, but not what caused the difference. To attribute a change, hold the task, sources, permissions, and harness constant and replace only the model. To evaluate what a user gets, compare each product in its native configuration. Both are useful, but answer different questions.

[![Attributing a change versus evaluating complete products](../../visuals/en/agent-role-transition-across-six-layers/05-eval.svg)](../../visuals/en/agent-role-transition-across-six-layers/05-eval.svg)

There is a reverse blind spot too. A good demo does not prove that the product can restart, reconnect, and operate over time. Fluent explanations do not necessarily give users a next action. If you come from the model and harness side, take one task all the way from user intake to acceptance or rejection, and bring a failure case back into evaluation. You need not build the best interface or the most complex storage service to understand the handoffs.

## 7. Domain and operations do not have to change jobs to build agents

**Domain specialists define what “correct” looks like.** Share class, period, currency, and cost basis cannot be made comparable by switching to a larger model. A specialist knows which differences can be explained and which require withholding a comparison. They can provide valid cases, counterexamples, and manual handoff rules, turning expert intuition into a standard others can apply.

The gap is that knowing an answer on sight does not mean the rule is sufficiently explicit or the system will follow it. Start with safe representative examples. Record what evidence supports a claim, what counts as missing, and when automation must stop. Work with engineering to keep deterministic calculations in code and reserve semantic judgment for the model and reviewers. Owning a good spec and acceptance set is building the agent; it does not require becoming a backend developer first.

**Business operations finds where people actually fail to complete the work.** A delivered notification is not the same as understanding the next step. Users may not know which material to supply, may think Retry merely refreshes, or may repeatedly correct the same report field. These patterns can become templates, human handoffs, rollout checkpoints, and examples for follow-up.

The gap is not mistaking correlated metrics for causes, or boosting completion by letting an agent fill gaps or act without permission. A good first project **distinguishes failures**: missing user inputs, a tool fault, or a decision that needs a person. Change one high-frequency failure and rerun the same representative cases. Failure classification, fallback, and human handoff are delivery skills.

[![Turn observed failures into testable counterexamples](../../visuals/en/agent-role-transition-across-six-layers/06-business-ops.svg)](../../visuals/en/agent-role-transition-across-six-layers/06-business-ops.svg)

If operators see many reports opened and immediately closed, that is a hypothesis, not a quality verdict. Sample representative cases. Were citations inaccessible, definitions unclear, or the task misinterpreted? Domain experts judge correctness, engineering locates the failing boundary, and the team turns a counterexample into a fixed evaluation case. **Usage, correctness, and dependability are different outcomes.**

A small team can combine these roles; a larger one can divide them. Do not leave a promise in a state where everyone contributes but nobody verifies the final result.

## 8. What shows that you have taken on broader ownership?

| Starting point | Useful next responsibility | Evidence that you own it |
| --- | --- | --- |
| Frontend | Own task state and source presentation, then complete a tool loop | Reconnect to the same Run, open original evidence, and show missing material honestly |
| Backend | Own recoverable execution, then evaluate tool decisions and quality | Duplication does not rerun work, recovery preserves results, invalid definitions cannot pass |
| Domain | Turn domain judgment into examples, counterexamples, and handoff rules | Others can review the same cases and know when to refuse |
| Operations | Own trial use, failure classification, and iteration for a real workflow | Identify the step where people get stuck and compare before and after on the same examples |
| Agent engineering | Own a promise that still matters after launch | Explain recovery, failure attribution, and retirement, not just the demo |

[![Start from one layer and demonstrate the next](../../visuals/en/agent-role-transition-across-six-layers/07-migration.svg)](../../visuals/en/agent-role-transition-across-six-layers/07-migration.svg)

[![Contribution, transition, and title are different](../../visuals/en/agent-role-transition-across-six-layers/08-own-the-outcome.svg)](../../visuals/en/agent-role-transition-across-six-layers/08-own-the-outcome.svg)

A useful distinction: participation does not require responsibility for every handoff from the start. A transition is easier to demonstrate when you can own a result with explicit inputs, outputs, failure boundaries, and acceptance criteria. Explain a real or safely de-identified task, what happens on failure, which contract you changed, and how someone else can check it.

### If you are responsible for the whole agent

First write a deliverable definition: **who uses it, in what situation, what they get, what it must not do by itself, and which failures block launch.** For this report, start with fees and traceable citations; do not promise full holdings coverage or trading advice. Work backward: who supplies materials, who decides comparability, who confirms the result was saved, and what the user sees when something is missing. Assign each promise an owner and evidence. You can bring in help for difficult concurrency or evaluation, but cannot delegate away who owns recovery.

Different backgrounds can start in different places. **Frontend** can define the user task and critical states, then make those states true with backend colleagues. **Backend** can establish dependable tasks and artifacts, then check with domain experts that the report is useful. **Domain** can set boundaries and release criteria using counterexamples, with engineering partners verifying permissions, data, and effects. **Operations** can start with one frequent workflow that a person can recover, then use trial results to find the next point of friction; unattended runs and external writes need technical ownership and rollback.

Verify in three passes: let a user finish the workflow, intentionally exercise a failure, then give an uninvolved person the evidence needed to make a go/no-go decision. You do not need to implement every layer personally. You need to know which promise cannot be omitted, who owns it, and how the handoff is checked.

If you can only build one project, choose a small task with a few public sources, a tempting but inadmissible source, a disconnect or failure, and a case where a report could be generated but should not be. Resist building a platform or adding many tools first. A stranger should be able to go from starting the work to reopening the original result and understand why each stage holds.

Do not rename every contributor “agent engineer.” In a small team one person may cover several layers, but someone still owns each promise. A larger team needs someone accountable for the entire task even if its layers are separately staffed. When choosing what to learn next, ask what the team lacks most: a comprehensible experience, dependable execution, or verifiable task quality.

Frontend may notice that “Complete” misleads the user; backend may notice that reconnect creates duplicate work; domain may notice that the comparison is invalid from the outset. **Do not abandon those strengths. Extend them from noticing a failure to fixing it with the neighboring layer and producing a result another person can verify.**


## Appendix: strengths and gaps across all six layers

Read across to see complementary strengths, or down to find a path from an existing background. These are typical starting points, not rankings or rigid role assignments.

[![The six-layer matrix with five backgrounds](../../visuals/en/agent-role-transition-across-six-layers/09-role-matrix.svg)](../../visuals/en/agent-role-transition-across-six-layers/09-role-matrix.svg)

| Layer | Frontend | Backend | Agent / model | Domain | Operations |
| --- | --- | --- | --- | --- | --- |
| User interaction | **Strength:** Task states and accessibility. **Build next:** Which record is authoritative?. | **Strength:** Consistent APIs and traceable state. **Build next:** Can users understand and recover?. | **Strength:** Next-step guidance and limitations. **Build next:** Feedback and usability. | **Strength:** Ask the right question; spot ambiguity. **Build next:** Interaction prototypes and usability. | **Strength:** Notice retries and abandonment. **Build next:** Event definitions and attribution. |
| Orchestration | **Strength:** Confirmation and human handoff. **Build next:** Durable work, concurrency, retries. | **Strength:** Transactions, queues, recovery. **Build next:** Partial results and human routing. | **Strength:** Decompose and time work. **Build next:** Persistence, cost, and recovery. | **Strength:** Approval and escalation rules. **Build next:** Idempotency and durable ownership. | **Strength:** Operational flows and exceptions. **Build next:** Side effects, receipts, rollback. |
| Harness | **Strength:** Link progress to user intent. **Build next:** Tool authority and cancellation. | **Strength:** Execution limits and error handling. **Build next:** Context and model decision loops. | **Strength:** Tool choice, context, and stopping. **Build next:** Durable effects and end-to-end behavior. | **Strength:** Expert steps and refusal rules. **Build next:** Translate rules into tool contracts. | **Strength:** Find handoff gaps and duplication. **Build next:** Executable states and recovery. |
| Business domain | **Strength:** Turn rules into usable actions. **Build next:** Domain definitions and counterexamples. | **Strength:** Implement deterministic constraints. **Build next:** Why the underlying rule is valid. | **Strength:** Decompose tasks for evaluation. **Build next:** Do not make the model guess domain truth. | **Strength:** Recognize comparability and exceptions. **Build next:** Turn judgment into acceptance rules. | **Strength:** Real use cases and delivery friction. **Build next:** Completion does not establish correctness. |
| Data and evidence | **Strength:** Expose sources, revisions, and gaps. **Build next:** Provenance and access control. | **Strength:** Pipelines, permissions, revision identity. **Build next:** Does the evidence support the claim?. | **Strength:** Retrieval, original reads, citation checks. **Build next:** Source quality and stewardship. | **Strength:** Decide which sources to trust. **Build next:** Automated checks and reproducibility. | **Strength:** Find missing or stale inputs. **Build next:** Sampling bias and permission boundaries. |
| Model | **Strength:** Spot misunderstandings in actual use. **Build next:** Compare results on fixed tasks. | **Strength:** Connectivity, quotas, diagnosis. **Build next:** Semantic quality and attribution. | **Strength:** Tool protocol and behavioral tests. **Build next:** Evaluate cost and user experience jointly. | **Strength:** Representative tasks and correct answers. **Build next:** Control variables in model comparisons. | **Strength:** Collect real failures and feedback. **Build next:** Calibrate judgment; do not count only praise. |

Related: [Six Layers Behind One Daily Brief](/en/articles/agent-from-four-to-six-layers). For the public engineering examples, see [Open ETF Agent](https://github.com/hpoenixf/open-etf-agent).
