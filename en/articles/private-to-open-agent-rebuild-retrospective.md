---
title: "From Private Research to Open Source: What We Learned by Rebuilding an Agent Product"
description: "A retrospective on rebuilding a private ETF Agent in the open: narrow the workflow, keep the delivery contract and failure cases, and evaluate what actually survived the change."
date: 2026-12-13
tags:
  - Panorama
  - Agent Architecture
  - Engineering Practice
readingBrief:
  takeaways:
    - "Narrow the public task, not its delivery standard: readers still need independently checkable evidence, task ownership and a result they can reopen."
    - "Carry domain meaning, delivery contracts, counterexamples and a runnable entry point. Leave accounts, data and configuration bound to the original environment behind."
    - "Test PostgreSQL isolation with a real write lock and an independent read; test recovery by reading the original report without replaying unconfirmed delivery."
    - "Use principles for tradeoffs, specs for commitments, and counterexamples for broken assumptions. Contract tests, controlled comparisons and native product evaluation answer different questions."
  appliesTo:
    - "Teams rebuilding a domain agent, opening a private tool to independent users, or reviewing architectural and release boundaries."
  notFor:
    - "Not a repository feature-parity checklist, proof of a private hosted cutover, or a ranking of models."
---

# From Private Research to Open Source: What We Learned by Rebuilding an Agent Product

An agent you are happy to open every day is not the same thing as one another person can run, inspect and take over. The first can rely on you knowing which data to trust, where to look when something is missing, and whether a failed action is safe to retry. The second has to move that judgment out of your head. The product, its interfaces, its tests and its documentation each have a part to play.

Moving from a private ETF Agent to Fundlix changed our definition of “done,” not merely who could see the code. At first I cared mostly about whether today's research was useful. Later I had to ask: **after changing the operator, the entry point, the model, or the storage system, what establishes that the agent still completes the same work?** Readers care whether they can open the report, not what we called the architecture. The next maintainer needs to understand where the system stopped when something goes wrong.

This is not a feature comparison between two repositories. It follows three turns: real work in the private product exposed the problems; the open implementation re-tested them on a workflow we could publish; counterexamples from the new environment then corrected practices we had assumed were mature. The question is not how to move the same repository. It is **which lessons should outlive the code when you build the next agent product?**

![Two builds and a feedback loop: private use reveals problems, public reproduction tests them, and counterexamples revise product decisions.](../../visuals/en/private-to-open-agent-rebuild-retrospective/01-two-builds.svg)

## 1. The first lesson from the private product: users are waiting for work, not a conversation

Investment research makes it unusually easy to hide errors in a polished answer. Asked whether two funds' fees are comparable, a model can find two numbers and write a tidy comparison. That is useless if one number is a management fee and the other a total expense ratio, or if the documents apply to different share classes. Another kind of failure occurs after the answer: the screen showed a report, but when the user returns the next day there is no original to open, or a source link now points to a replacement.

The [early public retrospective on the private project](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v01-first-readable-report#why-a-small-etf-investment-assistant-became-an-engineering-problem) describes timeouts, evidence acquisition and operations that merely looked successful. They all resemble “the agent answered poorly,” but they call for different repairs. If the model never got the original document, inspect acquisition and authorization. If the document arrived but the calculation used the wrong basis, change the business rule and the evaluation. If no report was saved, inspect delivery. If it was saved but cannot be opened, check identity, readback and the client rather than asking the model to write it again.

These distinctions became a yardstick for architecture. With a single-user tool, I could manually recover an exception or rely on memory to decide whether yesterday’s email went out. Once work can start on a schedule, continue across devices and recover across processes, human improvisation can no longer stand in for system state. The system needs to know whether this is the same task, whether the evidence is the same version, whether a result actually committed, and whether an external action occurred.

**The domain first tells you what failure costs, not which modules to build.** Incorrect evidence can mislead a decision; a missing report creates rework; a duplicate notification can interrupt someone or produce an irreversible effect. Those costs are different. They do not warrant one universal “retry three times” policy. Real work helped us tell these superficially similar failures apart.

## 2. The first cut in open sourcing was to choose a different unit of delivery

There are several legitimate ways to open a project. If the original product and its users share an environment and permissions and differ only in how they enter it, keep one implementation; there is no need to rewrite it for a prettier architecture. Publishing a stable calculation library is also reasonable if its inputs, outputs and assumptions are independent. But the research workspace relied on live sources, ongoing operations, authorization and historical state. Publishing the whole thing and then stripping it down would have involved substantial cleanup and could still leave readers with something that starts but needs its author at the next step.

We started with [the first report that could be read back](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v01-first-readable-report). We reduced the inputs to a handful of public, reproducible materials; kept the requirement to tie judgments to sources; and required another process to read the saved result back. This was neither a complete investment-research product nor a comparison of live models. It answered something more basic: can someone unfamiliar with the original system verify the workflow without borrowing its private operating conditions?

“Make the task smaller without lowering the delivery standard” requires knowing what not to do twice. Don’t reduce the example to a successful tool call and a few terminal lines, with no way to verify the result. Don’t build a public stand-in for the entire product that already requires accounts, market data, queues, a vector database and background services. A self-contained workflow at least needs **a task with an owner, permitted evidence, an outcome that can be judged, and an artifact that can be retrieved again**. Everything else can wait unless it changes that workflow.

The [recoverable research project workshop](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-research-project-workshop) goes further: readers can import materials and keep managing tasks and past reports. Only then do project boundaries, task identity and resumption earn their place. Later, the open project acquired an independent Agent CLI and a research workspace. **There are two entrances because readers have two different jobs, not because the runtime became more abstract.** One group wants to inspect the loop, tools and MCP; another wants to deliver and reopen a research result. The [versioned two-entry-point notes](https://github.com/hpoenixf/open-etf-agent/blob/v1.1.7/docs/handoffs/v1.1.7-agent-cli.md) show that sharing one implementation need not mean shipping two engines.

I would keep this order next time: complete one small user outcome, then extract what multiple real workflows actually share. The previous project's feature matrix is not the next project's roadmap. **Open sourcing should make the scope of verification clear, not simply maximize the feature count.**

## 3. What can travel with you is more than code

First distinguish two kinds of code. One describes how to connect in this environment: an account configuration, where the original deployment obtains materials, or how scheduled work is hosted. Those details generally stay with the deployment. The other describes what must not change in a different environment: unauthorized data must not influence a judgment, a cache must not become original evidence, and one unconfirmed delivery must not turn into a second send. Those are the things to accumulate for the next build.

![Carry independently verifiable assets across the boundary; leave bindings that only make sense in the original environment.](../../visuals/en/private-to-open-agent-rebuild-retrospective/02-carry-boundary.svg)

**First, domain meaning.** Before comparing funds, establish the share class, date, currency and denominator of each fee rather than lining up two columns with similar names. Incomplete evidence can yield a legitimate partial result: we can compare management fees, but we cannot rank returns without a common cutoff. For customer support the comparable conditions might instead be policy version, order state and refund eligibility. For procurement they might be tax, quote validity and delivery scope. What travels is not a specific domain rule but the habit of making **the object, time, conditions for comparison and treatment of missing evidence** independently checkable.

**Second, delivery contracts.** A task, a report and a delivery attempt do not share an identity. Refreshing the page should recover the original task. Revising the report should produce an identifiable revision. A report being saved and a message being delivered are separate facts. When a user asks to stop, the system should not pretend that actions already performed never happened. A product can replace the whole stack and either preserve these commitments or explicitly change them. An adapter should never change them silently.

**Third, counterexamples and evidence.** A report relying on a document published after its cutoff shows that good citations can still support the wrong answer. An interrupted tool invocation with an unknown effect shows why you should not fill the gap with an automatic rerun. Bring such cases into the next implementation using public or synthetic inputs, not original conversations, private reports or real accounts. Carry the precise condition that caused the error and the check that shows the new implementation avoids it.

**Fourth, a runnable handoff.** The next maintainer does not start in the author's development directory and cannot read their environment variables by intuition. A pinned version, runnable sample, location of the original result and a way to repeat the verification should form one path someone else can follow. Even a small offline entry point with few dependencies shows what the public project delivers better than four screenshots nobody can reproduce.

These are not four new repositories or an argument for turning everything into a platform. Keep a one-off domain rule near its business code. Leave a vendor-specific backoff policy in the adapter. A short synthetic example that is actually shared needs only a file and a note. Making assets retrievable for the next build does not require predicting every future use of them.

## 4. Separate reasons for change, not pieces of a monolith

In private use the immediate problem was advancing the work: what happens if the model stalls, where do we get missing evidence, how does the report continue, and when should it stop? In the open implementation, changing the system became a problem in its own right. Why should replacing the model also alter the workspace's save behavior? Why should swapping mail providers require regenerating the report? Those questions test the architecture more directly than asking whether modules have their own folders.

The [four-layer article](https://hpoenixf.com/fundlix-article/en/articles/agent-independent-evolution-panorama) separates changes to model, harness, orchestration and business rules. The [six-layer application panorama](https://hpoenixf.com/fundlix-article/en/articles/agent-from-four-to-six-layers) gives client interaction and evidence their own responsibilities. The important point here is not the number. If a user can reopen a report from their phone without the original browser, task identity did not belong to that browser. If references still resolve to the same evidence after a retrieval swap, source history did not belong to the vector index. If a budget runs out but the agent can deliver a report explicitly limited to verified evidence, business acceptance does not depend entirely on whether the model has one more call.

Consider changing the morning brief. If the contents do not change, moving from email to corporate messaging normally affects delivery alone. Move the brief earlier, however, and an announcement that existed before the old cutoff may not yet exist before the new one. The service moved the trigger, but the domain has to redefine which evidence qualifies. Good separation does not mean the layers never affect each other. **It means explaining the effect when it exists and avoiding changes where it does not.** A new email provider does not call for a new report; an earlier cutoff that changes the facts is not just configuration.

Persistence also crosses responsibilities. Indexes, reports, leases and email receipts can share one PostgreSQL instance initially, but they should not inherit a single migration or recovery policy. You can rebuild an index from permitted originals. You cannot recover the final report by making the same model request again. A lease determines who may write. An email receipt sometimes requires checking the original provider. **A monolith can have clear ownership; multiple services can still share a muddle of facts.**

Next time I would start with a deployment I can run easily: an application with a clear storage interface and independent tests of execution paths and business rules. Share task and evidence contracts when a second entrance appears; define who triggers and who executes when background work arrives; add processes or services only when real load calls for isolation. The technologies are replaceable along the boundaries, but the layers do not dictate how many deployment units to create. The asset worth keeping is a way to reason from change and failure, not the boxes on the diagram.

## 5. The most valuable lessons tell us which roads not to take twice

Some earlier implementations were sensible, low-cost ways to take the first step. The risk came when we forgot their assumptions and asked them to carry more work. Three lessons belong on the next project's desk.

### Use compatibility as a bridge, not a destination

When moving from synchronous SQLite calls to PostgreSQL, an obvious bridge was to have a worker make the network calls while the main thread waited synchronously to preserve the old calling contract. That narrowed the change, but the main thread still waited. An isolated demo might not reveal the drawback. Under real lock contention, a waiting write could delay an unrelated read. The answer was not to add a few `async` keywords; it was to redraw the transaction and settlement boundaries.

For the open [v1.1.17 release](https://github.com/hpoenixf/open-etf-agent/releases/tag/v1.1.17), verification on a core PostgreSQL path held a genuine write lock and issued an unrelated read through the same web process. **The second request recovered history before the lock was released.** That distinguished a waiting database operation from a frozen event loop. Further checks still had to show that the original result could be read and that uncertain actions were not replayed. None of this means every single-host SQLite prototype needs replacing, or that evidence for an open core path proves a privately hosted scheduler cutover. See the [fixed-version acceptance evidence](https://github.com/hpoenixf/open-etf-agent/blob/v1.1.17/docs/handoffs/v1.1.17-typescript-postgres.md).

### Do not mistake traces for authoritative outcomes

Logs often say that the model finished, the tool returned, or an email was about to go out. They answer questions about observations, not the commitments the user cares about. A model's final sentence does not mean the report is saved; a tool result can contain a refusal; an HTTP timeout does not prove the provider received nothing. With more status lines, it is tempting to infer that a task “probably succeeded.” What the system needs is **which record can establish a fact, and who owns uncertainty**.

Take an email: the report is readable, but its delivery receipt is lost on restart. Keep the report readable, mark delivery as unknown, and try the original provider to reconcile it. If that provider cannot verify what happened, do not silently resend via a different provider. A later, legitimate scheduled run should still proceed; uncertainty about an old attempt does not have to freeze all future work. Retaining this counterexample in tests does more than prevent regression. It reminds the next maintainer that the state protects users against a second unintended action.

### Speed does not mean releasing every change separately

Frequent releases had early value: every step gave us something to compare or roll back to. But once a user task crosses entry points, storage and recovery, splitting it into ten releases by module does not let the user finish sooner. It makes it harder to tell which set works together. **Independent commits, immediate backups and deployments need not have one cadence.** Preserve recoverable increments early. Release an independently verifiable outcome to users. For deployment, verify hosted state, migrations, restart and rollback separately rather than treating a tag as proof of production.

An old branch and the evidence it contains are not the same asset. Retire work superseded by main with a verified recovery path. Migrate or archive unique behavior first. Keep compatibility only while old clients, historical results or in-flight work still need it, not until everyone has forgotten why it exists. A slower migration that actually retires the old mechanism can accomplish more than permanent dual operation.

![Three failure checks turn a migration into observable evidence, rather than just showing the new code starts.](../../visuals/en/private-to-open-agent-rebuild-retrospective/03-proof-under-failure.svg)

## 6. Principles, specs, decision records and evaluation pass a baton

If I can keep either the specs or the principles, which do I choose? Neither alone does the job. **Principles guide the choice between plausible options. A spec fixes the user outcome this change promises. Counterexamples push the promise to its limits. Evaluation shows whether another implementation actually does better.** Take away one of those, and we are likely left with a polished summary instead of a usable method.

Suppose the next product adds a weekday morning brief to on-demand answers. Rather than copying every principle into acceptance criteria, use them to ask who may start work, whether it may send externally, and which facts are authoritative. The spec need not decide up front on a queue, middleware or graph database. Start with falsifiable commitments: one legitimate trigger leads to one identifiable original result; saving and sending are confirmed separately; if an external receipt is unknown, restarting does not silently resend; a subsequent legitimate trigger can still start. Add one sample for each bad timing case. Now competing implementations can be compared against the same promise. See [the relationship between specs and engineering evidence](https://hpoenixf.com/fundlix-article/en/articles/026-agent-spec-evidence-workflow).

A short **decision record** connects the pieces. Why did we stop short of another reasonable design? Which assumption would make us reconsider? For example: “With one worker, local persistence meets the known recovery need; when moving to multi-host concurrency, verify that the old ownership assumption actually fails before switching to cross-instance transactions.” That preserves more knowledge than “standardize on database X later.” If the concurrency never materializes, a maintainer need not keep a mechanism that has not earned its cost.

Evaluation separates three questions. **Contract verification** establishes the floor: test authorization isolation, readback after restart and no replay after unknown effects with stable fixtures and, where appropriate, a real database. **Controlled comparison** isolates a change: hold the research question, reference material and tool permissions fixed while comparing two models or two harnesses. **Native product evaluation** asks what users receive on each product's normal path; entrance and defaults can differ, but the overall difference cannot be ascribed to one layer. “The new version is better” is incomplete without saying which question and which denominator.

To change both model and harness, I'd keep the original combination and add model-only, harness-only and both-changed runs. If one group cannot use the same evidence, disclose the capability gap instead of burying it in an aggregate score. Conversely, fixing a path or adding a cold-read test does not require a costly full live research evaluation. **Evaluation should help make a choice, not tax every change identically.** Keep the older solution if the evidence does not justify replacing it.

Documentation and tests should also be allowed to retire. Preserve stable behavior in checks that can genuinely fail; keep the entry point, decisive reason and scope in documentation. No need to duplicate nearly identical evidence on every release. A precise path from a conclusion to a fixed version and original result is easier to maintain than a sprawling directory nobody can interpret.

![Principles, contracts, counterexamples and evaluation form a decision loop; they are not copies of one another.](../../visuals/en/private-to-open-agent-rebuild-retrospective/04-learning-loop.svg)

## 7. Put each technology back into the failure it solves

I no longer ask whether our agent uses every database, cache, message queue, container and CI/CD tool on a checklist. You learn those technologies by knowing which part of a particular failure to change and what to leave alone.

A database answers what committed, who can write and what survives failure. A rebuildable cache answers whether we can read the same result faster; prove a cache purge does not lose the report, receipt or evidence before improving hit rate. A queue answers who gets the next work item and who may retry; it does not define how duplicate messages map to the same task. Container orchestration places processes and manages their lifecycle; it cannot tell you what to do with an email that may have gone out without a receipt.

Git and CI/CD belong to one full workflow too: turn the exact code carrying a fix into a verifiable artifact; leave the author's source directory and actually run the unpacked entry point; reopen an older result in an authorized environment; and explain how rollback preserves facts after the new version has generated state. A pinned installation test can show readers they do not need a private directory or dev dependencies, not that the model writes better. A successful deployment workflow shows the publisher worked, not that production timers, accounts and outbound configuration switched.

So my second version would not be “now add Redis, Kafka and Kubernetes.” I would run several failure exercises around one research task: make the source stale, delay a worker, disconnect the browser, lose a delivery receipt, or unpack and run without the original machine. Once a real bottleneck exists, compare adding a component with fixing the existing boundary. Even with a single host at the end, what we learned about causality and retirement still matters.

## 8. Next time, start with a handoff contract

If I build an agent in another field tomorrow, I would do the groundwork in three rounds rather than using the old module schedule.

**Round one: complete one piece of real work.** Pick a result someone needs to take away and retrieve later. Use public or synthetic permitted materials for one success case and one meaningful counterexample. Distinguish identity, permissions, report and side effects. There may be only one process and no memory or queue at first. “The model generated some text” is not delivery.

**Round two: make one real change and demonstrate that the boundaries help.** Pick a change with a concrete benefit: reopen the task on mobile, replace retrieval or move to a database that allows independent concurrent reads and writes. Freeze the same business objective and compare results under normal and failed conditions. Say where the old behavior survived and where an explicit upgrade was necessary. While you can still read old results, document recovery costs and rollback conditions instead of relying on accidental compatibility.

**Round three: leave your environment and hand the work to somebody else.** Provide a pinned version, an entry point that does not need your accounts, examples people can break themselves, and an honest statement of the verified scope. Watch where they get stuck, not just whether they say they liked it. If they can independently open the result, check its evidence and explain a failure, the architecture finally exists outside its author's head.

![Three rounds for the next build: deliver first, replace and verify second, then hand off to somebody new.](../../visuals/en/private-to-open-agent-rebuild-retrospective/05-next-build.svg)

Going from private to open did not make the original project less important. It made the problems real: a source might not arrive, the model might not finish, and sometimes we could not tell whether an effect happened. The open version did the other half: it extracted judgments that people had been making by hand, replaced the inputs with ones we could share, and let other people verify them. Failures in unfamiliar environments then showed which local assumptions were not universal.

The migration produced two things worth keeping. **One is an implementation another person can run; the other is engineering judgment that remains useful after that implementation is replaced.** Code gets people started. Specs tell them what the product promised. Counterexamples show what failures cost. Evaluation gives them grounds to change their mind. The next product need not look like this one, but we need not trip on the same step.
