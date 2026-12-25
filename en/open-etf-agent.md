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

Formal source releases, this fixed module map, and production deployment are separate facts. Later releases have their own records. Earlier maps remain historical snapshots and do not establish current module counts.

<PanoramaViewer src="/fundlix-article/visuals/fundlix/module-map.svg" label="Fundlix six-layer map: select a module to read its article" :canvas-width="2240" :canvas-height="2650">
<div style="overflow: auto; max-width: 100%;">
<object type="image/svg+xml" data="/fundlix-article/visuals/fundlix/module-map.svg" style="display:block;width:1320px;max-width:none;height:1562px;" aria-label="Fundlix six-layer map: select a module to read its article">
<a href="/fundlix-article/visuals/fundlix/module-map.svg">Open clickable SVG</a>
</object>
</div>
</PanoramaViewer>

[Open the interactive SVG directly](https://hpoenixf.com/fundlix-article/visuals/fundlix/module-map.svg)

<details>
<summary>Article links by module (same destinations as the map)</summary>

### L1 · Inputs & triggers

- **CLI** → [Agents in 15 Minutes](https://hpoenixf.com/fundlix-article/en/articles/agent-in-15-minutes) · Overview
- **Research Project** → [Bring Your Own Documents to an Agent: From the First Report to a Resumable Research Project](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-research-project-workshop) · Workshop
- **Research Materials** → [Why a Research Report Must Become an Asset Before an Agent Can Reuse It](https://hpoenixf.com/fundlix-article/en/articles/agent-research-assets-identity-version-lifecycle) · Module article
- **Schedule** → [Scheduled Research Beyond a Conversation](https://hpoenixf.com/fundlix-article/en/articles/agent-autonomous-scheduled-research) · Module article
- **Daily Research Watch** → [Scheduled Research Beyond a Conversation](https://hpoenixf.com/fundlix-article/en/articles/agent-autonomous-scheduled-research) · Module article

### L2 · Identity, session & context

- **Session** → [Agent Execution Identity Panorama: From a Conversation to Model Turns—What Actually Continues?](https://hpoenixf.com/fundlix-article/en/articles/agent-task-session-run-worker-schedule) · Overview
- **Conversation** → [Keep Chatting Is Not Keep Executing: Agent Conversation Admission and Task Continuation](https://hpoenixf.com/fundlix-article/en/articles/agent-conversation-admission-task-continuation) · Module article
- **Temporal** → [When an Agent Says Today: User Time and Market Sessions](https://hpoenixf.com/fundlix-article/en/articles/agent-temporal-semantics-market-calendar) · Module article
- **Context** → [Agent Context Governance Panorama · Practice: From the First Request to Long-Term Memory](https://hpoenixf.com/fundlix-article/en/articles/agent-context-governance-actions) · Overview
- **Compaction** → [Main Context Compaction Without Rewriting Facts](https://hpoenixf.com/fundlix-article/en/articles/agent-main-run-context-compaction) · Module article
- **Memory** → [Memory: From Saving and Recall to Safe Forgetting](https://hpoenixf.com/fundlix-article/en/articles/026-agent-memory-forget-durable-effects) · Module article
- **Human Interaction** → [After an Agent Asks: Durable Human Response Adoption](https://hpoenixf.com/fundlix-article/en/articles/agent-durable-human-interaction-response-adoption) · Module article
- **Specialist Profile** → [A Custom Expert Should Be More Than a Prompt Field](https://hpoenixf.com/fundlix-article/en/articles/agent-custom-expert-from-prompt-to-recovery) · Module article
- **Skill** → [How Is a Skill Different from a Prompt?](https://hpoenixf.com/fundlix-article/en/articles/agent-skill-from-markdown-to-callable-research) · Module article

### L3 · Agent decisions & execution

- **Worker** → [Agent Deep Dive: From One Report to Durable Execution and Specialist Collaboration](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v010-system-design) · Walkthrough
- **Admission** → [Why the Next Model Request Still Queues After HTTP 200](https://hpoenixf.com/fundlix-article/en/articles/agent-provider-admission-capacity-lease) · Module article
- **Gateway** → [Provider: Why a Unified API Still Needs Shared Admission](https://hpoenixf.com/fundlix-article/en/articles/agent-provider-architecture-and-admission) · Module article
- **Runtime** → [A Research Agent Needs More Than Tools: Model, Harness, and Loop](https://hpoenixf.com/fundlix-article/en/articles/etf-agent-model-harness-research-loop) · Overview
- **Hooks** → [Multi-Ecosystem Hooks: Claude, Pi and Codex](https://hpoenixf.com/fundlix-article/en/articles/agent-multi-ecosystem-hook-execution) · Module article
- **Run Control** → [Run Termination, Stage Budgets and Safe Recovery](https://hpoenixf.com/fundlix-article/en/articles/agent-veto-authority-and-run-termination) · Module article
- **Main → Child** → [Subagent Panorama: Independent Context, Specialist Work and Real Handoffs](https://hpoenixf.com/fundlix-article/en/articles/agent-subagent-context-specialization) · Overview
- **Child Lifecycle** → [Subagent Panorama: Independent Context, Specialist Work and Real Handoffs](https://hpoenixf.com/fundlix-article/en/articles/agent-subagent-context-specialization) · Overview
- **Action Confirmation** → [After an Agent Asks: Durable Human Response Adoption](https://hpoenixf.com/fundlix-article/en/articles/agent-durable-human-interaction-response-adoption) · Module article

### L4 · Tools & domain capabilities

- **Tool Host** → [Observing the Tool-to-Model Input Lifecycle](https://hpoenixf.com/fundlix-article/en/articles/agent-tool-lifecycle-and-model-input) · Module article
- **MCP** → [MCP Host: From Discovery to Usable Tools](https://hpoenixf.com/fundlix-article/en/articles/mcp-host-from-discovery-to-consumption) · Module article
- **Trusted Plugin** → [Extension Host: From Feature Phone to Smartphone](https://hpoenixf.com/fundlix-article/en/articles/020-agent-extension-host-smartphone) · Module article
- **Web Acquisition** → [Web Research: From Search to Deep Reading](https://hpoenixf.com/fundlix-article/en/articles/021-agent-web-research-from-search-to-deep-reading) · Module article
- **PDF** → [PDF: From Text to Evidence](https://hpoenixf.com/fundlix-article/en/articles/024-agent-pdf-from-text-to-evidence) · Module article
- **Result / ResultRef** → [Externalized Results and Input Completeness](https://hpoenixf.com/fundlix-article/en/articles/tool-results-outside-model-context) · Module article
- **Retrieval** → [The RAG Lifecycle: From Document Ingestion to Cited Answers](https://hpoenixf.com/fundlix-article/en/articles/agent-knowledge-retrieval-end-to-end) · Overview
- **Knowledge** → [The RAG Lifecycle: From Document Ingestion to Cited Answers](https://hpoenixf.com/fundlix-article/en/articles/agent-knowledge-retrieval-end-to-end) · Module article
- **Calculation** → [Agent Deep Dive: From One Report to Durable Execution and Specialist Collaboration](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v010-system-design) · Walkthrough
- **Child Results** → [How Do We Know the Main Agent Actually Used a Specialist’s Findings?](https://hpoenixf.com/fundlix-article/en/articles/agent-subagent-contribution-evidence) · Module article

### L5 · Publication & delivery

- **Main → Report** → [Start with a Report You Can Read Back: Fundlix v0.1](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v01-first-readable-report) · Walkthrough
- **Report** → [Start with a Report You Can Read Back: Fundlix v0.1](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v01-first-readable-report) · Walkthrough
- **Financial Report** → [Start with a Report You Can Read Back: Fundlix v0.1](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v01-first-readable-report) · Walkthrough
- **Artifact / Revision** → [A Report Is Generated: Why Can’t It Be Shared Yet?](https://hpoenixf.com/fundlix-article/en/articles/agent-artifact-version-access-sharing) · Module article
- **Publication** → [Publication: Why Answers Need Their Own Delivery System](https://hpoenixf.com/fundlix-article/en/articles/019-agent-answer-publication) · Module article
- **Report Review** → [After the report: source checks, specialist work, and independent review](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-report-review-workshop) · Workshop

### L6 · User interfaces

- **Loopback Reader** → [Agent Deep Dive: From One Report to Durable Execution and Specialist Collaboration](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v010-system-design) · Walkthrough
- **Local Research GUI** → [Keep Chatting Is Not Keep Executing: Agent Conversation Admission and Task Continuation](https://hpoenixf.com/fundlix-article/en/articles/agent-conversation-admission-task-continuation) · Module article
- **Account Site** → [Agent Deep Dive: From One Report to Durable Execution and Specialist Collaboration](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v010-system-design) · Overview
- **CLI Delivery Eval** → [Start with a Report You Can Read Back: Fundlix v0.1](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v01-first-readable-report) · Walkthrough
- **Portable Report Bundle** → [Start with a Report You Can Read Back: Fundlix v0.1](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v01-first-readable-report) · Walkthrough
- **ETF Snapshot Compare** → [Start with a Report You Can Read Back: Fundlix v0.1](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v01-first-readable-report) · Walkthrough
- **Skill Author Preflight** → [How Is a Skill Different from a Prompt?](https://hpoenixf.com/fundlix-article/en/articles/agent-skill-from-markdown-to-callable-research) · Module article
- **Self-host Recovery** → [Agent Deep Dive: From One Report to Durable Execution and Specialist Collaboration](https://hpoenixf.com/fundlix-article/en/articles/open-etf-agent-v010-system-design) · Walkthrough
- **Guest Session** → [How Does an Agent Keep Each User’s Research Private?](https://hpoenixf.com/fundlix-article/en/articles/agent-account-identity-private-scope) · Module article
- **Owner Portfolio** → [How Does an Agent Keep Each User’s Research Private?](https://hpoenixf.com/fundlix-article/en/articles/agent-account-identity-private-scope) · Module article

</details>

Dashed cards represent call-sites of existing modules, not additional modules. Article links provide reading navigation only; existing coverage qualification and historical evidence remain unchanged. The GitHub README image is a preview; interactive card navigation is available here.

</div>
<!-- open-module-map:end -->

</template>
</OpenEtfTopic>
