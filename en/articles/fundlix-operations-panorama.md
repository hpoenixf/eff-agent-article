---
title: "Who Ships Fundlix After I Close My Laptop? An Operations Panorama"
description: "Two commits identify a single v2.0.8 archive. A later staging job finished 96 seconds before its host started. Follow both handoffs to see what to verify after a disconnect."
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

# Who Ships Fundlix After I Close My Laptop? An Operations Panorama

Just after 2 p.m. in Beijing, anyone could download Fundlix v2.0.8. Could I promise that the evening report would reach an inbox on time? I still couldn't.

The release actually concerned morning and evening reports. It gave the background worker a way to record a sweep that claimed no work, a skipped check and the phase of a failure. The [change description](https://github.com/hpoenixf/fundlix/pull/709) also explains what stayed the same. Mail still traveled through the same delivery path.

That distinction changes the next action an assistant should take. It might have permission to publish software while the owner wants production left alone. It might see a successful release and tell me the mail problem is fixed. The first problem calls for a limit on authority. The second calls for knowing where to look.

**Here is my test for the whole operations system. If I close my laptop, can someone who never saw the conversation identify the last action that actually finished?**

## Who gets which part of a sentence?

“Put the candidate on staging, run ten questions and publish if it qualifies.” That instruction has an endpoint. The live service can keep running its existing package until someone authorizes a production rollout.

A developer merges a change into a release branch. The public repository can compile it, run tests, build an archive and install it on a clean machine. It needs source code, pinned dependencies and test fixtures. Work that needs a real identity, a model or operational data belongs in a suitably authorized environment. The staging host decides whether it can take over, runs the evaluation there and saves the original results.

![An operator sets the scope. Public CI builds and publishes, a managed entry verifies eligibility and the host decides whether it can act.](../../visuals/fundlix-operations-panorama/en-1.svg)

The assistant has an easily overlooked job. **Carry the identity of the object across every handoff.** Which build reached staging? Which batch evaluated it? Which release declaration selected it? If the only record of those relationships sits in a chat window, a lost connection can turn a healthy deployment into an investigation.

A single script is a fine starting point for short, repeatable commands. The calculation changes once a step spends a real model request, switches a live service or publishes a file. Restarting the script might repeat work that already took effect. A useful place to split a process is the point where you would hesitate to press Enter twice.

## Two correct commit IDs for one release

The [v2.0.8 release notes](https://github.com/hpoenixf/fundlix/releases/tag/v2.0.8) list `d97b9ff` as the build commit. Follow the tag to [its commit](https://github.com/hpoenixf/fundlix/commit/5faaea4c9e6034f92eb02c871495203fc6a6b63e) and you get `5faaea4`.

That looks suspicious until you inspect the [publication diff](https://github.com/hpoenixf/fundlix/pull/742/files). The later merge changed a release manifest and two README files. Its first parent was the build commit. The manifest selected an archive that already existed.

![The first parent produced the archive. A later commit selects it for publication. The downloader checks the same digest.](../../visuals/fundlix-operations-panorama/en-2.svg)

Why not build again when creating the tag? A reproducible build coupled with a second verification can work well. We wanted a short proof that the download matched the package inspected on staging. We fixed the candidate archive first and let publication select it. Even a timestamp change in a compression header would change the bytes and invalidate the old digest.

You can check part of this claim yourself. On Linux, download `fundlix-linux-x64.tar.gz` and `SHA256SUMS` from the release into an empty directory. Run the following commands there.

```sh
sha256sum -c SHA256SUMS
sha256sum fundlix-linux-x64.tar.gz
```

The first command should report a successful check. Compare the 64 hex digits at the start of the second command's output with `deploymentAsset.sha256` in the [tagged manifest](https://github.com/hpoenixf/fundlix/blob/v2.0.8/.github/release.json). Compare the archive a user downloads. The outer ZIP used to transport it through CI has a different digest. Files from one distribution channel help detect a mix-up or corruption, but do not independently establish the publisher's identity.

## GitHub had finished. The server took another 96 seconds to start.

The next staging deployment gave me a green check that was particularly easy to misread.

On December 22, I submitted a request for the Fundlix 2.1.0 candidate at 15:52:01 Beijing time. GitHub started processing it at 15:52:11 and exited successfully 11 seconds later. The Tencent Cloud host claimed the request at 15:53:58. If I had handed over during that 96-second gap with the words “staging passed,” the next operator might have run new questions against the old build.

**My handoff would read “Candidate registered. Check the original issue for the host receipt.”** That leaves someone else enough information to take over and tells them what can wait.

The staging host already pulls authorized requests. Previously, GitHub had to collect the maintenance result and tell the host to continue with installation. Now a single request authorizes both steps. Once it holds the deployment lock, the host checks database revisions and the credentials actually loaded by the services. It can proceed only if those checks pass. The order matters. A database that passed yesterday may have had another migration since then.

The host finished its checks at 15:54:03 and completed the handoff at 15:55:11. One second later, a notification appeared on the issue that started the operation. The whole trip took 3 minutes and 11 seconds. I could close my laptop while the host worked, and no additional runner had to stay online to receive the message.

Could I start a live evaluation as soon as I saw the comment? I still needed to check the receipt it referred to.

| What I check | A mistake this can catch |
| --- | --- |
| Original request ID and target environment | Using a previous deployment’s result or a receipt from another environment |
| Candidate commit, archive digest and the build each process is running | The web process has switched while the worker still runs an older build with the same version number |
| Open ingress, a single scheduling lease and observation time | The service is unreachable despite a live process, or the observation has gone stale |

This time both processes were running the intended package, ingress was open and there was a single lease. By the time we prepared the evaluation, the observation had passed its 15-minute validity window. A fresh read-only check found the package already running and the queue clear. There was no need for another installation.

The **receiver** accepts work for the host. The **application** serves users. The receiver can be upgraded independently. A successful signature check and load establish that the receiver can take requests. The application still needs its own checks. Staging and production each have their own receiver, requests and receipts. A staging receipt carries no production approval.

## Staging sent a message. How do the ten answers get back?

There is a good moment to close the laptop during a live evaluation. Freeze the questions, confirm the registered package is on staging and register the request. Once the server owns the work, the registration job can exit. Later an operator can retrieve the result for that exact request.

In v2.0.8 these were two separate operations. The server did the work. A person or an authorized assistant initiated retrieval. The host could finish well before the release process learned the result. A green registration check tells the next operator where to start looking.

![Registration, host execution, verification and publication have separate states. Resume with the earliest missing proof for the original request.](../../visuals/fundlix-operations-panorama/en-3.svg)

Why not use the most recent high score? Several candidates can share a version number. An earlier attempt fell short. A new candidate changed the code and the way questions were written, and got a fresh question set. Assigning the new score to the earlier build would erase the very distinction that mattered. [The two scores for one release](/en/articles/release-eval-second-candidate) tell that story.

## The automatic handoff after publication

When the [public release workflow](https://github.com/hpoenixf/fundlix/actions/runs/50984690982) finished successfully, GitHub started [an installation check on a separate Linux runner](https://github.com/hpoenixf/fundlix/actions/runs/50986352166). The check resolved the version from the upstream publication commit and downloaded anonymously. Even if another version landed at that moment, the check would know which release to test.

It read back the installed commit, source tree and archive digest, ran four synthetic cases and checked each report. That gives a useful answer to someone outside the project. A person with no repository credentials could obtain the intended program and produce verifiable output.

Production raises different questions. Which host is serving requests? Do the web process and worker use the same package? Which process holds the right to claim scheduled tasks? Even after those checks, we still need the particular evening occurrence and its generation and delivery records. When someone reports an empty inbox, a healthy service is only the beginning of the investigation.

## What did the workflow named “Publish” actually publish?

While preparing 2.1.2, I saw another run of [Publish approved GitHub Release](https://github.com/hpoenixf/fundlix/actions/runs/51059114834). PostgreSQL passed 253 of 254 tests. One test waited five seconds for a child task to enter execution and never saw the signal in that window. The job with permission to write the tag was marked `skipped`. I needed to investigate the test. Retrying publication would have targeted a step that never ran.

Why did preparing a development branch start that workflow? The [preparation commit](https://github.com/hpoenixf/fundlix/commit/b9419d5a7384d53e7a79ef978cfbf2fc5b978bae) did not touch the release file. I moved the comparison back to the branch tip before the push. That range included [the merge of v2.1.1 back into main](https://github.com/hpoenixf/fundlix/pull/774). GitHub saw the file change across the push. The tip had simply inherited the request used for the previous release.

I now keep the two records side by side. The [v2.1.1 tag](https://github.com/hpoenixf/fundlix/releases/tag/v2.1.1) points to `80426fd` and has a matching [public installation check](https://github.com/hpoenixf/fundlix/actions/runs/51055746376). Development commit `b9419d5` has its own [build artifact](https://github.com/hpoenixf/fundlix/actions/runs/51059114561). Copying the earlier installation result onto that second line would make an unpublished package look as though someone had already installed it.

## What I would leave for the next operator

I keep separate entries for the two versions, especially when a new candidate is on staging while the earlier release remains available for download.

> v2.0.8 published. Anonymous installation passed. For the evening report, look up the live occurrence by date and edition.
>
> The 2.1.0 candidate completed its staging handoff. To check release eligibility, find the frozen question set and original runs for that candidate. This staging receipt alone tells us nothing about publication or production.

**Identify the missing evidence first.** If a notification is late, check the original request. If an observation has expired, inspect the live system again. If a score is available, match it to the candidate and question set. Establish the outcome of the earlier operation before deciding whether to repeat an action that changes a live service.

With one server, start by making one important operation recoverable from its original request. When someone has to sit through long jobs, [separate registration from retrieval](/en/articles/async-eval-without-idle-runners). When the deployment software needs its own upgrade cycle, decide [who maintains the updater](/en/articles/who-upgrades-the-deployment-receiver).

Next time someone asks whether it is safe to close the laptop, ask them to point to the saved progress. The first step that would disappear with the chat is the one worth fixing.

The [application roadmap](https://github.com/hpoenixf/fundlix/blob/v2.0.8/docs/plan/application-integration-roadmap.md) covers future work. Check the release record for what shipped.

---

[Fundlix on GitHub](https://github.com/hpoenixf/fundlix) · If you found this useful, a star helps other readers find the project.
