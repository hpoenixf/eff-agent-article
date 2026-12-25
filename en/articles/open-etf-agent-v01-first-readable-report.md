---
title: "Start with a Report You Can Read Back: Fundlix v0.1"
description: Run the fixed offline example to inspect source identity, tool execution, partial writes, and independent file readback, then separate known facts from gaps in a real-model rejection.
readingBrief:
  takeaways:
    - "v0.1 connects reading, calculation, saving, and cross-process readback. Scripted actions do not prove model comprehension."
    - "Reports may cite only sources read in that run, but valid source identities do not establish support for every claim."
    - "If saving fails partway, report the files already written and inspect them before deciding whether to retry."
    - "Reading the original file checks persistence, not browser delivery or resumable execution."
    - "One real-model run was rejected before calculation and produced no report. Missing original arguments leave the rejection reason unresolved."
  appliesTo:
    - "Readers using the fixed v0.1 offline example to inspect sources, tool effects, and saved reports."
  notFor:
    - "A current feature manual or proof of investment quality, browser delivery, or durable recovery."
---

# Start with a Report You Can Read Back: Fundlix v0.1

> For the later system design, start with [From the First Report to a Resumable Research Program — Fundlix’s Second Stage](./open-etf-agent-v010-system-design.md). This article preserves the v0.1 engineering starting point.

After reading an article about agent architecture, a natural question remains: how do these components actually run together?

We have already written about tool calls, context, memory, subagents, and publication. Putting all of them into the public project on day one would make it harder to see which responsibilities a task needs immediately and which ones emerged from later problems.

Fundlix therefore starts with something smaller: **read two documents, compare them, save a report, and let another process read back the same file.**

v0.1 makes that engineering path publicly available. Its default example uses a script to choose actions while executing real reads, calculations, and saves. This lets us inspect how the program works; it does not establish whether a real model understands the documents. This article explains the first path. Later increments will connect runnable source code to the module articles we already have.

This is a pinned historical experiment, not an installation guide for the latest version. For current installation instructions see the [project README](https://github.com/hpoenixf/fundlix).

## Choose a question whose answer can be checked

The example uses neither personal holdings nor a market-data service. We wrote two synthetic product guides for Atlas versions A and B.

The question is straightforward:

> What changed in the free edition's export capabilities? Which conditions stayed the same? Save the comparison with its sources.

A supports CSV, while B adds Markdown. Both require an online connection when exporting. The guides also describe enterprise capabilities, so “B supports a feature” does not automatically mean “B's free edition supports it.”

Another question compares export limits: 120 rows per export in A and 300 in B. Three different results must remain distinct:

| Question | Result |
| --- | --- |
| How much larger is B than A? | 180 rows/export |
| How many times A is B? | 2.5 |
| What is the increase relative to A? | 1.5, or 150% |

These numbers do not demonstrate investment skill. They make the original inputs, units, denominator, and report wording independently inspectable. Similar distinctions matter in financial research, but a synthetic product example cannot establish that the system has completed real investment research.

Acceptance in this phase concerns only the Runtime: faithful arguments and sources, lawful execution or rejection, and accurate budgets, state, partial effects, and file receipts. Incorrect model wording may be recorded as an observation; it does not make the Runtime fail, and we do not repeatedly adjust the prompt until an answer looks like a pass.

The complete questions and materials are in the [fixed-version fixtures](https://github.com/hpoenixf/open-etf-agent/tree/f9370b81beef84199293120ee23d245bb0129553/fixtures). Readers do not need accounts or private data to begin.

## Keep three core responsibilities

This version has no database, background service, or plugin system. The CLI accepts a task, and three components support the loop:

- **Model Gateway:** converts a response into either proposed tool calls or final text. An unfinished protocol response or incomplete JSON arguments cannot become executable actions.
- **Runtime:** maintains messages, pairs calls with results, and enforces round limits, tool budgets, timeouts, and cancellation.
- **Tool Host:** defines the available tools, validates their arguments, performs reads, calculations, and saves, and returns the observed effects.

The model can propose `read_page`, `calculate_change`, and `save_report`. It cannot choose arbitrary file paths. Nor can the sentence “the report has been saved” produce a successful receipt by itself.

This follows the approach of starting with a sufficiently simple composition and adding complexity when needed. Anthropic discussed that trade-off in its 2024 article [Building effective agents](https://www.anthropic.com/research/building-effective-agents). Our concrete choice here is to solve only the handoff from local documents to a report. Future capabilities need a new problem to justify them rather than an entire platform built in advance.

Read the source in execution order: [cli.mjs](https://github.com/hpoenixf/open-etf-agent/blob/f9370b81beef84199293120ee23d245bb0129553/src/cli.mjs) → [runtime.mjs](https://github.com/hpoenixf/open-etf-agent/blob/f9370b81beef84199293120ee23d245bb0129553/src/runtime.mjs) → [tools.mjs](https://github.com/hpoenixf/open-etf-agent/blob/f9370b81beef84199293120ee23d245bb0129553/src/tools.mjs). There is no need to learn dozens of module names first.

## A completed read needs a concrete identity

`read_page` returns more than text. It includes the document ID, version, physical page number, and text hash. The Tool Host records the pages actually acquired during this run.

When saving, the model may cite only source IDs in that acquired set. Unknown sources, duplicate sources, and model-invented file paths cannot become a valid save request.

This addresses a specific problem: someone receiving the report can find the page content acquired at the time, rather than reopen a “latest version” that may since have changed.

However, **reading a page does not establish that every sentence in the report is supported by that page.** The v0.1 save checks own source identity, not semantic judgment. Confusing free and enterprise editions or omitting the online requirement remains a separate reading and content-quality issue.

The example's actions and wording come from a [transparent scripted adapter](https://github.com/hpoenixf/open-etf-agent/blob/f9370b81beef84199293120ee23d245bb0129553/src/fixture-gateway.mjs). It first proposes page reads, then uses real tools to calculate or save. It does not copy a prepared report file and present it as an execution result. This script makes engineering boundaries repeatable, but it is not evidence of a real model's document comprehension.

## A real fix: the file was written, but the task failed

The save path was intended to produce both a report and a source manifest: `report.md` holds the body, while `manifest.json` holds source snapshots and the file receipt.

An independent review introduced a small fault: occupy the manifest destination before saving. The report was successfully written, but the second step failed because it could not overwrite the existing file.

Returning only “tool failed” would hide the change already made on disk. Returning complete success would conceal the missing source manifest. Automatically retrying would also be inappropriate because the first write still existed.

The fix did not pretend the two writes formed an atomic transaction. Instead, it carried known partial effects through to the Runtime:

```json
{
  "status": "failed",
  "receipt": null,
  "partialEffects": [
    {
      "callId": "save",
      "name": "save_report",
      "partialPaths": ["report.md"]
    }
  ]
}
```

This is an excerpt of the result returned in the test. The report remains, the pre-existing manifest is not overwritten, and no complete save receipt is issued. The caller knows to inspect existing artifacts before attempting another write.

The [regression test](https://github.com/hpoenixf/open-etf-agent/blob/f9370b81beef84199293120ee23d245bb0129553/test/review.test.mjs) preserves this fault. It was a controlled local experiment, not a production incident. The useful improvement in this small version is that a failure result now accurately describes what already happened.

The same review also found that descendant directories should not be created before an unsafe symlink ancestor is rejected. The implementation now checks existing ancestors before creating missing directories. This protection assumes a trusted, single-user output root; it is not an operating-system sandbox against a hostile process running as the same user.

## Check that the file is the one just saved

A normal run creates its own directory containing:

```text
report.md
manifest.json
run.jsonl
```

The manifest preserves source snapshots and the report's byte length and SHA-256. Validation lets the CLI child process exit, then reads the report bytes from the test process and compares them with the receipt. Reading does not invoke the model again or generate a new answer that merely looks identical.

“Independent readback” describes what the test actually does. The CLI does not secretly start a reader service, and this does not establish that a user has opened the report in a browser. JSONL is diagnostic data, not an executable recovery checkpoint.

That distinction determines the next increment. Browser reading needs a reader and download path. Interrupted execution needs persistent execution identity and a recovery protocol. The existence of a file cannot stand in for either capability.

## Run the fixed version

Use the following commands in a new local directory with Node 26.11.1–26.x. v0.1 has no third-party dependencies.

```bash
git clone https://github.com/hpoenixf/open-etf-agent.git
cd open-etf-agent
git switch --detach f9370b81beef84199293120ee23d245bb0129553

npm ci --offline --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm run demo -- --case document-compare --output runs/article-v01
```

Each `directory` in the CLI output points to its report, source manifest, and diagnostic record. To focus on numeric conventions, run `npm run demo -- --case T3`. To inspect exact file readback, see the checks performed after child-process exit in `test/cli.test.mjs`.

These offline commands have [execution records at the fixed version](https://github.com/hpoenixf/open-etf-agent/blob/f9370b81beef84199293120ee23d245bb0129553/docs/verification/observations.md). The CLI in this snapshot still blocks live requests; the default example does not silently call a model. The real-model observation below came through a separate, bounded validation entry point. It does not change what the default commands run.

## After connecting a real model: a run without a report

Later validation used a separate adapter to invoke the original v0.1 Gateway and Runtime, rather than placing a newer implementation under an older version's name. The adapter bounded requests and outputs and used the same synthetic materials. It was not the fixed snapshot's default CLI. The [verification summary](https://github.com/hpoenixf/open-etf-agent/blob/d075068ac99a6c798d012c46bff4fe0c33eb9979/docs/verification/live-v01-v05-first-batch.md) and [safe record](https://github.com/hpoenixf/open-etf-agent/blob/d075068ac99a6c798d012c46bff4fe0c33eb9979/docs/verification/live-v01-v05-first-batch.safe.json) preserve the observed path and its limits.

The run acquired page one from both A and B. Both model requests returned HTTP 200, but the subsequent `calculate_change` proposal was rejected during Tool Host validation. Calculation was not dispatched, and no report was produced. The run stopped with `TOOL_REJECTED`; successful requests were not presented as a completed task.

However, the original diagnostic record retained neither the exact rejected arguments nor the precise validation error. We can establish that rejection preceded dispatch, but cannot retrospectively determine whether that particular input was valid. Inventing a plausible cause would not close the gap. Rejection alone is not a Runtime bug, and absence of dispatch does not certify that this particular rejection was correct.

The later adapter now includes a safe proposal trace: facts such as missing required fields, finite numbers, field types, and unit shape, rather than arbitrary model text, credentials, or request headers. This makes the next occurrence easier to inspect; it cannot recover the missing historical arguments. The next check concerns whether the Host executed or rejected according to its existing rules, not whether repeated attempts eventually produced an attractive report.

This real-model run did not establish the report-save path, let alone exercise later versions' Skill, MCP, Child, Memory, or compaction mechanisms. Real file readback in the offline example and an unfinished save path under a real model are separate pieces of evidence. Preserving both makes the remaining gap visible.

## Continue through the existing module articles

v0.1 gets its own article to provide a practical starting point for the series. It answers one question: what is the smallest set of responsibilities needed to connect source documents, an execution, and a report that can be read back?

Later versions do not each need another equivalent architecture overview. Method and tool integration belong with the [MCP article](https://hpoenixf.com/fundlix-article/articles/mcp-host-from-discovery-to-consumption); externalized originals belong with [results and context](https://hpoenixf.com/fundlix-article/articles/tool-results-outside-model-context); summaries and long-lived preferences belong with [Main compaction](https://hpoenixf.com/fundlix-article/articles/agent-main-run-context-compaction) and [Memory](https://hpoenixf.com/fundlix-article/articles/026-agent-memory-forget-durable-effects). These links point to the existing Chinese articles.

Those articles will retain their own questions and history, then add the relevant version's minimal runnable implementation. When an advanced mechanism is absent from the public code, its boundary remains explicit. A similarly named function cannot count as full coverage.

The aim is to leave readers with a concrete path: run an example, understand the important branch, then change it and observe the result. The [public engineering repository](https://github.com/hpoenixf/open-etf-agent) preserves these fixed stages. If this progression from small, concrete problems is useful, a Star or a reproducible issue is welcome.

## How did later versions test the same idea?

<span id="what-you-can-reproduce-in-this-round"></span>

**From a file to its reader.** In v0.1, another process reopened the file. In v0.51.0, synthetic case T4 checked that a local HTTP reader obtained the same body and retained sources. Neither test judges the reasoning in the report. Try the [delivery workshop](./open-etf-agent-prove-delivery.md) or consult the [full version notes and original evidence](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/en/articles/open-etf-agent-v01-first-readable-report.md#L31-L88).

<span id="latest-public-entry-point-—-as-of-2026-10-31"></span>

**From a script to tool calls.** The [October 31, 2026 v0.15.2 snapshot](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/en/articles/open-etf-agent-v01-first-readable-report.md#L89-L94) records a separate fix for streamed tool-call fragments. It does not supply the missing cause of the v0.1 rejection.

<span id="where-to-continue-now-—-as-of-2026-10-28"></span>

**From saving files to resuming work.** The [October 28, 2026 v0.13 snapshot](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/en/articles/open-etf-agent-v01-first-readable-report.md#L95-L106) shows the same run adopting the original human response. That was neither an automatic background wakeup nor part of the first experiment.

<!-- agent-article-sync:guidance:start -->
Read the [complete Chinese version](../../articles/open-etf-agent-v01-first-readable-report.md?lang=zh). More articles are available in the [reading catalog](../catalog.md) and the [public collection](https://github.com/hpoenixf/fundlix-article). A Star is welcome if you would like to follow the connections between module articles and runnable code.
<!-- agent-article-sync:guidance:end -->

<span id="why-a-small-etf-investment-assistant-became-an-engineering-problem"></span>

## Project origins: historical notes from the first week

The project’s opening week, 26 August–2 September 2026, not a current Fundlix capability list. The initial request was to ask about holdings, market events and confirming proposed actions.

### Act One: The Chat Window Started with a Timeout

On 26 August, a full chat timed out while the minimal model probe returned probe-ok in about 5.9 seconds. Investigate data, tools, persistence and the UI separately rather than blaming the model for the whole chain.

### Act Two: An Answer Does Not Mean It Knows

Holdings start with fund units; a present valuation needs current NAV. Missing current records cannot establish an absence of gold exposure. A search that failed to carry the 2026 time range once returned the 2025 Fed meeting calendar.

### Act Three: The Scariest Failures Looked Successful

On 30 August a finished tool returned NOT_FOUND: a cleanup script removed the dated JSON report, leaving old HTML. Another report was overwritten by a lightweight one. On 2 September a root check passed while the page returned HTTP 500; restoring 200 did not establish full browser behavior. Verify actual bytes, identity and readback.

### Act Four: A Confirmation Button Is Far from an Actual Trade

The confirmation button submitted only proposal identity and a request identifier. The server still had to check authorization, version, freshness and limits. It was far from trading: no real ledger was written in that first-week flow.

### Context Grew Before the Codebase

Repeatedly supplying project context, records and generated files made the input grow. Materials were separated into always-read, read-on-demand and archived.

### Rough Architecture: The Model Above, the Facts Below

This was the earlier conceptual diagram of the model, facts and protected actions. It is historical, not the current architecture.

~~~mermaid
flowchart LR
  subgraph Facts["Readable facts"]
    Ledger["Portfolio ledger"]
    Market["Market data"]
    Research["Investment research"]
  end
  User["User question"] --> Model["Dialogue and model"]
  Model --> Access["Validate authorization and freshness"]
  Facts --> Access
  Access --> Draft["Draft analysis or recommendation"]
  Draft --> Confirm["User confirmation"]
  Rules["Fixed execution rules"] --> Gate["Backend revalidation"]
  Confirm --> Gate
~~~

### What Had We Built After One Week?

The first week produced a cautious assistant with source material and explicit gaps, not an automatic investor. Local tests, reachability and actual delivery were distinct.

### Lessons from That First Week

Timeouts, a wrong year, deleted and overwritten reports taught the same lesson: secure facts, permission and execution before expanding the model. See [Full earlier edition](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/en/articles/etf-assistant-engineering-origins.md).
