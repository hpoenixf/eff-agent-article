---
layout: page
title: "Fundlix: Verifiable Research for Wealth Management and Investing"
description: "Fundlix is an open-source research workspace for wealth management and investing. Use existing examples in ETF comparison, financial statement verification, and holdings records to trace a report back to its sources."
---

<OpenEtfTopic language="en">
<template #module-map>

<!-- open-module-map:start -->
<div class="vp-doc" style="max-width: 1440px; margin: 24px auto; padding: 0 24px;">

<a id="module-map"></a>
## Read the six-layer map by module and capability

Select a card to open its corresponding article. Expand, zoom and scroll the map. The map is a reviewed snapshot of bounded Fundlix public implementation, not individual module qualification or a production acceptance claim.

**Reviewed module snapshot v2.2.2** · 41 modules + 8 call-sites (not counted as modules) · [Formal release map source](https://github.com/hpoenixf/fundlix/tree/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4) · [Reviewed implementation baseline](https://github.com/hpoenixf/fundlix/tree/6d8161d8e007b191c7cf573f59741ab39658c211) · [Code and verification limits](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/docs/module-status.md)

Formal source releases, this fixed module map, and production deployment are separate facts. Each of the 41 modules has a distinct primary reading article, an editorial assignment rather than new upstream coverage qualification. Call-sites point to related reading without increasing the module count. Earlier maps remain historical snapshots.

<PanoramaViewer src="/fundlix-article/visuals/fundlix/module-map.svg" label="Fundlix six-layer map: select a module to read its article" :canvas-width="2240" :canvas-height="2650">
<div style="overflow: auto; max-width: 100%;">
<object type="image/svg+xml" data="/fundlix-article/visuals/fundlix/module-map.svg" style="display:block;width:1320px;max-width:none;height:1562px;" aria-label="Fundlix six-layer map: select a module to read its article">
<a href="/fundlix-article/visuals/fundlix/module-map.svg">Open clickable SVG</a>
</object>
</div>
</PanoramaViewer>

[Open the interactive SVG directly](https://hpoenixf.com/fundlix-article/visuals/fundlix/module-map.svg)

<section aria-label="Public business module extension" style="margin: 24px 0; padding: 16px; border: 1px solid var(--vp-c-divider); border-radius: 12px;">

### L4 · Domain module extension (editorial map)

The following 2 independent reading topics have corresponding public implementation in a fixed formal release but were not drawn in the original map. They are editorial additions, leaving the original 41 modules + 8 call-sites unchanged, not unreleased development claims. The reading map now has 43 distinct module articles.

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%, 280px),1fr));gap:12px;">
<article style="padding:16px;border:1px solid var(--vp-c-divider);border-radius:10px;background:var(--vp-c-bg-soft);"><a class="editorial-module-card" href="https://hpoenixf.com/fundlix-article/en/articles/fundlix-household-ledger-cashflow" style="font-weight:650;">Household Ledger and Cash Flow ↗</a><p style="font-size:0.9rem;margin:8px 0;">Monthly flows, ledger revisions and household authorization are in the formal release; multi-month cash flow and policy enhancements are development work, not released.</p><a href="https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/household/workspace.mts">Fixed source</a> · <a href="https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/household.test.mjs">Related test</a></article>
<article style="padding:16px;border:1px solid var(--vp-c-divider);border-radius:10px;background:var(--vp-c-bg-soft);"><a class="editorial-module-card" href="https://hpoenixf.com/fundlix-article/en/articles/fundlix-life-wealth-planning-constraints" style="font-weight:650;">Life and Wealth Planning ↗</a><p style="font-size:0.9rem;margin:8px 0;">Cash floors, retirement/career-break constraints and synthetic scenario comparisons; bounded assumptions, not a return or decision promise.</p><a href="https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/finance/planning/career-break.mts">Fixed source</a> · <a href="https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/planning-comparison.test.mjs">Related test</a></article>
</div>
</section>

<details>
<summary>Original map article links by module (same destinations)</summary>

### L1 · Inputs & triggers

- **CLI** → [The CLI wrote JSON. Why can't my automation read it?](https://hpoenixf.com/fundlix-article/en/articles/cli-json-errors-beyond-stderr) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/cli.mjs) · Offline demo / explicit submit
- **Research Project** → [Bring Your Own Documents to an Agent: From the First Report to a Resumable Research Project](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-research-project-workshop) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/research-project/eval-handoff.mts) · Explicit key, same Run, no judge
- **Research Materials** → [Why a Research Report Must Become an Asset Before an Agent Can Reuse It](https://hpoenixf.com/fundlix-article/en/articles/agent-research-assets-identity-version-lifecycle) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/research-project/materials.mts) · Enabled local Owner Workspace only
- **Schedule** → [Scheduled Research Beyond a Conversation](https://hpoenixf.com/fundlix-article/en/articles/agent-autonomous-scheduled-research) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/schedule/tasks.mts) · Separate start and single lease
- **Daily Research Watch** → [Daily Personalized Research Is Not Just Repeating a Prompt](https://hpoenixf.com/fundlix-article/en/articles/agent-personalized-daily-research-cache) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/schedule/daily-watch.mts) · No live delivery qualification

### L2 · Identity, session & context

- **Session** → [Checkpoint System Design: What Does an Agent Save, and What Lets It Continue?](https://hpoenixf.com/fundlix-article/en/articles/agent-checkpoint-ownership-and-recovery) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/session/checkpoint-transition.mts) · Session owns final fenced writes
- **Conversation** → [Keep Chatting Is Not Keep Executing: Agent Conversation Admission and Task Continuation](https://hpoenixf.com/fundlix-article/en/articles/agent-conversation-admission-task-continuation) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/conversation/progress.mts) · Disconnect does not cancel the run
- **Temporal** → [When an Agent Says Today: User Time and Market Sessions](https://hpoenixf.com/fundlix-article/en/articles/agent-temporal-semantics-market-calendar) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/temporal.mts) · Zone anchor, not market calendar
- **Context** → [Agent Context Governance Panorama · Practice: From the First Request to Long-Term Memory](https://hpoenixf.com/fundlix-article/en/articles/agent-context-governance-actions) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/recent-context/dispatch.mts) · No PDF or scheduled attachment
- **Compaction** → [Main Context Compaction Without Rewriting Facts](https://hpoenixf.com/fundlix-article/en/articles/agent-main-run-context-compaction) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/compaction.mts) · Opt in; keep originals and final slot
- **Memory** → [Memory: From Saving and Recall to Safe Forgetting](https://hpoenixf.com/fundlix-article/en/articles/026-agent-memory-forget-durable-effects) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/memory/library.mts) · Exact selection or temporary opt-out
- **Human Interaction** → [After an Agent Asks: Durable Human Response Adoption](https://hpoenixf.com/fundlix-article/en/articles/agent-durable-human-interaction-response-adoption) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/human/response.mts) · Eligible owner research, not approvals
- **Specialist Profile** → [A Custom Expert Should Be More Than a Prompt Field](https://hpoenixf.com/fundlix-article/en/articles/agent-custom-expert-from-prompt-to-recovery) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/child/specialist-profiles.mts) · Inherit original task boundaries
- **Skill** → [How Is a Skill Different from a Prompt?](https://hpoenixf.com/fundlix-article/en/articles/agent-skill-from-markdown-to-callable-research) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/skills/catalog.mts) · Instructions add no authority

### L3 · Agent decisions & execution

- **Worker** → [A Timer Is Not a Queue: Timely and Recoverable Agent Jobs](https://hpoenixf.com/fundlix-article/en/articles/agent-app-durable-job-queue) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/worker.mts) · Unknown outcomes never replay
- **Admission** → [Why the Next Model Request Still Queues After HTTP 200](https://hpoenixf.com/fundlix-article/en/articles/agent-provider-admission-capacity-lease) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/admission/owner.mts) · Legacy transaction paths remain
- **Gateway** → [Provider: Why a Unified API Still Needs Shared Admission](https://hpoenixf.com/fundlix-article/en/articles/agent-provider-architecture-and-admission) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/providers/openai-responses.mts) · Terra tools; no Go fallback
- **Runtime** → [A Research Agent Needs More Than Tools: Model, Harness, and Loop](https://hpoenixf.com/fundlix-article/en/articles/etf-agent-model-harness-research-loop) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/recovered-history.mts) · Cold read cannot redispatch work
- **Hooks** → [Multi-Ecosystem Hooks: Claude, Pi and Codex](https://hpoenixf.com/fundlix-article/en/articles/agent-multi-ecosystem-hook-execution) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/tools/hooks.mts) · Original control plane applies
- **Run Control** → [Run Termination, Stage Budgets and Safe Recovery](https://hpoenixf.com/fundlix-article/en/articles/agent-veto-authority-and-run-termination) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/run-control.mts) · Original import and authority retained
- **Main → Child** → [Subagent Panorama: Independent Context, Specialist Work and Real Handoffs](https://hpoenixf.com/fundlix-article/en/articles/agent-subagent-context-specialization) · Call-site reading · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/child/execution.mts) · Original Session / Root budget
- **Child Lifecycle** → [Subagent Panorama: Independent Context, Specialist Work and Real Handoffs](https://hpoenixf.com/fundlix-article/en/articles/agent-subagent-context-specialization) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/child/execution.mts) · Late-result fence / cold recovery
- **Action Confirmation** → [Models Understand; Code Authorizes: Run-Scoped Authorization Through Recovery](https://hpoenixf.com/fundlix-article/en/articles/011-model-understands-code-authorizes) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/actions/confirmation.mts) · CLI reminders and one-time adapter

### L4 · Tools & domain capabilities

- **Tool Host** → [Observing the Tool-to-Model Input Lifecycle](https://hpoenixf.com/fundlix-article/en/articles/agent-tool-lifecycle-and-model-input) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/tools/host.mts) · Host retains authorization and dispatch
- **MCP** → [MCP Host: From Discovery to Usable Tools](https://hpoenixf.com/fundlix-article/en/articles/mcp-host-from-discovery-to-consumption) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/mcp/session.mts) · New scope; no uncertain call replay
- **Trusted Plugin** → [Extension Host: From Feature Phone to Smartphone](https://hpoenixf.com/fundlix-article/en/articles/020-agent-extension-host-smartphone) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/tools/plugins.mts) · Not a JavaScript sandbox
- **Web Acquisition** → [Web Research: From Search to Deep Reading](https://hpoenixf.com/fundlix-article/en/articles/021-agent-web-research-from-search-to-deep-reading) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/web/acquisition.mts) · Opt-in; existing access rules apply
- **PDF** → [PDF: From Text to Evidence](https://hpoenixf.com/fundlix-article/en/articles/024-agent-pdf-from-text-to-evidence) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/gui-host/live-config.mts) · Explicit consent; text layer only
- **Result / ResultRef** → [Externalized Results and Input Completeness](https://hpoenixf.com/fundlix-article/en/articles/tool-results-outside-model-context) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/result-store.mts) · Source version ≠ selection
- **Retrieval** → [RAG Recall Looks Great. Why Doesn’t That Prove the Agent Found the Right Financial Evidence?](https://hpoenixf.com/fundlix-article/en/articles/rag-retrieval-evaluation-evidence) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/memory/retrieval.mts) · Search hit ≠ acquired original
- **Knowledge** → [The RAG Lifecycle: From Document Ingestion to Cited Answers](https://hpoenixf.com/fundlix-article/en/articles/agent-knowledge-retrieval-end-to-end) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/knowledge/current.mts) · Local index; no shared vector service
- **Calculation** → [Exact Numbers Are Not Correct Investments: A Numeric Kernel for Units, Rounding, and Residuals](https://hpoenixf.com/fundlix-article/en/articles/agent-numeric-kernel-exact-units-rounding) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/core/calculation.mts) · Same arithmetic and output bytes
- **Child Results** → [How Do We Know the Main Agent Actually Used a Specialist’s Findings?](https://hpoenixf.com/fundlix-article/en/articles/agent-subagent-contribution-evidence) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/child-results.mts) · Advice is not original evidence

### L5 · Publication & delivery

- **Main → Report** → [Why Saved HTML Can Still Fail Delivery](https://hpoenixf.com/fundlix-article/en/articles/agent-html-evolution-challenges) · Call-site reading · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/report.mts) · Completion claims need receipts
- **Report** → [Why Saved HTML Can Still Fail Delivery](https://hpoenixf.com/fundlix-article/en/articles/agent-html-evolution-challenges) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/report.mts) · Bytes, manifest and original receipt
- **Financial Report** → [From two financial filings to a chart someone can recompute](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-recompute-financial-chart-workshop) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/finance/report/financial-report-report.mjs) · CLI only; no model or OCR
- **Artifact / Revision** → [A Report Is Generated: Why Can’t It Be Shared Yet?](https://hpoenixf.com/fundlix-article/en/articles/agent-artifact-version-access-sharing) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/store.mts) · File exists ≠ published answer
- **Publication** → [Publication: Why Answers Need Their Own Delivery System](https://hpoenixf.com/fundlix-article/en/articles/019-agent-answer-publication) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/publication.mts) · Ordered recovery is opt-in
- **Report Review** → [After the report: source checks, specialist work, and independent review](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-report-review-workshop) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/review.mts) · Advisory review, not certification

### L6 · User interfaces

- **Loopback Reader** → [The Agent Answered. How Do You Know It Delivered?](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-prove-delivery) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/reader/server.mts) · Local HTTP, not full Web UI
- **Local Research GUI** → [Keep Chatting Is Not Keep Executing: Agent Conversation Admission and Task Continuation](https://hpoenixf.com/fundlix-article/en/articles/agent-conversation-admission-task-continuation) · Call-site reading · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/gui-host/server.mts) · Existing Owner PostgreSQL only
- **Account Site** → [Migrating Agent Sign-In Without Losing Research Identity or Permissions](https://hpoenixf.com/fundlix-article/en/articles/agent-app-identity-provider-migration) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/account/postgres-workspace.mts) · No automatic Worker or migration
- **CLI Delivery Eval** → [The Agent Answered. How Do You Know It Delivered?](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-prove-delivery) · Call-site reading · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/public-eval-cli.mjs) · Offline; not answer-quality scoring
- **Portable Report Bundle** → [The Agent Answered. How Do You Know It Delivered?](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-prove-delivery) · Call-site reading · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/report-bundle-cli.mjs) · Public citations and checksums
- **ETF Snapshot Compare** → [From two financial filings to a chart someone can recompute](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-recompute-financial-chart-workshop) · Call-site reading · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/etf-compare-cli.mjs) · Local JSON/CSV; no fetching
- **Skill Author Preflight** → [How Is a Skill Different from a Prompt?](https://hpoenixf.com/fundlix-article/en/articles/agent-skill-from-markdown-to-callable-research) · Call-site reading · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/skill-preflight-cli.mjs) · Host authority stays separate
- **Self-host Recovery** → [From Pull Request to Production: AI-Assisted Deployment and Operations at Fundlix](https://hpoenixf.com/fundlix-article/en/articles/fundlix-operations-panorama) · Call-site reading · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/docs/deployment-recovery.md) · Isolated fixtures; no hosted promotion
- **Guest Session** → [How Does an Agent Keep Each User’s Research Private?](https://hpoenixf.com/fundlix-article/en/articles/agent-account-identity-private-scope) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/guest/site.mts) · Off by default; no owner data
- **Owner Portfolio** → [Bringing Personal Holdings into an Agent: A Verifiable Ledger for Read-Only Research](https://hpoenixf.com/fundlix-article/en/articles/portfolio-mcp-readonly-investment-data) · Primary article · [Release code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/portfolio-ledger/cli.mjs) · Local input; no hosted GUI

</details>

Dashed cards represent call-sites of existing modules, not additional modules. Article links provide reading navigation only; existing coverage qualification and historical evidence remain unchanged. The GitHub README image is a preview; interactive card navigation is available here.

</div>
<!-- open-module-map:end -->

</template>
</OpenEtfTopic>
