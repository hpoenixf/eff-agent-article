---
title: "Did the Server Act on My GitHub Issue?"
description: "Trace a host check from queue to receipt, then replay a timeout with Suite 0.4.0. Learn what a claim proves and how to verify which service actually started."
readingBrief:
  takeaways:
    - "A login page that worked before you sent the request can hide a stopped worker."
    - "Give each new request a fresh challenge so an earlier receipt fails even when the environment and version match."
    - "After a timeout, look up the original request before doing anything that could interrupt the service."
  appliesTo:
    - "Small teams that want a fixed operation in GitHub while keeping control of services on the host."
  notFor:
    - "Running arbitrary commands from issues or authenticating a host with a JSON file alone."
---

# Did the Server Act on My GitHub Issue?

> Historical account | The incident and its conclusions retain their original context. Use the pinned exercise below to inspect a receipt today; it does not reenact a production deployment. Fix stale navigation rather than rewriting the record.

I wanted a remote start button. Open a GitHub issue, wait a few minutes, then check the login page. There was a simple way to find the flaw in that test. **Skip opening the issue. The test still passes.**

Consider an app that writes a research brief every morning. The web process serves past reports. A worker produces the next one. The worker stopped last night, but yesterday's brief still loads. If I request a start and refresh the page, it loads again. I could even switch off the program that receives start requests without affecting that test.

I need answers to two questions. Did the host see the particular request I just sent? Which process did it start, if any?

## What confirms completion of an issue?

In an empty practice directory, use Node.js 26.15.1 and npm. Installing [the pinned package](https://www.npmjs.com/package/@fundlix/suite/v/0.5.1) needs network access and writes package files and dependencies here. The exercise itself only reads a synthetic example and prints to the terminal. No key, database or model call is needed.

```sh
npm init -y
npm install --save-exact --ignore-scripts --no-audit --no-fund @fundlix/suite@0.5.1
./node_modules/.bin/agent-engineering-suite ops status node_modules/@fundlix/suite/skills/aes-ops/example.json --issue 17
```

Find issue 17, SUCCEEDED in its history, and source: saved-events. These are synthetic saved events, not a service start. This is a separate exercise, not a replay of the historical run below.

## Give the issue one job

[Tencent Cloud Automation Tools (TAT)](https://cloud.tencent.com/document/product/1340/52695) can run commands on an instance. Where cloud permissions and auditing are already in place, letting a restricted identity invoke a registered command is a straightforward option. A team with Jenkins could use a controlled execution node. My priority was keeping the final decision about services and approved versions on the host, even if I replaced GitHub Actions later.

The [Fundlix application roadmap](https://github.com/hpoenixf/fundlix/blob/4be1720d128296f9d986f9cf0c65022f9b60ad0c/docs/plan/application-integration-roadmap.md) raises a useful question about event triggers. How do we keep a predefined action from becoming an arbitrary command? Here is a synthetic single-host design. The public application repository builds and verifies packages. An operator opens an issue titled `/start stage` in a separate private repository. Actions records the request. The host polls for it over an outbound connection. The public repository needs no cloud credentials, and the button needs no inbound management port. Polling adds latency, and the receiver itself has to start at boot.

```mermaid
flowchart TD
  A["New issue in the private repository"] --> B{"Actor and action authorized?"}
  B -->|No| C["Reject request"]
  B -->|Yes| D["Record an expiring request"]
  D --> E["Host pulls and checks local registration"]
  E --> F["Start only missing roles"]
  F --> G["Host returns its observations"]
  G --> H{"Matches the original request?"}
  H -->|Yes| I["Report roles started or already running"]
  H -->|No| J["Leave outcome unconfirmed"]
```

Keep the input small enough to review at a glance. Handle only newly opened issues. Check the repository and actor by numeric ID, then look up the actor's permissions for the environment. Require the exact title `/start stage` or `/start production` and an empty body. Labels grant no authority. Editing an old issue, adding a comment or appending a version to the title produces no command.

[GitHub's guidance on script injection](https://docs.github.com/en/actions/concepts/security/script-injections) specifically calls out issue titles. Read the title from the event JSON and map it to a fixed value. By the time a shell script checks a title interpolated directly into its `run` block, the shell may have parsed it as code.

The host uses read-only credentials to fetch a small file from a protected branch. Limit its size, fields and lifetime. Restrict writes too. Anyone able to bypass review and write requests directly can effectively trigger the operation. The host looks up the approved installation for the environment locally. The request carries no installation path, download URL, service name or script. Version changes go through the [release process](/en/articles/agent-app-fixed-preview-release). See the [Fundlix operations guide](/en/articles/fundlix-operations-panorama) for the handoff.

## A failure before the first network call

I reduced an import from a neighboring Python file to two lines. Try this in an empty directory. It creates two sample files.

```sh
printf 'VALUE = 42\n' > article_helper.py
printf 'from article_helper import VALUE\nprint(VALUE)\n' > queue.py
python3 -B queue.py
python3 -I -B queue.py
```

The first command prints `42`. The second raises `ModuleNotFoundError`. Python's [isolated mode](https://docs.python.org/3/using/cmdline.html#cmdoption-I), often useful in CI, removes the script directory from the module search path. A test runner can import the function while the real entry point fails before it writes a request. No amount of debugging host permissions will turn up that file.

A small example can locate its trusted code directory with `Path(__file__).resolve().parent` and explicitly add it to the import path. A packaged application can install its dependencies in a fixed environment. The regression test I keep launches a subprocess from a different working directory with the workflow's exact `-I -B` flags, then checks its exit code and output. That exercises the entry point too.

## Try yesterday's correct answer on today's request

Suppose issue 42 requests a start in staging. The host finds a healthy web process and starts only the worker. Both roles report ready, both show version 2.0.3, their package digests agree and there is one scheduler lease. All of that sounds convincing. Yesterday's successful start could have produced the same report.

I give each new request a fresh challenge. Generate 32 bytes with a secure random source and encode them as 64 lowercase hexadecimal characters. The host hashes the ASCII text of those characters with SHA-256 and returns the digest. The receiver retains the original request and checks the following.

| Check | What it catches |
| --- | --- |
| Environment, issue number and challenge digest | A different environment or an earlier response |
| Creation time ≤ observation time ≤ now, with the request still valid | A stale cache entry, clock problems or excessive delay |
| Each role's package digest against the approved digest | Both roles agree because both run the same old package |
| Readiness, one scheduler lease and the list of roles actually started | Only the web process is healthy, or a no-op is reported as a start |

Two details matter. **The challenge only associates a receipt with a request.** Anyone who can read the request can calculate the digest. Fetch receipts through an authenticated channel, such as a result endpoint written by the controlled host. Verify service identity, restrict reads and writes, and disable caching. Probe the public login page separately.

Also, reading a valid receipt twice within the window can produce two matches. To prevent duplicate execution, the host records request IDs and progress durably under a write lock. Return the original outcome for a completed request. If execution stopped halfway, inspect the actual state first. A system with one outstanding request can keep the highest processed issue number per environment and reject late arrivals below it. For concurrent requests, keep separate records. A higher number could otherwise displace a legitimate earlier request.

## Did the host claim the request before the window closed?

One staging preflight left us with a registration and no result in GitHub. The window closed. When we traced the original record in the host journal, we found delivery 59 seconds after registration. The service handling that file rejected the input a second later. Its old error line omitted the issue number, so the link came from the same file and the single invocation that followed. **Calling the timeout an unclaimed request would have sent us looking for a network fault instead of checking the input.**

The host now records acceptance and the start of execution separately. The final receipt retains both times. Actions fills in any stages it missed between polls, even for short operations. These sanitized observations came from a different, read-only staging check on December 21, 2026. All times are UTC+8.

| Time | Event | Observation |
| --- | --- | --- |
| 14:59:17 | `QUEUED` | Actions confirmed registration and started waiting |
| 14:59:29 | `CLAIMED` | The host accepted the request. Later checks could still block it |
| 14:59:29 | `RUNNING` | The host started the check |
| 14:59:36 | `SUCCEEDED` | Actions verified the final receipt for this check |

Both roles were running, one scheduler lease was held and the restart list was empty. To learn which role a start request brought up, read that operation's own result. The host and the runner also have separate clocks. Differences between adjacent rows are poor measurements of network latency.

## Replay a timeout locally

Install [Suite 0.4.0](https://www.npmjs.com/package/@fundlix/suite/v/0.4.0) in an empty npm project. The package ships a fictional preflight for issue 17, separate from both the live check and the Python start receipt. After installation these commands work offline.

```sh
npm install --ignore-scripts --no-audit --no-fund @fundlix/suite@0.4.0
cli=./node_modules/.bin/agent-engineering-suite
sample=node_modules/@fundlix/suite/skills/aes-ops/example.json
"$cli" ops status "$sample" --issue 17
"$cli" ops doctor "$sample"
```

With all four events, `doctor` exits with 0. Keep the first three, replace the outcome with a timeout and save a separate file.

```sh
node -e 'const e = require("./" + process.argv[1])
e[3].status = "UNKNOWN"
e[3].code = "TIMEOUT"
console.log(JSON.stringify(e))' "$sample" > interrupted.json
"$cli" ops doctor interrupted.json
```

The exit code is now 1. The claim remains `confirmed`, `lastConfirmed` is `RUNNING` and `retryAuthorized` is `false`. Follow the original request to find the outcome. A queue record alone leaves the claim `unobserved`. Only the issuer can establish that a request expired unclaimed. This host supplies no such proof for `EXPIRED`.

For your own request, find the Actions job for the original issue, even if the job failed. Save the log containing `Ops event ` lines locally and substitute your issue number in `"$cli" ops status job.log --issue 17`. Check the environment and operation, then read each group by `requestId`. A missing file or an invalid event sequence makes `doctor` exit with 2. The [parser](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.4.0/skills/aes-ops/scripts/ops.mjs) checks saved observations. Verify their origin and freshness against the original job.

## What if every line is green but the handoff is missing?

Use the same shell and the synthetic production log for Issue 42. Run it once intact, then remove just the handoff events.

```sh
file=node_modules/@fundlix/suite/skills/aes-ops/production.json
"$cli" ops production "$file" --issue 42
node -e 'const rows = require("./" + process.argv[1])
console.log(JSON.stringify(rows.filter(r => r.operation !== "handoff")))' "$file" > checks-only.json
"$cli" ops doctor checks-only.json
"$cli" ops production checks-only.json --issue 42
```

The full sample returns `complete: true`. With only the two checks, `doctor` exits 0 because every saved request succeeded. The final command exits 1 with `firstUnconfirmed: "handoff"`. Find the original job before deciding what happened. A missing export and a missing handoff look identical in this file.

For the single-Issue workflow, the three requests must share an Issue and follow the order `release-check`, `preflight`, `handoff`. Use `ops status` for older workflows with separate Issues. Even the complete sample reports `liveVerified: false`. Check the host receipt for both roles, the archive digest, one lease and open ingress.

## Change one value

The [offline example and instructions](https://github.com/hpoenixf/fundlix/tree/f9a5309444f4190e4b05f9168b2851f34be9bae9/examples/start-receipt) include two Python files. Download them into the same empty directory. This teaching format uses a 15-minute window and needs no GitHub account or cloud instance.

```sh
python3 -I -B test_verify.py -v
```

In the manual exercise, the first check prints `started` and returns 0. Keep the entire receipt, including the issue number, and change only the challenge in the request. The second check prints `unconfirmed` and returns 1. That mismatch is deliberate. On a genuinely new request with both roles healthy, the host should report `already-running` with an empty list of started roles.

The state I most want next to the button is “still waiting for confirmation.” The host may have started the worker while the response is still in transit. Keep the original request number visible and let the operator check again. Automatically escalating to a restart could interrupt the very job that just recovered.

Even after the host confirms that it started the worker, [how do we know it produced today's brief only once](/en/articles/agent-app-durable-job-queue#when-the-web-app-fails-why-keep-the-worker-running)?
