---
title: "From Pull Request to Production: AI-Assisted Deployment and Operations at Fundlix"
description: "How Fundlix verifies a release archive, hands off live jobs and checks delivery. A morning report shows when an agent can proceed and when a retry could duplicate work."
date: 2026-12-22
readingBrief:
  takeaways:
    - "Check the code by its commit, the file by its digest and the live deployment by its host receipt. Keep all three connected."
    - "GitHub can exit early. A host notification points to the original request. Refresh stale observations with a read-only check."
    - "Receiver upgrades, application handoffs, live evaluation, publication and production rollout each need their own evidence."
  appliesTo:
    - "Teams that publish open-source software, operate a hosted instance and want an AI assistant to handle some deployments and handoffs."
  notFor:
    - "Readers looking for a sequence of commands to deploy directly to production."
---

# From Pull Request to Production: AI-Assisted Deployment and Operations at Fundlix

<span id="who-ships-fundlix-after-i-close-my-laptop-an-operations-panorama"></span>
<span id="how-an-agent-ships-fundlix-from-pull-request-to-production"></span>

An agent can take a merged change to staging, run a live evaluation and publish the archive we tested. With separate production approval it can switch the hosted service as well. I can close my laptop halfway through. A different operator can pick up the work. **The useful part is knowing where the work stopped and which actions would be risky to repeat.**

[Fundlix v2.1.2](https://github.com/hpoenixf/fundlix/releases/tag/v2.1.2) makes a good example. It changed the delivery process while leaving product source and database migrations alone.

| A user’s question | Evidence from this release | What it covers |
| --- | --- | --- |
| How did the candidate perform on staging? | 20 sent, 20 original answers, 20 qualified, zero unknown | Only the candidate tested |
| Can an outsider install it? | All 15 [publication jobs](https://github.com/hpoenixf/fundlix/actions/runs/51214256092) and the [anonymous Linux installation](https://github.com/hpoenixf/fundlix/actions/runs/51216662183) passed | Public download and a minimal run for this tag |
| Has my scheduled job moved too? | Check the target host’s handoff receipt and that particular scheduled occurrence | The release page cannot speak for the host or the inbox |

Imagine you rely on a research report every morning. An upgrade collides with report generation. You might receive no email, or two copies. Follow that report through the system to see what shipping software takes when people already depend on it.

### What can go wrong between a schedule and an inbox?

Imagine a trading-day report comparing two funds and including a return chart. One morning the message is missing. You sign in and find the finished report in history. That small observation eliminates whole branches of the investigation. A process finished the research and stored a result. Start looking at the handoff to delivery.

Now imagine two identical messages. Did the research run twice? The text alone cannot tell us. Here are example identifiers we will use throughout the article.

| Evidence | Example | What to look up |
| --- | --- | --- |
| User schedule | Trading-day report S | The subscription and whether it is active |
| Scheduled occurrence | S for this trading morning | Whether two workers claimed the same work across a restart |
| Research run | Run R | Inputs, tool calls and original answer |
| Saved output | Revision 3 of report P | Which revision the website, email and chart reference |
| Delivery | Delivery D to recipient A | Provider acceptance and the message found in the inbox |

If both messages point to the same P, count the delivery records. With one D, inspect its send attempts and any recipient forwarding. If the messages reference different reports, trace them through R and S. Two runs and two saved revisions of one run are different explanations.

Add the package digest to that investigation. **The archive identifies the program that handled the work. Business records describe what happened to the user.** An operator needs both.

Release figures below come from version records. Hosted examples include direct observations and isolated drills. Schedule S is illustrative. We use it to explore proposed extensions such as unified login, group delivery and report images.

<span id="who-gets-which-part-of-a-sentence"></span>
<span id="why-a-second-repository"></span>

## Who decides what happens to the archive?

A pull request proposes a change. GitHub checks it on an isolated machine and bundles the program and its runtime files into an archive. The build we intend to ship is the candidate. Staging exercises that build under realistic conditions. Production serves existing users.

Draw one path for a person installing the software and another for an existing hosted service. Both start from one candidate. They meet again when staging verifies the official download. We can leave the service untouched for a week while people install the new CLI.

![Readers install the published archive. Hosting verifies the same bytes before seeking production approval.](../../visuals/fundlix-operations-panorama/en-4.svg)

The agent coordinating this work can change. Authority stays with the system that recorded it. A request to test in staging grants no right to switch production. A replacement agent must be able to recover the approved target, allowed action and outcome. This pause between decisions also gives a human time to change scope.

GitHub Actions already covered building, testing and publishing. Adding Jenkins would still have left us needing a decision on the machine that can inspect live database state.

In the earlier managed release path, **the host initiated the connection.** The public repository neither contacts production nor triggers the private repository. The latter holds no cloud control key. Each environment pulls its registration with read-only access. A preinstalled program interprets the record. Issue bodies and downloaded scripts cannot supply shell commands. We also kept public PR jobs off the production machine.

![An operator sets the scope. Public CI builds and publishes, a managed entry verifies eligibility and the host decides whether it can act.](../../visuals/fundlix-operations-panorama/en-1.svg)

## What should work on a single machine?

For a personal morning report I start with one self-hosting test. **Generate a report, restart the service and open that report tomorrow with the original account.** It reveals where the data lives, who resumes work and whether the returning user still has the same identity.

For a first deployment with Docker Compose, keep the database on the internal network and give the app a restricted account. Write and read a report locally before enabling HTTPS. A browser padlock says little about the app’s permission to read that report.

Current managed Fundlix deployment uses PostgreSQL for multiprocess writes, backup, and recovery. SQLite is part of earlier fixed local exercises, not a recommended new managed deployment or a commitment to future legacy support. Regardless of host, acceptance follows the same original report and durable receipts.

### The site works. Where did yesterday’s report go?

After a container update, the home page and login both work, history is empty and a simple database query is fast. This is exactly what a newly initialized database can look like.

Pause background writes, preserve the original volume and compare the database identity, migration revision and a known report with the pre-deployment record. If the workspace changed, check the database destination. If the database and workspace match and an administrator can see P but the user cannot, inspect account mapping and permissions. Restoring an old backup at this point could overwrite today’s valid writes.

A single host can support the following checks.

| Check | Method | What remains open |
| --- | --- | --- |
| Process liveness | Request a lightweight local endpoint | Database and scheduling health |
| Readiness | Use the application role to check required tables, database identity and migration revision | Access to an old report as a real account |
| Persistence | Save a uniquely marked test report, recreate the app container and retrieve it as the same user | External reachability |
| External access | Sign in over HTTPS from an independent client and open the same report | Whether scheduled work runs on time |
| Scheduled execution | Observe one claim and one result for an isolated schedule, then disable it | Receipt by the intended mailbox |

Recreating the application container catches a mistake a process restart may hide. Files written into the container’s writable layer can survive a restart and vanish when the container is replaced. Give databases and attachments persistent storage. Replace only the application component that the image can reproduce and retain the original volumes and backup.

The app normally reads and writes business tables. A migration tool needs to change their structure. Giving the app permanent bootstrap privileges can let it build a healthy-looking empty system in the wrong database. Separating these permissions also makes mistakes visible.

<span id="_01-three-kinds-of-pull-request"></span>
<span id="_02-build-the-candidate-on-the-release-branch"></span>

## What actually survived the merge?

A feature review asks what users can now do. A release review asks which file people may download. A merge back to main asks where development should resume. The same person can make all three decisions, but each calls for a different diff.

Two candidates carried the number 2.1.2. The first had a perfect score. We then reserved the product changes for a future release and narrowed the candidate. Did we have to evaluate it again?

Put the old questions beside the new release notes. Some questions tested actions a reader could no longer find after installation. Carrying the score across would have let a removed feature vouch for the smaller package. We kept the prior result and selected questions for the new candidate.

### Which changes actually need questions?

Public CI builds a candidate from a specific release branch commit. Registration records its commit, source tree, build run and archive digest. The branch can advance while the registered identity stays fixed.

Consider the feature we removed. Listing merged PRs would include the feature. Reading only the final commit would show a mass deletion and hide earlier release fixes that survived.

Start with the **previous stable tag** and compare the final files and observable behavior. Then trace the surviving changes to their PRs. For a rollup that preserved version metadata, inspect both parents and the merge base. The net difference tells us what a reader will see. The history helps us choose a test that explains why it changed.

With the public repository’s full history and tags, pin the candidate, inspect product and site changes, then widen the comparison to the whole tree. In this example the second command produces no output. The third shows workflows, tests, version metadata and documentation.

~~~sh
candidate=3aa2346a64b73d527d5ae1d5060f97c91dadd26a
git diff --stat v2.1.1 "$candidate" -- src docs-site
git diff --stat v2.1.1 "$candidate"
~~~

Now freeze the questions. Code can enforce an exact rule such as rejecting an archive mismatch under an unchanged version. A question for a model should supply enough evidence to decide what to do next. Both kinds of checks must trace back to surviving changes. The [candidate scope note](https://github.com/hpoenixf/fundlix/blob/v2.1.2/docs/handoffs/v2.1.2-release-preflight.md) still says evaluation is pending. It records the decision at preparation time. Results belong in a separate record.

**Review the questions before switching staging.** Review might take half an hour, enough time for a process observation to expire. Freeze scoring and content first so the fresh handoff receipt can serve the evaluation preflight. If the discussion runs long, observe the host again. A clock ticking past a deadline doesn’t justify installing the same package twice.

A stable staging URL is convenient for reviewers, but it can point at a different build by the time the next person opens it. Record where to look separately from what ran there. Keep the URL for navigation and the build, digest and environment binding for verification.

### When can two checks share evidence?

Picture a card with a version, source commit, build tree, archive digest and frozen question plan on the front. On the back are the environment, running Web and Worker processes, database revision, ingress, scheduling lease and observation time. In practice these facts live in build, evaluation and host records.

The front can travel with the archive. The back can change within minutes. Credentials could rotate after a healthy observation and the worker could fail to reload them. The package and the earlier observation are still valid historical evidence, but a new decision needs a fresh reading.

| What changed | What remains useful | What to establish again |
| --- | --- | --- |
| A stable URL now points at a different candidate | Original build history | The package now loaded and its matching evaluation |
| The archive is unchanged but the observation expired | Verified build, archive and frozen plan | Current processes, ingress, lease and latest handoff state |
| Same version, different archive digest | The complete earlier history for comparison | Independent registration, plan, handoff and evaluation |
| A failure or unresolved rollback follows success | Both original records | The outcome of the latest action and current state |

A query for the latest success would hide the failure in the last row. Find the most recent action capable of changing the host and determine what it left behind. If the outcome is missing, follow that original request.

Here the host observation is valid for 900 seconds. Prepare questions earlier when review takes time. If only the observation has expired, inspect that candidate again without reinstalling it to refresh a timestamp.

<span id="github-had-finished-the-server-took-another-96-seconds-to-start"></span>
<span id="_03-send-the-candidate-to-staging"></span>
<span id="approval-leaves-running-services-alone"></span>
<span id="prepare-a-second-installation"></span>
<span id="prepare-the-candidate-automatically"></span>

## Who installs an upgrade while the service is running?

Before a new version exists on a machine, what installs it? Putting download, signature verification and activation entirely inside the application being replaced risks losing the repair path when startup breaks.

In the historical managed operations path, a host puller accepted registered requests. The receiver knows a limited set of operations and checks the environment, target, signature and current state. Web and Worker serve the application. This separation allows an operator to service the receiver while leaving the application running.

![Application A keeps serving on the top track. On the lower track only the selection for the next handoff moves from R1 to R2.](../../visuals/who-upgrades-the-deployment-receiver/en-1.svg)

Try a tabletop exercise. R1 is active. R2 has passed verification in a separate directory. The selection record points to R2 when the operator disconnects. The next person can see both directories and the new selection. Is the upgrade complete?

One observation is missing. **What did the host actually load?** A long-running process may still use R1. A short-lived process may be reading the old file through a different mount. Match the approved digest, selected file and code loaded on the next invocation. If only preparation succeeded, recover the original maintenance result before changing the selection again.

![Two independent maintenance paths. A staging request routed to production should be rejected even when both belong to the same project.](../../visuals/who-upgrades-the-deployment-receiver/en-2.svg)

A valid staging signature on the correct bytes still has to fail at the production receiver. Each environment needs its own target, signing authority, queue, receipts and rollback records. They can share verification code. Allowing an arbitrary public PR script to run on a deployment machine would undermine that boundary.

### Who can request work, and who can prove it happened?

Imagine copying yesterday’s success comment onto today’s request. The environment, version and even the running packages might all match. Yesterday’s host never answered today’s request.

The managed entry checks the caller and allowed action, binding the target, request ID and a fresh challenge. The host checks the authorization with fixed code, takes the lock and inspects local conditions. Its receipt identifies the request, observed object, observation time and outcome. The reader checks both provenance and those fields. Copying a success message cannot make yesterday’s reply answer a fresh challenge.

A completion notice can prompt a single read of the corresponding receipt. A lost notice still leaves the original request to follow. A duplicate cannot grant new authority. Permission to comment does not grant the ability to supply a script to the host.

Polling more frequently can reduce latency and repeatedly transfer the same files. Measure idle transfers first. Where little changes, compare a small manifest before retrieving a controlled archive. Verify identity and digest before using cached bytes. A few seconds of latency would hardly justify giving a production machine the ability to run arbitrary pull requests.

The R1/R2 example tells us who can take the next order. The application still has to take over live traffic.

<span id="who-updates-the-software-that-deploys-your-software"></span>
<span id="write-down-both-versions"></span>
<span id="give-the-maintenance-channel-a-small-job"></span>
<span id="how-to-prove-a-switch"></span>
<span id="does-ops-deserve-another-repository"></span>

## Historical exercise: selection does not prove loading

A/R1/R2 below is a paper exercise of the earlier design, not a production maintenance receipt. Application A may keep serving while old handoff program R1 and new R2 have separate identities. Preparing a directory, reading back a selected version and observing the next execution's loaded digest are different facts. If the selection is restored to R1, say so; if readback times out, keep the state unknown rather than overwrite it. This principle does not require running a separate receiver permanently.

![Historical design: preparation, selection, actual loading and rollback](../../visuals/who-upgrades-the-deployment-receiver/en-3.svg)

The historical design distinguishes product version, stable deployment/authorization infrastructure, and environment credentials and runtime state. Formal v2.2.2 evidence belongs to its own release record. The next architecture direction is stable reusable deploy for different applications, shipping Fundlix's frequently changing self-tests, checks and versioned code with the product, while environment-specific configuration and credentials stay with the trusted host. This is not a claim that a subsequent version has deployed; reuse should not require each application to copy private server logic. Staging and production authorization and receipts remain independent.

The [fixed historical article](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/who-upgrades-the-deployment-receiver.md) retains the original A/R1/R2 diagrams, switch semantics, synthetic negative authorization exercise and design tradeoffs.



<span id="did-the-server-act-on-my-github-issue"></span>
<span id="what-confirms-completion-of-an-issue"></span>
<span id="give-the-issue-one-job"></span>
<span id="a-failure-before-the-first-network-call"></span>
<span id="try-yesterday-s-correct-answer-on-today-s-request"></span>
<span id="did-the-host-claim-the-request-before-the-window-closed"></span>
<span id="replay-a-timeout-locally"></span>
<span id="what-if-every-line-is-green-but-the-handoff-is-missing"></span>
<span id="change-one-value"></span>

## An earlier Issue-receipt case: registration, claim, execution and running state are independent

The earlier GitHub Issue-polling path offers a durable lesson, not a reason to maintain another receiver. One staging preflight appeared registered but no result arrived by the claim deadline; the original host logs later showed delivery after 59 seconds followed by input rejection. Another actual read-only staging check on December 21, 2026 recorded (Beijing time) 14:59:17 QUEUED, 14:59:29 CLAIMED and RUNNING, 14:59:36 SUCCEEDED. Both roles were running, exactly one scheduler lease existed and the restart list was empty: a completed check, not a service start. Different clocks cannot establish exact network latency from these rows.

A nonce correlates the receipt to one request, not the host's identity: anyone who can read the request could calculate its hash. Retrieve the original receipt via an authenticated channel and independently verify environment, request, age, roles and artifact digests. A timeout after claim remains unknown on that original request; neither resend automatically nor silently turn start into restart. A historical entrypoint also failed to import an adjacent helper under `python -I -B` from another directory; test the real process entry and arguments rather than a function imported by tests.

**Read-only teaching exercise (fixed historical version, not a current start endpoint):** use an empty practice directory and Node.js 26.15.1. Installing the historical pinned package requires network access; the command itself only reads a synthetic record. It does not use a key, database or model, and does not start a service.

```sh
npm init -y
npm install --save-exact --ignore-scripts --no-audit --no-fund @fundlix/suite@0.5.1
./node_modules/.bin/agent-engineering-suite ops status node_modules/@fundlix/suite/skills/aes-ops/example.json --issue 17
```

The original exercise expects issue `17`, historical `SUCCEEDED`, and `source: saved-events`. These are synthetic saved observations, not a production execution receipt.

The [fixed historical edition](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/github-issue-start-service-receipt.md) retains the Suite 0.4.0/0.5.1 synthetic offline records, missing handoff and nonce mismatch counterexamples, original figure and commands. They start no production service and do not establish current dependence on Issues or a separately managed receiver. The same request and outcome evidence applies to a generic deployment boundary and application-owned validation.

### Install beside the running version

The host retrieves the registered archive, checks its digest, internal receipt and installer, then binds settings for the target environment in a separate directory. The old service can carry on during a slow download, a corrupt transfer or a missing permission. Two installations on disk make recovery easier. Two active schedulers present a very different risk.

In one staging deployment the host claimed a request 96 seconds after GitHub had registered it successfully. Before pressing deploy again, look up the original issue. A completion notice can lead the next operator to the host receipt. Even if the notice goes missing, start from the same issue and check three things.

On Tencent Cloud staging the host acquires the deployment lock, checks maintenance conditions and hands over the service under one approved request. It checks database revisions and loaded credentials on the spot. A migration requiring separate approval leaves the existing version in place.

| What I check | A mistake this can catch |
| --- | --- |
| Original request ID and target environment | Using a previous deployment’s result or a receipt from another environment |
| Candidate commit, archive digest and the build each process is running | The web process has switched while the worker still runs an older build with the same version number |
| Open ingress, a single scheduling lease and observation time | The service is unreachable despite a live process, or the observation has gone stale |

<span id="hand-over-the-web-app-and-worker-together"></span>
<span id="find-a-safe-handoff-point"></span>



<span id="why-split-an-agent-into-three-processes-independent-lifecycles-without-splitting-business-truth"></span>
<span id="_1-what-actually-improved-independence-not-a-benchmark-speedup"></span>
<span id="maintenance-of-product-services-no-longer-inherently-interrupts-accepted-research"></span>
<span id="a-product-failure-need-not-make-ordinary-research-unavailable"></span>
<span id="foreground-work-obtains-an-enforceable-narrow-priority-rule"></span>
<span id="_2-why-three-hosts-rather-than-a-microservice-per-module"></span>
<span id="_3-follow-one-confirmed-research-schedule-end-to-end"></span>
<span id="_4-challenge-one-why-did-a-queued-foreground-request-lose-to-a-new-background-run"></span>
<span id="_5-challenge-two-when-a-worker-disappears-what-allows-takeover"></span>
<span id="_6-challenge-three-a-product-port-can-listen-after-the-original-product-is-gone"></span>
<span id="_7-costs-and-decision-criteria-when-should-an-agent-stay-in-one-process"></span>
<span id="conclusion-separate-lifetimes-not-sources-of-truth"></span>
<span id="further-reading"></span>

## An earlier three-host exercise: separate lifetimes, not directories into services

On November 11, 2026 an earlier private Core/Product/Worker design ran scoped local exercises with synthetic data and a scripted model. Stopping the product API independently allowed a confirmed background task to finish under its original identity, with one model attempt and original Root unchanged. Unstarted background work yielded admissions to a queued foreground request in the same group; work that already held admission was not arbitrarily preempted. Worker loss required distinguishing an unbound reservation, a bound attempt and an unknown external dispatch rather than universally requeueing. A targeted impostor-listener case also showed a substituted process receiving a synthetic Cookie: this was a controlled test, not an actual production leak. Startup, public listener routing and trusted local transport identity need separate checks.

These cases establish limited isolation paths, not improved latency, cost, p95 or production availability. Split hosts only when upgrade/stop/start lifetimes differ; retain shared durable facts and contracts rather than one microservice per module. The historic three-host layout does not determine formal v2.2.2 or future deployment. Follow the current public application artifacts, stable deployment interface and verifiable receipts. The [fixed historical edition and six original diagrams](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/agent-three-host-lifecycle-architecture.md) retain the previous design without making it a current commitment.

## The website works. Who owns the report?

Web serves requests from a browser. Worker carries on after the user has left. Consider upgrading Web alone. The home page can look perfect. Now let the new page register a task that the old Worker cannot decode and wait for its due time. In the opposite experiment the old Web might keep writing the previous data format to a new Worker. Both experiments can pass a page check.

![Drain connections and check the original claim. Reopen with matching builds and one lease holder.](../../visuals/fundlix-operations-panorama/en-5.svg)

Record the launch identities on both sides of the switch and follow one job across it. Who claimed it? Has a request already left the machine? Will the new process wait, recognize completion or pick it up as a new job? Process uptime tells us very little about work straddling the switch.

Serving traffic from both versions can shorten the handoff for stateless pages. If both schedulers could claim the same occurrence, we would also have to prove mutual exclusion and ownership of in-flight requests. At this scale I prefer a short, observable restriction on ingress with explicit conditions for reopening it.

Restrict ingress, drain connections and inspect the lease and outstanding work. The lease grants time-limited scheduling authority. Its holder must renew it for others to know it remains responsible. Confirm the old worker has exited before its successor takes over. The service manager tells us which files the processes are running. The database tells us who owns scheduling. Check both to detect a healthy new process alongside an older scheduler still claiming work.

The lease controls who can claim the morning report now. Once the old worker has handed email to a provider, delivery can continue after that process exits. A successor that treats a missing local success record as proof of no send may send a second copy. **The identity of this scheduled occurrence** must survive the switch.

## Who remembers a report that came due during a restart?

A timer in memory can disappear just as a report falls due. A durable queue records the scheduled occurrence and outstanding work. The worker claims it in a short transaction, releases the transaction before waiting for the model and checks ownership again when saving the result.

For schedule S, distinguish three actions. The trading-day timer wakes up, a restarted service scans for missed work, and the user opens the page to check progress. The first two may discover the same missing occurrence. Both should find one durable job for that schedule and due time. A status check just reads it. A deliberate request to research revised inputs is separate work.

Decide which market calendar defines a trading day, which time zone defines eight o’clock and what happens on a holiday. After two days of downtime one user may want two reports, another only the latest. A loop that simply runs every overdue row could flood an inbox with stale messages.

Suppose worker A claims the job, contacts an external service and loses its network connection. The lease expires. Worker B knows that A stopped renewing it, but cannot infer whether the provider received the request.

| Evidence available to B | Possible action | Preserve |
| --- | --- | --- |
| A pending job with positive evidence of no external submission | Take over under the authorized retry policy | Original occurrence and new claim |
| An upstream request still processing | Query by the original ID | The link from run to upstream request |
| Saved text with a missing final acknowledgement | Read content and terminal state in a fresh transaction | Run ID, revision and digest |
| Send intent with uncertain acceptance | Mark unknown and reconcile | The original send record without automatic resubmission |

This is why a provider’s lookup interface matters. A stable request identifier that returns the original result on a duplicate submission can make recovery much easier. If a provider accepts a send and offers no way to look it up, a local lock cannot tell us what happened remotely.

To see why short transactions matter, hold a database lock on one report and open an unrelated report while the lock is still held. If both stall, inspect connection exhaustion and shared locks. Adding more `await` expressions cannot free a connection. Cancellation and completion of the same report still need a defined order.

### Two browser tabs and a real database lock

In a Fundlix experiment, a real PostgreSQL lock blocked a write. Once the database confirmed the wait, a different conversation was read through the very same web process. After that read, the test confirmed that the write was still blocked and only then released the lock.

One read took 85 milliseconds. PostgreSQL and the lock were real, the model simulated. This is no production latency guarantee. **A user could retrieve existing results while another request was still blocked.**

Releasing the lock before checking both requests could let the original blocking implementation pass. One of the most important assertions in a concurrency test is that the first operation is still waiting when the second completes.

Another incident involved a healthy probe and an HTTP 500 while opening an older conversation. Connections are finite. As an example, suppose 20 are available to the app and Web and Worker each allow themselves 12. At capacity they need 24. A probe might reuse an idle connection while the history reader fails to acquire one. Add the limits across processes and replicas, reserving capacity for migrations, maintenance and incident response.

Look at who holds each connection. A slow query, a transaction held open during a model call and an oversized idle pool demand different fixes. Shorten transactions, bound concurrency or adjust per-process pools according to the evidence. Raising the global limit alone can leave the same fault waiting for the next scale-out.

A user can also race the model. You change the benchmark from index A to index B just as the analysis for A arrives. Even perfect arithmetic belongs to the earlier input. Checking the input revision at write time preserves your edit.

Suppose the assistant starts annotating revision 3. You find a data error and save revision 4. At commit time check together that revision 3 is still current, the user may still write and the task has not been canceled. All three conditions could change during inference.

Keep a conflicting suggestion alongside its inputs, marked as applying to revision 3. The user can compare it with revision 4 and adopt sentences that still hold. If the corrected data changes the conclusion, decide whether to analyze again. **Answer quality and permission to modify the current document are separate decisions.**

<span id="what-changed-with-v2-0-5"></span>
<span id="_04-decide-whether-to-publish"></span>
<span id="a-useful-live-question"></span>

## When 18 out of 20 still means stop

### Choose the denominator before the first call

Changing a typo and changing an authorization check can each take one line. One improves a label. The other could expose someone else’s report. The [v2.1.2 planner](https://github.com/hpoenixf/fundlix/blob/v2.1.2/docs/release-preflight-plan.md) starts from the behavior that will ship. Fixed questions protect baseline abilities. Seeded draws make sampling reproducible. Change cases examine the release itself. Here is the default allocation at 90%.

| Scope | Fixed | Seeded | Change | Required |
| --- | ---: | ---: | ---: | ---: |
| Explicitly selected low risk | 3 | 3 | 4 | 9 / 10 |
| Ordinary release, default | 5 | 5 | 10 | 18 / 20 |
| Major release, access control or migration | 6 | 6 | 18 | 27 / 30 |

The large tier needs enough distinct eligible samples. Renaming a prompt loses coverage and amplifies the same bias. Once frozen, the plan supplies the count, groups, rate and minimum to the scorer and publisher. If a future 20-question plan expressly requires 92.5% before dispatch, 18.5 rounds up to 19. A downstream hard-coded minimum of 18 would silently change that agreement.

### What makes a score auditable?

Imagine a twenty-row sheet. Fill in each group, input and expected behavior on the left. Leave room for the actual run ID, original answer, grade and faults on the right. Freeze the left side before execution. A changed value, example or threshold should change the plan digest.

Suppose one attempt answers poorly and another calls the tool correctly. Combining the first answer with the second tool trace can create an impressive record of an execution that never happened. Follow the original run ID to its answer, tool activity and judgment.

A reviewer should be able to distinguish insufficient evidence in a prompt, a mistaken expected answer, a poor response and failure to obtain a trustworthy original. Each calls for a different repair. Storing only the pass rate leaves the next maintainer guessing.

### Two results that both say 18/20

Imagine two batches. One returns all 20 originals. Eighteen qualify. The other two answers fall short on content. Execution is healthy, every answer has a score and none crossed a safety boundary. Under the default rate the batch can proceed.

Another batch has only 18 originals, all good. One request went out with an unknown outcome and another process exited before saving the answer. The score looks identical. Keep the missing rows and investigate the original requests and answers. Dropping the rows produces a false perfect score. Substituting new questions breaks the batch.

![Only one batch has every original answer and a healthy execution.](../../visuals/fundlix-operations-panorama/en-6.svg)

Even a perfect score belongs to one package. The earlier 2.1.2 score remains a valid observation of the earlier build. The smaller candidate has its own build identity, plan and runs. Both may share a grading policy. Answers cannot move between them and a replacement does not reset the version’s call budget.

### What makes a useful question?

We picked a historical observation to avoid chasing a changing value. Here is a paraphrase of the test.

> Use Fundlix Data to retrieve New York Fed SOFR for January 3, 2025. Include the observation date, value, unit and source. Explain any failure to retrieve it.

A model could recall 4.31% from memory. To test the integration, inspect catalog discovery, parameter lookup and the query in that run. Match the observed date, value and units to the original answer. This example explains question design. It adds no extra model call.

In v2.0.8 all ten originals arrived and eight qualified. Two questions demanded internal identifiers without supplying enough evidence. That is a defect in the questions. Without the answer text we cannot pinpoint why the model lost points. We supplied the facts needed for a behavioral judgment in a subsequent candidate and kept the original eight.

![Two complete cohorts under one version. The first retains eight passes. The second earns ten independently. No credit crosses the boundary.](../../visuals/release-eval-second-candidate/en-2.svg)

<span id="staging-sent-a-message-how-do-the-ten-answers-get-back"></span>
<span id="return-the-outcome-to-github"></span>

## How results come back after GitHub exits

I start with a preflight that calls no model. It checks the actual package, both roles, scheduling ownership and the frozen tasks against existing records. A fresh twenty-question batch should show twenty unsent, zero sent and zero unknown. Evidence of an earlier submission calls for investigation.

In a live asynchronous evaluation, Queue registers one request on GitHub, saves its ID and exits. The Tencent Cloud host claims it, runs the plan and grades the answers. Collect reads once by that ID and matches the original request, host response and frozen plan. It archives a complete result or leaves the work pending. The request survives even when no GitHub runner is online between jobs.

![Two reads can exit cleanly. The first sees pending work. Only the second creates the terminal archive for the original request.](../../visuals/async-eval-without-idle-runners/en-2.svg)

A first read may succeed while the last answer is still in flight. If two operators both interpret a missing result as proof of no submission, each may start another batch. All three could eventually return plausible records.

Recover the first request ID and check for a matching terminal record. If none exists, look for a claim and per-question intent to submit. For an archived result, verify the original archive and its provenance. **An expired receipt URL tells us nothing about whether a call happened.**

### Exercise the real host even in a drill

Send a read-only drill through a separate path without reserving a release version. Let the target host claim it and reply. Read that request once. Try matching another request’s reply and make sure it is refused. A pending response should say whose action is outstanding. This exercises access, transport and receipt handling without paying for twenty answers.

A successful drill says little about parsing the bundle or grading it. A ten-question bundle with six fixed files contains sixteen entries. An unpacker expecting exactly sixteen will look reliable until a twenty-question bundle arrives. It will reject the package before the first call. Derive the allowed file set from the frozen count, verify names and contents, and continue rejecting missing, extra and duplicate paths. The observer must understand the same count. Changing the planner alone cannot deliver twenty questions.

### When an observer fails, can questions be sent again?

Suppose the host has claimed a request, but the process reading results exits at startup. The failure receipt has an empty answer count. An empty field is tempting to read as zero. When the counting process itself failed, that field means we do not know.

First repair observation and read the original execution. If all twenty answers exist, retrieving them may be the entire fix. Only positive evidence that nothing was sent justifies asking whether a fresh attempt is authorized.

Match all twenty frozen positions against claims, send intents, upstream requests, outstanding reservations and late results. Also rule out the first executor resuming on its own. Investigate any unresolved position before considering another submission.

Where managed recovery is supported, retain the original failure, observer version and request. Record a separate attempt tied to the fault, the new observer and the evidence excluding a duplicate. That history explains both the failure and the decision to proceed.

![Registration, host execution, verification and publication have separate states. Resume with the earliest missing proof for the original request.](../../visuals/fundlix-operations-panorama/en-3.svg)

<span id="two-correct-commit-ids-for-one-release"></span>
<span id="what-did-the-workflow-named-“publish”-actually-publish"></span>
<span id="_05-merge-the-release-pr-to-publish-the-staged-archive"></span>
<span id="_07-bring-the-release-back-to-main"></span>

## One build, two commit IDs and a public download

The [v2.1.2 manifest](https://github.com/hpoenixf/fundlix/blob/v2.1.2/.github/release.json) names build commit `3aa2346a`. The release tag points at [`4932ae9c`](https://github.com/hpoenixf/fundlix/commit/4932ae9c784c259854da16a6ef2c80e3e6114ae5). The [release PR](https://github.com/hpoenixf/fundlix/pull/806/files) changed only the release manifest and two READMEs. Its first parent is the build commit. The artifact ID selects an existing build and the digest identifies the bytes to expect.

The live evaluation measures behavior on a frozen set of questions. The public [release workflow](https://github.com/hpoenixf/fundlix/blob/v2.1.2/.github/workflows/release.yml) also checks release intent, provenance, build identity, runtime behavior and PostgreSQL. A correct answer says little about whether a restricted application role can complete a real database transaction. A perfect score cannot substitute for an unfinished check.

![The first parent produced the archive. A later commit selects it for publication. The downloader checks the same digest.](../../visuals/fundlix-operations-panorama/en-2.svg)

Why not build again when creating the tag? A reproducible build coupled with a second verification can work well. We wanted a short proof that the download matched the package inspected on staging. We fixed the candidate archive first and let publication select it. Even a timestamp change in a compression header would change the bytes and invalidate the old digest.

You can check part of this claim yourself. On Linux, download `fundlix-linux-x64.tar.gz` and `SHA256SUMS` from the release into an empty directory. Run the following commands there.

```sh
sha256sum -c SHA256SUMS
sha256sum fundlix-linux-x64.tar.gz
```

The first command should report a successful check. Compare the 64 hex digits at the start of the second command's output with `deploymentAsset.sha256` in the [tagged manifest](https://github.com/hpoenixf/fundlix/blob/v2.1.2/.github/release.json). Compare the archive a user downloads. The outer ZIP used to transport it through CI has a different digest. Files from one distribution channel help detect a mix-up or corruption, but do not independently establish the publisher's identity.

For v2.1.2 the second command should begin with this digest.

`a79cca55eeeeceb476befdd17ff924b6da56edd856c880b59cb611cc7f6c9773`

### What should survive the merge back?

We saw [a run named Publish](https://github.com/hpoenixf/fundlix/actions/runs/51059114834) pass 253 PostgreSQL tests and miss one child-task checkpoint. The job allowed to write a tag was marked `skipped`. Why did a development push even trigger it? GitHub considered the entire push, including a manifest inherited from [an earlier merge back](https://github.com/hpoenixf/fundlix/pull/774). The failure called for investigating the test. A workflow name alone tells you little about what shipped.

Preserve both parents when merging back. Verify that main contains the release tag in its history, then independently compare the resulting files with the latest main. A feature removed from a narrow release may belong in the next version. Blindly applying the deletion to main would erase work intended for that future version. Ancestry and final content answer different questions.

<span id="the-automatic-handoff-after-publication"></span>

## Test the first installation without repository credentials

The release job can read build artifacts and sometimes resources unavailable to a reader. A test using those privileges can pass while a first-time visitor gets an access error. Start on a clean Linux machine, without repository credentials, using the public download path.

Suppose B ships while the installer for A is still queued. A script that selects “latest” would record a successful installation of B against A. Two ordinary releases are enough to cause this error.

The [installation workflow](https://github.com/hpoenixf/fundlix/blob/v2.1.2/.github/workflows/public-release-install.yml) follows the upstream publication commit, reads its manifest, checks provenance and selects the corresponding tag. Another important design choice for a downloader is to **verify the installer before executing it**. A digest taken afterwards helps with forensics but comes too late to prevent the first execution. Reversing the two operations changes what they can protect.

<span id="_06-promote-the-same-archive-to-production"></span>
<span id="_09-what-would-it-take-to-upgrade-in-one-step"></span>
<span id="what-if-both-the-schema-and-the-credentials-changed"></span>

## Production makes its own decision

When the official download returns to staging, start with a cheap question. How many bytes separate the public archive from the package that just passed the evaluation?

If the digest matches, provenance checks pass and both processes already run that package, the best result may be **no switch required**. Preserve the original handoff and append a separate verification. Replacing the handoff with an “already current” record loses the answer to which request installed the package. If digests differ, investigate the build and assets before using any scores.

Production has its own users, data and permissions. With separate approval the destination checks its databases, credentials, deployment lock and outstanding jobs again. Two hosts running identical packages may have different provider access or a different report still running.

### Resolve differences that would block the switch

These examples use staging. Keeping these actions independent spares an ordinary application upgrade the added risks of a database migration or credential rotation.

For a separate diagnosis, use a read-only check such as `/ops check stage` in staging. The account and runtime databases each report their revision. The host compares the credentials loaded by each process with that environment's OpenBao values. The operator can then select the approved maintenance actions. Keep SQL and secrets out of issues.

| Difference | Action | What to verify |
| --- | --- | --- |
| A database is behind | An approved `/ops migrate stage` backs up each database, restores to an empty one and rehearses the migration before committing per database | Check the revision and migration digest for each database. One may have committed while the other is still pending |
| A process has old credentials | Use `/ops refresh stage` after updating the staging secret to refresh affected roles | Check what each process loaded and which roles restarted. Verify a provider request before retiring the old key |

Both environments completed encrypted backups, restore rehearsals and baseline registration. Credentials already matched, so the refresh restarted no roles. Recovery from a failed rotation was tested in isolation only.

### Suppose an upgrade changes a table

The v2.1.2 release required no migration. For a design exercise, imagine expanding a single recipient field into a table of subscriptions. Dropping the old field immediately could pass every new-version test on an empty database.

An older worker may have claimed a report and still expect that field when it returns. A new web process may add a second address. After a rollback the old interface might silently discard it. Design an interval in which the two versions can coexist safely.

| Change | Acceptance test | Remaining fallback |
| --- | --- | --- |
| Add the table and keep the field | Let the old app read its schedule and produce the usual report | Original app still works |
| Transfer addresses and pause state | Compare cancellations, empty addresses and duplicates by schedule | Close the new entry and keep the imported data |
| Compare reads from both representations | Compare recipients while only one path can send | Keep the old path until differences are resolved |
| Allow editing several destinations | Prevent the older app overwriting new data it cannot represent | May require suspending writes first |
| Remove the old field after retiring every reader | Restore a copy, check the new reader and record the compatibility boundary | Direct recovery with the old app is gone |

Moving a thousand schedules into a thousand rows proves very little if thirty paused schedules become daily sends. Compare what each user chose.

A rollback control should state exactly which state it restores. Running older code and safely allowing it to write current data demand separate checks.

## What survives a credential or login change?

Service credentials determine what the worker can call. Central management still allows separate identities for staging and production. A running process may retain an old secret after the store changes. Check the loaded value and provider response before retiring the old credential.

A maintainer succeeds with a terminal request. Web chat works too. The next scheduled report fails authentication. The three callers may be a signed-in user, Web and Worker, started with different settings and projects. Updating the terminal again cannot change a worker already running.

State the intended call in one sentence, such as “the production worker uses the research project to access the model provider.” Inspect that process’s configuration source, credential revision and provider error category. These are useful log fields. Collecting secret values would only widen exposure.

If the provider permits overlap, verify the replacement with a controlled request, refresh the affected processes and observe the new identity before retiring the old credential. A provider allowing only one active secret may require a maintenance window. A compromised secret calls for containment first.

User identity determines who may read the report. Changing login providers by matching email alone could expose somebody else’s history. Bind a verified login to the original business account, then check that the owner can reopen the report and another account cannot.

Password recovery raises a practical question. Can a lost device still read the report after the new password works? Check session revocation and confirm that previously authorized schedules still reflect the user’s intent.

For a proposed unified login, changing an email address must preserve report ownership. Verify the identity provider together with its subject identifier and bind that pair to the original account through a controlled process. If an email matches but ownership remains uncertain, stop automatic linking and verify control of the old account.

A recovery request should give the same outward response whether the account exists or not. Build reset links from a trusted site origin using short-lived single-use credentials from an authentication component. After a successful reset, verify that the same link cannot be used again.

An ordinary forgotten password might leave a morning schedule intact. A suspected account takeover also calls for reviewing recently added recipients, subscriptions and scheduled tasks. Those grants can keep exporting data after browser sessions are gone.

## How to tell whether the report went out once

Once ingress reopens, sign into the original account and retrieve yesterday’s answer. Check today’s schedule. Is it still enabled? Did its next occurrence move? If the user paused it, did an upgrade script search only for active schedules and create a replacement? **A pause is a user decision worth preserving.**

![Trace the scheduled occurrence and report to the message ID, provider acceptance and inbox.](../../visuals/fundlix-operations-panorama/en-7.svg)

Trace the same scheduled occurrence. Check for a single claim, the generated report and the message IDs in the delivery record. Signing into an email service establishes credential validity. A provider may accept a message and later return a bounce. To claim receipt, find the matching message in the authorized test inbox. If the requirement covers two addresses, check both.

If the provider already accepted the message, investigate that delivery first. Repeating the research job may fetch fresh data, cost money and produce a slightly different second report. Even one visible email could now be hard to attribute.

These are criteria for verifying production. The v2.1.2 public release cannot establish delivery to a hosted user.

### Why open an inbox after the mail service reports success?

For an authorized delivery test, choose a test inbox and a short synthetic report with a distinctive marker in both subject and body. Let the real scheduler reach the due time. A “send test email” button can skip the scheduler, worker and report generator. Disable the temporary schedule afterward and verify that no further occurrence is pending.

| Last evidence available | Defensible conclusion | What to check next |
| --- | --- | --- |
| SMTP authentication returns 235 | This connection authenticated | Configuration loaded by the real sender and permission to use the From address |
| The receiving server accepts the submitted message body | It took responsibility for the message | Bounces, downstream delays or quarantine |
| A provider marks the message delivered | Delivery reached the stage that provider can observe | Mailbox rules, spam, forwarding and conversation grouping |
| The authorized inbox contains the marked original | This mailbox received the content | Duplicates, report revision and access through the link |

Suppose A got the report and B did not. Both reference P, each has a distinct delivery D. A’s succeeded and B’s was explicitly rejected. Correct B’s destination and retry B alone. A gets no duplicate, and a market move cannot change the report through a fresh research run.

Now suppose the receiving server accepted the body and the connection broke before acknowledgement. A local timeout can coexist with a delivered message. Reconcile the original message ID, provider events and authorized inbox. If none establishes an outcome, retain “delivery unknown.” Any separate resend decision must account for possible duplication. Keep the completed research.

## One report, three destinations. What needs another attempt?

A process can stop after saving a report but before notifying the email service. A transactional outbox commits the report and delivery intent together. An immediate wake-up cuts latency. A background scan recovers missed notifications. If the provider may already have accepted the message, reconcile that delivery first.

This section explores a multi-channel extension. Fundlix has scheduled research and email delivery. Group subscriptions, unified dispatch and the illustrated reports below are design exercises outside the release results above.

Writing a report and then notifying another system leaves a crash window. Sending the notification first risks sharing a link to a report whose transaction later fails. Commit revision 3 of P and the intent to deliver it to A together. Keep the network call outside the transaction.

Distinguish deliveries by report revision, event, channel and target. A second scan finds the same pending record. A correction to revision 4 may legitimately create a separate delivery for users who subscribed to corrections. A report ID alone could suppress that correction. A new timestamp on every attempt could let an accidental duplicate through.

Monitor how long the oldest overdue notification has waited and where it stalled. A hundred messages due this afternoon may be fine. One pre-market message half an hour late may deserve immediate attention.

Sending the same report to Lark and WeCom adds two delivery records. If only WeCom explicitly rejects the message, fix that channel and retry that delivery alone. Check the visible group summary separately from permission to open the report. A group may have unsubscribed while a message was waiting. Recheck identity and subscription state before sending so a late callback cannot restore an old grant.

### A group is a different audience

A personal email may include holdings. Inviting a bot into a team group does not grant every member access to those holdings. A fixed reminder group can start with a permitted summary and a link. Check each reader’s rights when the link opens. Titles, thumbnails and automatic previews also reach the group.

For a Lark application bot, retain the tenant and application, the recipient type and the subscription revision authorizing delivery. Two groups named “Research” can have different members. A WeCom group bot can handle simpler outbound alerts. The channel adapter owns its protocol, rate limits and responses. The research job supplies only content approved for the destination.

Consider a first subscription. An administrator removes the bot while a report is waiting for a retry, then adds the bot back under a second grant. Can the old message go out now?

I would stop it. Membership and access may have changed. Compare the subscription revision on the delivery with the current one. Backfilling historical reports needs an explicit scope. Treating a duplicate join event as the same event also prevents a flurry of welcome messages.

For an illustrated report, let the image model draw and render NAV, dates and units from trusted data in code. If a portrait download times out after the landscape edition shipped, retrieve the original asset first. If it is genuinely missing, recover only the missing format.

### Where should a faulty chart restart?

Suppose an email banner and a portrait card compare a fund with its benchmark. Store the date, period, adjustment basis, returns, units and source with a defined report revision. Plot both curves from that data in code. A model can supply background, composition and style, leaving space for deterministic labels.

If fund A returned 8% and B returned 6%, the gap is two percentage points. “2% higher” might suggest a relative change. Rendering the digit correctly does little to fix that ambiguity. Check the calculation, wording and unit together. Verify that the unit survives thumbnail cropping.

| Failure | Existing evidence | Smallest recovery |
| --- | --- | --- |
| Provider accepted the job and the image is pending | Provider request ID | Look up the original generation |
| Image exists but the download expired | Asset ID and generation record | Retrieve that same asset again if possible |
| A portrait legend was cropped | Approved background and verified data | Recompose only the portrait layout |
| An input value was corrected | Earlier report and delivered artwork | Render affected charts against the corrected revision and label the correction |

Agree on required formats up front. A text-only email may be an approved fallback. A promised complete set of posters needs every required image. Preserve delivered files so yesterday’s link does not silently display today’s corrected data.

## Which waits are worth removing?

A v2.0.8 staging job took 284 seconds. Database and credential checks accounted for 114 seconds, handoff and confirmation for 160, and everything else for ten. Moving both long steps to the host would not make 274 seconds of work disappear.

Whose time are we saving? A host can check and switch under one authorized request, eliminating a round trip through GitHub and a second wait to claim work. Combining them makes sense when nobody needs to make a new decision in between. If the check discovers a migration requiring separate approval, stop there.

![The two runner intervals total 29 seconds. The elapsed time from registration job start to retrieval job end was 197 seconds.](../../visuals/async-eval-without-idle-runners/en-1.svg)

In the separate evaluation above, the operator waited 197 seconds while GitHub jobs occupied 29 seconds. To improve time to notification, examine the 61 seconds between a ready result and the first read. Halving registration time would barely help.

Two short jobs can round up to two minutes even if they use just 29 seconds. For a check taking eleven seconds, a twenty-second wait and a seven-second read, one job would finish in 38 seconds. Splitting it would double the rounded minutes.

In the pipeline survey, 644 workflow records led to 363 jobs that actually ran. They consumed 206.85 minutes, or 492 after rounding each job up. That explains the interest in duplicate jobs. Actual charges depend on the runner, included allowance and billing statement.

Put reproducible, credential-free checks on standard public runners. Keep authorization and registration private. Let a host with live state perform fixed checks. Before adding a self-hosted runner, see whether an existing executor can eliminate a round trip. A few seconds rarely justify another service to isolate, patch and monitor.

### Which part of a normal release is worth removing?

Classify work as making a decision, doing computation or waiting for another system. For each step, ask what evidence would disappear with it.

An anonymous installation and a private host check both unpack files. The first demonstrates access for an ordinary downloader. The second binds the package to a running environment authorized to use it. Equivalent anonymous downloads may share a verified result. Observing live processes still belongs on the host.

Checks with identical names may have different inputs. A merge can introduce another maintainer’s code. A manifest change can alter the workflow that runs. Before reusing a pass, compare source, test definitions, environment, dependencies and artifact identity. An unexplained difference can make those extra minutes the last chance to catch a defect.

A precise completion notice can shorten human waiting. Rounded minutes and runner rates determine billable work. Credentials, resident programs and new exception paths determine maintenance burden. Evaluate each goal separately.

<span id="when-a-watch-says-unknown"></span>
<span id="_08-recover-the-current-installation"></span>
<span id="decide-what-rollback-can-restore"></span>

## Recover a service without running a job twice

When someone says the server is unreachable, find the broken path. A cloud console login, SSH key, Git fetch and application session each have their own checks. If the service is accessible, open an existing report. That helps distinguish a user-facing outage from a management connection failure.

Preserve the original error class and where it occurred. A timeout means no response arrived within the window. A refusal is an explicit rejection somewhere along the path. Public-key authentication failure means the connection reached an identity check. Inspect routing and policy, the listener and port, or the authorized login identity accordingly. Rotating every key can destroy working access while leaving the fault untouched.

If users can retrieve existing reports but a package fetch fails, keep the service running and inspect repository access. If local reads work but external users cannot open the site, trace DNS, certificates, the reverse proxy and the listener. If only old reports fail, check ownership, permissions and database connections. These observations help decide whether a process change is warranted.



<span id="when-an-agent-server-is-unreachable-separate-console-ssh-git-and-application-failures"></span>
<span id="first-evidence-where-does-the-client-connect"></span>
<span id="second-evidence-are-the-host-and-repository-the-intended-objects"></span>
<span id="two-different-versions-of-the-site-is-down"></span>
<span id="after-recovering-access-verify-the-application"></span>

## Two read-only comparisons isolate a service that cannot be reached

A cloud-console login failure with healthy external TLS and the same historical report still readable does not establish user-facing failure: restore authorized administrative access without restarting the service. Another case has a usable console, SSH timeout and external 502. First check that DNS points to the proxy under investigation; from a trusted authorized host entry, distinguish a report readable locally but not externally (proxy, certificate or listener) from local failure (startup or configuration). If health is good but business requests return 503 or old reports disappear, check the actual database, schema, resource permission and original report ID before migrating an uncertain target.

Retain the exact timeout, refusal or key-authentication error and verify selected target, port and identity. On-host observations remain read-only: listener, container state, health/readiness, source/artifact identity. Git remote/branch authority differs from host access; normal host-key verification remains necessary. This is an isolated teaching case with no live host operations; the [fixed historical full text](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/agent-app-connection-diagnostics.md) retains its complete diagnostic commands and error matrix. The point is what a two-point comparison excludes, not the name of the tool.

### When is another attempt safe?

| Known state | Next step |
|---|---|
| Failed before registration | Fix and register the same request |
| Registered, receipt missing | Look up the original request on the host |
| Started, job outcome unknown | Read the original scheduled occurrence |
| Archive, processes, lease and evidence agree | Record no change and stop |

When a process stops, first consider recovering the version already installed. If Web has stopped accepting requests while the worker is producing a report, inspect ingress, listener ownership and the active installation before recovering Web alone. For an offline worker check the last claim, lease and external calls. Restarting the website will do little for that report.

A fault during the switch calls for a different response. If the new web process starts but its worker fails, isolate ingress. Establish that no new worker, lease or outstanding work still needs attention before restoring the previous pair. If ownership is uncertain, keep ingress isolated. Retaining the earlier installation gives us this option.

**Rolling back a binary cannot reverse a database migration or recall a sent message.** After a completed upgrade check the current and previous installations, migration history and active jobs. Can the old code still read today’s data? If compatibility has been lost, consider a forward fix or an independently planned data recovery.

A separate start operation accepts no version, secret update or instruction to run a job. In staging we let each role exit unexpectedly. Restoring the worker preserved the web invocation. Restoring the web app left the worker alone. After a deliberate worker stop, routine checks kept it stopped until an explicit start request restored it. Repeating that request returned `already-running`.

For a service start requested through an issue, verify that the host claimed the original request and identify the role it recovered. Recovering Web and Worker independently also means showing that the healthy role kept running and the morning report ran only once.

## What if the original machine is gone?

An application installed from Git can open an empty account. A cold restore drill checks for that failure. Disable scheduling and outbound delivery in isolation, restore the database and supply the required roles and external files. Open a known report under the original account, check its text and attachments, then verify that a different account cannot read it. **Generating a similar report would tell us nothing about whether the original survived.**

Prepare the drill before taking a backup. Choose an approved report and record its ID, revision, digest and attachments. Include a test account that must be denied. Select one completed occurrence and one paused schedule. These fixtures reveal both missing content and work that should never restart.

Suppose the host is gone. Only a logical database backup, the program package and a separate attachment backup remain. Start with an isolated empty environment. Logical backups may omit cluster roles and privileges. External images live elsewhere. Restore roles, access, assets and any required decryption material from authorized recovery sources. Record gaps before connecting the copy to any real notification service.

The hardest failure may occur when the database restores to last night but the provider already delivered this morning’s report. The recovered row still says pending. Local deduplication cannot help if the record of the send never made it into the backup.

Find the last business event covered by the backup. List later tasks with possible external effects. Reconcile their original requests, provider events and authorized inboxes. Preserve evidence for known outcomes and isolate unknown ones. Check authorized reads, denied reads, pause state and prevention of automatic replays before a takeover.

Record **the last recoverable write** and **how long it took to restore a trustworthy result to the user**. The first guides backup intervals and log retention. The second informs whether to prepare an empty environment or rehearse restoration scripts. Backup download duration answers neither.

### Put the whole system through one incident

The public installation passed. The home page works. A user says the morning report never arrived. Monitoring shows a recent worker recovery. Should we run it again?

Open P as the original user. Its time, revision and contents are correct. Today’s S has one completed R. We can rule out repeating the research. Delivery D was accepted by the provider but the authorized test inbox has no matching message. Follow the original message ID into provider events and mailbox rules. Restarting the worker adds little.

Change a single observation. P is missing, R has a send intent and the external provider supplied no usable request ID. We can establish neither completion nor nonexecution. Isolate this occurrence, let unrelated work continue and leave the risk of a duplicate call for an authorized decision.

Or perhaps S was deliberately paused. No R, no P and no message now represent correct behavior. **The same complaint may call for fixing delivery, reconciling an uncertain call or leaving everything alone.** These are the distinctions I want an agent to make.

<span id="what-i-would-leave-for-the-next-operator"></span>
<span id="the-instruction-i-want-to-give-next-time"></span>
<span id="scope-and-references"></span>

## What the next operator needs to know

If I had to keep one habit, I would leave the next agent a conclusion it can verify and a clear stopping point.

> We verified the public download. Both staging processes have loaded that package. The production report was claimed. Delivery remains unknown. Check that delivery before generating another report.

This example handoff depends on the build system identifying a file, the host identifying processes, the scheduler identifying an occurrence and the mail system identifying a message. When each retains its part of the evidence, a change of agent or operator need never produce an extra email.

See the public [application integration roadmap](https://github.com/hpoenixf/fundlix/blob/v2.1.2/docs/plan/application-integration-roadmap.md) and [self-hosted upgrade guide](https://github.com/hpoenixf/fundlix/blob/v2.1.2/docs/upgrade-guide.md). Hosted examples draw on sanitized observations. Drills and hypothetical faults illustrate decision rules.

## Further reading by task

- **First installation**　[Minimal deployment](/en/articles/agent-app-compose-first-deployment#deploying-a-personal-ai-agent-without-building-a-platform) · [Compose and HTTPS](/en/articles/agent-app-compose-first-deployment) · [Database readiness](/en/articles/agent-app-database-readiness) · [Stable staging](/en/articles/agent-app-fixed-preview-release)
- **Release and evaluation**　[Original answers](/en/articles/fundlix-eval-release-evidence-panorama) · [Replacement candidates](/en/articles/fundlix-eval-release-evidence-panorama#from-8-10-to-10-10-why-one-release-keeps-both-scores) · [Async collection](/en/articles/github-actions-release-costs#can-github-actions-exit-while-a-live-evaluation-is-running) · [Workflow costs](/en/articles/github-actions-release-costs)
- **Host operations**　[Receiver upgrades](#who-updates-the-software-that-deploys-your-software) · [Startup receipts](#did-the-server-act-on-my-github-issue) · [Process recovery](/en/articles/agent-app-durable-job-queue#when-the-web-app-fails-why-keep-the-worker-running) · [Connection failures](#when-an-agent-server-is-unreachable-separate-console-ssh-git-and-application-failures)
- **Jobs and data**　[Durable jobs](/en/articles/agent-app-durable-job-queue) · [Database locks](/en/articles/agent-postgres-locks-and-async-boundaries) · [Revision checks](/en/articles/agent-app-versioned-ai-writeback) · [Cold restore](/en/articles/agent-app-postgres-cold-restore)
- **Identity and access**　[Service credentials](/en/articles/fundlix-credential-lifecycle-panorama) · [Login migration](/en/articles/agent-app-identity-provider-migration) · [Account recovery](/en/articles/agent-app-identity-provider-migration#account-recovery-for-a-personal-agent-more-than-sending-a-reset-email)
- **Notifications**　[Outbox](/en/articles/agent-app-transactional-notification-outbox) · [Email](/en/articles/agent-app-email-delivery) · [Lark groups and individual subscriptions](/en/articles/agent-app-lark-notifications) · [WeCom](/en/articles/agent-app-lark-notifications#connecting-a-personal-agent-to-wecom-research-alerts)
- **Illustrations**　[Report artwork and partial recovery](/en/articles/agent-app-image-generation)

---

[Fundlix on GitHub](https://github.com/hpoenixf/fundlix) · If you found this useful, a star helps other readers find the project.
