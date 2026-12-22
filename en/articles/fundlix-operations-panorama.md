---
title: "Who Ships Fundlix After I Close My Laptop? An Operations Panorama"
description: "Fundlix v2.0.8 has two commit IDs, one downloadable archive and several kinds of success. Follow the handoffs between an assistant, GitHub and a host to see how someone else can resume a release."
date: 2026-12-22
readingBrief:
  takeaways:
    - "Use a build commit to identify code, an archive digest to identify bytes and a host receipt to identify a running service."
    - "Keep the task with its executor and resume an interrupted handoff using the original request."
    - "Publication, installation, production rollout and delivery of a report each answer a different question."
  appliesTo:
    - "Teams that publish software and run a hosted instance with an AI assistant."
  notFor:
    - "A one-command production deployment guide."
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

## Work can finish before anyone starts the next step

There is a good moment to close the laptop during a live evaluation. Freeze the questions, confirm the registered package is on staging and register the request. Once the server owns the work, the registration job can exit. Later an operator can retrieve the result for that exact request.

In v2.0.8 these were two separate operations. The server did the work. A person or an authorized assistant initiated retrieval. The host could finish well before the release process learned the result. A green registration check tells the next operator where to start looking.

![Registration, host execution, verification and publication have separate states. Resume with the earliest missing proof for the original request.](../../visuals/fundlix-operations-panorama/en-3.svg)

Why not use the most recent high score? Several candidates can share a version number. An earlier attempt fell short. A new candidate changed the code and the way questions were written, and got a fresh question set. Assigning the new score to the earlier build would erase the very distinction that mattered. [The two scores for one release](/en/articles/release-eval-second-candidate) tell that story.

## The automatic handoff after publication

When the [public release workflow](https://github.com/hpoenixf/fundlix/actions/runs/50984690982) finished successfully, GitHub started [an installation check on a separate Linux runner](https://github.com/hpoenixf/fundlix/actions/runs/50986352166). The check resolved the version from the upstream publication commit and downloaded anonymously. Even if another version landed at that moment, the check would know which release to test.

It read back the installed commit, source tree and archive digest, ran four synthetic cases and checked each report. That gives a useful answer to someone outside the project. A person with no repository credentials could obtain the intended program and produce verifiable output.

Production raises different questions. Which host is serving requests? Do the web process and worker use the same package? Which process holds the right to claim scheduled tasks? Even after those checks, we still need the particular evening occurrence and its generation and delivery records. When someone reports an empty inbox, a healthy service is only the beginning of the investigation.

## What I would leave for the next operator

My handoff can be short. “v2.0.8 published. Anonymous installation passed. For the evening report, look up the live occurrence by date and edition.” Nobody needs a transcript of the model's reasoning or a guess about my last click.

With one server, start by making one important operation recoverable from its original request. When someone has to sit through long jobs, [separate registration from retrieval](/en/articles/async-eval-without-idle-runners). When the deployment software needs its own upgrade cycle, decide [who maintains the updater](/en/articles/who-upgrades-the-deployment-receiver).

Next time someone asks whether it is safe to close the laptop, ask them to point to the saved progress. The first step that would disappear with the chat is the one worth fixing.

The [application roadmap](https://github.com/hpoenixf/fundlix/blob/v2.0.8/docs/plan/application-integration-roadmap.md) covers future work. Check the release record for what shipped.

---

[Fundlix on GitHub](https://github.com/hpoenixf/fundlix) · If you found this useful, a star helps other readers find the project.
