---
title: "How an Agent Ships Fundlix from Pull Request to Production"
description: "Follow one Fundlix release through GitHub Actions, staging and a host that pulls deployment requests. See where the agent hands off to an operator."
date: 2026-12-21
readingBrief:
  takeaways:
    - "Feature merges create a candidate. A separate release PR identifies the exact archive to publish."
    - "A private repository records intent. The host checks local approval, hands over the services and verifies the worker lease."
    - "One production Issue now has three receipts. Check the release, preflight and handoff in order."
  appliesTo:
    - "Teams automating releases of a hosted agent that also ships as an open-source package."
  notFor:
    - "A turnkey production upgrade script or proof of zero downtime."
---

# How an Agent Ships Fundlix from Pull Request to Production

At 2 a.m. the last feature PR, [#669](https://github.com/hpoenixf/fundlix/pull/669), landed on `release/2.0.3`. Half an hour later [#671](https://github.com/hpoenixf/fundlix/pull/671) started the official release. By 02:48 the web app and worker had taken over in production. We merged the release back into main another ten minutes later.

Why did we ship before merging back? And what happened during the half hour between the first two merges?

I wanted to give a coding agent a fairly ordinary assignment. Merge these changes, cut a release, try it in staging and promote it if it passes. Closing my laptop or losing an SSH session should leave builds and registered deployment requests free to proceed.

We split the work. The agent can use GitHub to merge authorized changes, submit a release declaration and request a deployment. GitHub Actions checks, packages and publishes the software. A program on the target host pulls the request and decides when it can switch services.

**We used this path for v2.0.3.** Operators still installed the new archive alongside the old one, bound environment settings, approved the installation and performed some live checks. Here is where those handoffs occurred.

## What changed with v2.0.5?

We asked the staging web app for SOFR on January 3, 2025. The answer said `4.31 percent`. Our check expected a percent sign. Asking the question again would have given us a different run and left the faulty check in place. We fixed the unit check, verified the original answer against the same date and data tools, and confirmed that the email-disabled Watch had run once and was paused.

The CLI evaluation was separate. We froze three required questions, three seeded draws and four cases based on the changes. Each original answer went straight to the evaluator under its run ID. Ten were sent, ten returned, ten passed and none remained unknown. Nine passes suffice only if the remaining answer lost points on quality alone. Missing answers stay in the denominator. A runtime failure needs a fix. The 200-call budget per version does not grant retries for low scores or uncertain submissions.

[Release PR #710](https://github.com/hpoenixf/fundlix/pull/710) shipped [v2.0.5](https://github.com/hpoenixf/fundlix/releases/tag/v2.0.5). The Linux archive matched the staged SHA-256 (`21aaa2df…51404d6`). Both production roles moved to that build, ingress reopened and one Worker held the lease. [PR #712](https://github.com/hpoenixf/fundlix/pull/712) preserved the tag in main.

**That upgrade still used separate approval.** We changed the workflow afterwards. Once the stable archive passes staging, the owner opens one empty Issue titled `/production vX.Y.Z` with the exact version. Actions checks the release, runs a fresh production preflight and hands off the build under that same Issue. A standalone `/preflight production vX.Y.Z` is optional diagnostics. It never switches traffic. The diagram below shows the earlier v2.0.3 path.

## 01 Three kinds of pull request

| Beijing time | Merge | Result |
|---|---|---|
| 01:36:46 | [Feature #668](https://github.com/hpoenixf/fundlix/pull/668) into release/2.0.3 | Signed-in users can query SOFR in their own project |
| 02:00:14 | [Feature #669](https://github.com/hpoenixf/fundlix/pull/669) into release/2.0.3 | 13 read operations, final candidate commit `46cce42` |
| 02:30:34 | [Release #671](https://github.com/hpoenixf/fundlix/pull/671) into release/2.0.3 | Select the archive used in staging and trigger publication |
| 02:58:34 | [Merge-back #672](https://github.com/hpoenixf/fundlix/pull/672) into main | Bring the published history back to the development branch |

The first PR bound the data tools to the account. The second expanded that catalog. We needed a build that contained both changes. Passing each PR separately would have left the combined behavior untested.

An agent handling the merges should inspect dependencies and base branches first, refresh the next PR's checks after each merge, then look up the build by its merge commit. Picking the latest successful run might silently pick up somebody else's change.

```mermaid
flowchart TD
A["Feature merges"] --> B["Candidate archive"]
B -->|Install and approve| C["Staging checks"]
C --> D["Release PR"]
D --> E["Official archive"]
C -->|Staging proof| F
    E --> F["Production approval"]
F --> G["Host takes over"]
G --> H["Merge back"]
```

## 02 Build the candidate on the release branch

[Quickstart](https://github.com/hpoenixf/fundlix/blob/v2.0.3/.github/workflows/quickstart.yml) catches installation and startup problems on PRs that touch relevant paths. A push to a release branch runs the workflow against the merged code. That second path produced our staging package.

[The merge commit](https://github.com/hpoenixf/fundlix/commit/46cce4229b9701d811682909ba3f8e234f574574) led to [Quickstart run 50660173829](https://github.com/hpoenixf/fundlix/actions/runs/50660173829) and artifact `17380260806`. Half an hour later the release PR still named that artifact.

There are two digests to keep straight. Actions transports the artifact in an outer ZIP. Users download the Linux archive inside. Verify the origin, size and digest of the transport, then check the inner archive, checksum list and embedded receipt. Staging and production must compare the same layer of bytes.

Candidate evaluation and staging installation can now proceed in parallel before an official tag exists.

### Why a second repository?

Fundlix runs on a laptop and as a hosted research service. People downloading the CLI need a package that installs cleanly and can be traced to its source. Hosted users also expect to find their prior answers, keep their schedules and have exactly one worker responsible for them.

Should missing access to one production data provider block a public download? Should a new download automatically take over scheduled jobs? We wanted independent decisions. [Issue #653](https://github.com/hpoenixf/fundlix/issues/653) let us develop deployment alongside public distribution. The archive connects them.

GitHub Actions already covered building, testing and publishing. Adding Jenkins would still have left us needing a decision on the machine that can inspect live database state.

**The host initiates the connection.** The public repository neither contacts production nor triggers the private repository. The latter holds no cloud control key. Each environment pulls its registration with read-only access. A preinstalled program interprets the record. Issue bodies and downloaded scripts cannot supply shell commands. We also kept public PR jobs off the production machine.

That choice has a cost. A successful registration can precede a refusal on the host. An early request passed Actions but lacked staging evidence. The existing services kept running.

## 03 Send the candidate to staging

We submitted `/candidate release/2.0.3`, `/preflight stage release/2.0.3` and `/stage release/2.0.3` in sequence, waiting for the outcome of each step. A maintainer or authorized agent opens an empty issue in the private repository using one of a few fixed titles. The table describes the v2.0.3 rollout.

| Request | Effect | Remaining work |
|---|---|---|
| `/candidate release/x.y.z` | Verify and cache a successful build | Install, configure and approve |
| `/preflight stage release/x.y.z` | Inspect the candidate, services, jobs and lease | Switch services |
| `/stage release/x.y.z` | Request the approved candidate | Account checks and official release |
| `/stage vx.y.z` | Match the release to the staged build and evidence | Separate production approval |
| `/production vx.y.z` | Request the eligible official package | Host receipt and production checks |
| `/start production` | Restore any missing role in the current installation | No upgrade involved |

The model needs no installation paths or cloud secrets. It has no field for an extra command or a different operating system user.

The host checked roughly every 90 seconds and ignored deployment requests older than 15 minutes. Each queue used the latest valid target. Posting preflight and activation back to back could skip the first request. Wait for its receipt if the next decision depends on it.

This works for a small number of desired deployment states. A promised report delivery needs a record for every occurrence. Keeping only the latest target would lose work.

### Approval leaves running services alone

One early preflight showed `activationApproved=true` alongside `activated=false`. It had confirmed local approval without changing traffic. A production registration check could inspect local records but lacked permission to verify database connectivity or lease ownership. Reporting those as unverified told the operator exactly what remained.

### Prepare a second installation

The host fetched the cached artifact and checked the digest, receipt and installer. The operator used a separate directory, bound staging settings and approved that build. We compared 5,246 archive entries for the final candidate while the old service could still run. A slow download or missing setting could be resolved before draining traffic.

### Hand over the web app and worker together

Imagine an old worker claiming an 8 a.m. report just as its successor starts. A healthy login page tells you little about who will finish the report or whether a model call was already sent.

During the staging transition from v2.0.2 we restricted new connections, drained existing ones and checked approvals and work in progress. The old worker exited before the new one started. We then made two observations.

1. The service manager identified both invocations, the actual installation, package identity and listener ownership.
2. An independent PostgreSQL observer confirmed one holder of the project's advisory lock.

Staging and production each have a lease in their own scope. Even a single current lease cannot settle whether a previous process made an external call just before exiting. That takes a look at the job history.

## 04 Decide whether to publish

In v2.0.2 we could log in, ask a real model a question and run a scheduled watch. A separate probe even returned the New York Fed's SOFR of 4.31% for January 3, 2025. Then we tried to retrieve the signed-in user's original message containing that number.

| Observation | Account project | Isolated probe |
|---|---|---|
| Real model responded | Yes | Yes |
| Target data returned | No | Yes |
| Proof for the signed-in user | Missing tool result | Different caller |

The account model said it lacked the catalog tools. Taking the probe's result and pasting it into the account column would have hidden the exact issue that #668 and #669 addressed.

### A useful live question

We picked a historical observation to avoid chasing a changing value. Here is a paraphrase of the test.

> Use Fundlix Data to retrieve New York Fed SOFR for January 3, 2025. Include the observation date, value, unit and source. Explain any failure to retrieve it.

The model might know the number from memory. We inspected the same run for catalog discovery, parameter lookup and the query itself, compared units and dates, then signed in again to retrieve the original answer. Production later recorded `search_data`, `describe_data` and `query_data` in the same project. Staging also checked the DGS10 Treasury series.

Our first DGS10 prompt said to avoid web search. The system interpreted that as a request to stay offline. We preserved the failed run and asked a new question explicitly allowing Fundlix Data to reach FRED. It worked. Users can mean two different things by avoiding a search engine and disabling all online access.

| Check | Observed | Still unproven |
|---|---|---|
| CLI evaluation | Ten frozen questions passed with original runs | Hosted tool wiring |
| Direct staging queries | 12 of 13 initially, one NAV sample passed on recheck | First-pass or continuous availability |
| Direct production queries | All 13 samples returned data initially | Every symbol, date or account |
| Live model | SOFR and DGS10 in staging, SOFR in production | Every provider exercised by the model |
| Scheduled watch | One new occurrence per environment, paused afterward | Email delivery |

Seven operations were eligible for model use. Six personally licensed queries stayed in the owner's direct view. Exposing them to improve a coverage figure would have changed the use of the data.

The evaluation planner also failed to recognize several previous merges. We checked the baseline, parents, resulting tree, selected questions, seed and rubrics separately. Only those ten cases had been verified. This exercise ran separately from the four automatic release checks.

## 05 Merge the release PR to publish the staged archive

[PR #671](https://github.com/hpoenixf/fundlix/pull/671) changed the [release declaration](https://github.com/hpoenixf/fundlix/blob/v2.0.3/.github/release.json) and two README files. The central review question was whether the declaration still selected the package that had run in staging.

| Object | Identity |
|---|---|
| Build commit | [46cce42](https://github.com/hpoenixf/fundlix/commit/46cce4229b9701d811682909ba3f8e234f574574) |
| Build | [Quickstart run](https://github.com/hpoenixf/fundlix/actions/runs/50660173829) |
| Approval | [PR #671](https://github.com/hpoenixf/fundlix/pull/671) |
| Tagged commit | [d8900af](https://github.com/hpoenixf/fundlix/commit/d8900af3d6d10672883992bb87c28b33dbd6804e) |
| Archive | [v2.0.3 Linux x64](https://github.com/hpoenixf/fundlix/releases/tag/v2.0.3), abbreviated SHA-256 `9b1530db…61ff3e9` |
| Return to main | [PR #672](https://github.com/hpoenixf/fundlix/pull/672) |

Requiring the build and tag commits to match would have rejected this release. The artifact must exist before we can name it in a declaration. Merging that declaration adds a commit. Here the build was the first parent of the tag commit. We checked that relationship and the small diff. Multiple candidates can share a version string.

[The release workflow](https://github.com/hpoenixf/fundlix/blob/v2.0.3/.github/workflows/release.yml) watches for declaration changes on main and release branches. It runs four checks on the exact push.

- Verify checks the code and tests.
- Quickstart tests installation and startup in clean environments.
- PostgreSQL Runtime requests full qualification.
- Owner Memory checks database-backed memory behavior.

The publishing job checks the repository, event, branch and merge origin. Only this final job gets release write access. It reads the registered candidate without checking out the PR and running its installation scripts.

After [publication](https://github.com/hpoenixf/fundlix/actions/runs/50663495904), staging could keep the same processes if the archive and underlying evidence still matched. A changed archive would require another test.

## 06 Promote the same archive to production

After publication, the agent can submit `/stage v2.0.3`. The input is now a tag. An operator checks the official archive and original results on the host. The staging entry point verifies that the evidence still belongs to the running processes.

Only then do we request `/production v2.0.3`. Production has its own installation, settings, database identity and approval. The host retrieves the official archive and compares it to both the local approval and the staged digest. A branch cannot go straight to production.

For the initial takeover, we restricted ingress, checked that the old services had exited and no work was awaiting handoff, then started the web app and worker in order. We reopened ingress after checking listener ownership, package identity and lease ownership.

| December 21 | Action | Host observation |
|---|---|---|
| 02:45:42 | Verify official release in staging | Same archive and original evidence, `stageAccepted=true`, no restart |
| 02:48:40 | Initial production takeover | Both roles started with one lease |
| 02:51 | Production watch | Completed once with email off, then paused |
| 02:53:34 | Same production version again | `no-apply`, same invocations, answers and ledger |

Actions ran twice for the takeover. An import path error under an isolated interpreter stopped the first attempt before registration. After a fix and regression test we retried the same issue. The host started the pair once.

### When a watch says unknown

The API briefly mapped a newly claimed occurrence to `unknown`. Our observer immediately reported a mismatch. Starting a replacement would have made it harder to account for the first job.

We waited for the original job ID and scheduled time to resolve. Both the database and a fresh login showed one completed occurrence with email off. The observer now waits for a unique final record and reports uncertainty on timeout. Giving the agent separate operations for submitting work and reading it makes this distinction practical.

| Known state | Next step |
|---|---|
| Failed before registration | Fix and register the same request |
| Registered, receipt missing | Look up the original request on the host |
| Started, job outcome unknown | Read the original scheduled occurrence |
| Archive, processes, lease and evidence agree | Record no change and stop |

A version number survives a restart. We compared invocation IDs, answer digests, run counts, scheduled occurrences and the lease. Production still had two completed runs and one completed, email-disabled occurrence.

Staging evidence was valid for up to 24 hours and tied to the processes, database, project and package. Reading it again did not reset the clock. A restart made it historical evidence.

## 07 Bring the release back to main

Five minutes after replay, [#672](https://github.com/hpoenixf/fundlix/pull/672) brought the release back after 49 checks. The first parent of [4be1720](https://github.com/hpoenixf/fundlix/commit/4be1720d128296f9d986f9cf0c65022f9b60ad0c) leads to the previous main. The second points to the release tag.

Development can continue while a release branch carries a fixed candidate. Keeping its history gives the next agent a path from main to the feature merges, build and approval. We happened to promote before merging back. A production configuration issue can be resolved independently of public distribution.

## 08 Recover the current installation

A separate start operation accepts no version, secret update or instruction to run a job. In staging we let each role exit unexpectedly. Restoring the worker preserved the web invocation. Restoring the web app left the worker alone. After a deliberate worker stop, routine checks kept it stopped until an explicit start request restored it. Repeating that request returned `already-running`.

This distinction lets an operator perform maintenance without fighting automatic recovery. The start workflow also waits for host verification, including the lease and HTTPS login redirect. Production was healthy during the check. We did not interrupt it or reboot the shared host.

For the details, see [how a start request reaches the host](/en/articles/github-issue-start-service-receipt) and [how the two roles recover independently](/en/articles/recover-web-worker-without-duplicate-jobs).

## 09 What would it take to upgrade in one step?

Production started with separate account and runtime databases. We preserved the old database without importing or replaying its historical jobs. Staging switched versions. A busy production pair still needs an exercise that begins with real in-flight work.

### Prepare the candidate automatically

In a later staging exercise with the `release/2.0.4` candidate, the private workflow checked the build and the host used the official installer to put it alongside the existing version before switching. We read back a login, a Data answer in the original account and one scheduled job with email off. Replaying the target preserved both invocation IDs. Formal acceptance still requires the official archive and evidence that it matches the staged build. A branch exercise alone leaves `stageAccepted` false.

One production preflight failed even though both roles were running and one worker held the lease. Staging had changed processes. The old acceptance record referred to different invocation IDs. Restarting production would have done nothing to resolve the mismatch.

#### What if both the schema and the credentials changed?

Start with a read-only check such as `/ops check stage` in staging. The account and runtime databases each report their revision. The host compares the credentials loaded by each process with that environment's OpenBao values. The operator can then select the approved maintenance actions. Keep SQL and secrets out of issues.

| Difference | Action | What to verify |
| --- | --- | --- |
| A database is behind | An approved `/ops migrate stage` backs up each database, restores to an empty one and rehearses the migration before committing per database | Check the revision and migration digest for each database. One may have committed while the other is still pending |
| A process has old credentials | Use `/ops refresh stage` after updating the staging secret to refresh affected roles | Check what each process loaded and which roles restarted. Verify a provider request before retiring the old key |

Both environments completed encrypted backups, restore rehearsals and baseline registration. Credentials already matched, so the refresh restarted no roles. Recovery from a failed rotation was tested in isolation only.

### Find a safe handoff point

Start with a known job in progress in staging. Track its claim, external calls and lease. Resolve ownership before admitting the successor. Reopen the old answer and check the next scheduled time after the switch.

### Return the outcome to GitHub

For the current production workflow look for `release-check`, `preflight` and `handoff` in one job. Staging uses `release-check` and `handoff`. Each phase has its own request ID. A successful check establishes readiness. If the handoff is missing, find out whether the handoff was even registered. Once its receipt arrives, compare the requested and active archive digests, both roles, the lease and ingress.

The job saves progress in `Ops event` lines. When [reading receipts with Suite](/en/articles/github-issue-start-service-receipt), ask how many requests the operation should have produced. Export just the check and every request in that file can succeed while the handoff remains unaccounted for. Candidate registration alone verifies and caches a build in GitHub, so it has no host claim.

### Decide what rollback can restore

We asked each environment which version it could restore. Staging reported v2.0.3. Production had just completed its first activation and returned `NO_PREVIOUS_RELEASE`. A list of older downloads cannot tell you which release previously ran on a particular host.

Use `/rollback-check stage` or `/rollback-check production` to inspect that environment. Check the source and previous versions, migration history and active jobs. A separate, explicitly authorized request names the previous version. It briefly closes ingress and keeps current databases and credentials. Both exercises stopped at inspection.

A failed handoff has different rules. If the new web app starts but the worker fails, confirm the worker has exited with no pending jobs, lease or work in progress before stopping the new web app and restoring the original pair. Keep ingress isolated if the evidence is incomplete. This path passed isolated tests. A live production failure remains untested. After a completed upgrade, an individual crash goes through ordinary service recovery.

## The instruction I want to give next time

> Merge the batch in dependency order. Stage the resulting build. Once live checks pass, submit the release PR for that archive. Verify the stable archive in staging, submit one production Issue, check both roles and merge back into main. If you need me, identify the version and the exact operation.

For the next production upgrade, I want two observations of the same in-flight job, one on each side of the handoff. Can the user still open the original answer? Did the scheduler claim that occurrence again?

### Scope and references

See [the deployment proposal](https://github.com/hpoenixf/fundlix/issues/653) and [application roadmap](https://github.com/hpoenixf/fundlix/blob/4be1720d128296f9d986f9cf0c65022f9b60ad0c/docs/plan/application-integration-roadmap.md) for design goals. The original walkthrough uses sanitized Linux observations for v2.0.3. The update distinguishes the v2.0.5 upgrade from the subsequent single-Issue workflow. This retrospective did not rerun deployments or paid queries. Section 09 draws separately on a later staging candidate and read-only checks that day. They establish neither an official v2.0.4 release nor a production upgrade. Data and Eval have independent releases.
