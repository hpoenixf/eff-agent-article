---
layout: page
title: "Fundlix：让财富管理与投资研究更可复核"
description: "Fundlix是面向财富管理与投资研究的开源工作台。用 ETF 对比、财报复核和持仓整理的已有示例，学习怎样查回一份报告的来源。"
---

<OpenEtfTopic language="zh">
<template #module-map>

<!-- open-module-map:start -->
<div class="vp-doc" style="max-width: 1440px; margin: 24px auto; padding: 0 24px;">

<a id="module-map"></a>
## 按模块与能力阅读六层地图

点击图内卡片进入对应文章；可全屏展开、缩放和滚动。图中展示 Fundlix 的有界公开实现审阅截面；不是逐模块实测或生产验收。

**模块审阅截面 v2.2.2** · 41 个模块 + 8 个调用位置（不另计为模块） · [正式版地图源](https://github.com/hpoenixf/fundlix/tree/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4) · [审阅实现基线](https://github.com/hpoenixf/fundlix/tree/6d8161d8e007b191c7cf573f59741ab39658c211) · [代码与验证边界](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/docs/module-status.zh-CN.md)

正式源码发布、此固定模块图与生产部署是不同事实。后续发布以独立发布记录为准。旧版图保留为历史截面，不作为现行模块数量。

<PanoramaViewer src="/fundlix-article/visuals/fundlix/module-map.zh-CN.svg" label="Fundlix 六层模块地图：点击模块阅读对应文章" :canvas-width="2240" :canvas-height="2650">
<div style="overflow: auto; max-width: 100%;">
<object type="image/svg+xml" data="/fundlix-article/visuals/fundlix/module-map.zh-CN.svg" style="display:block;width:1320px;max-width:none;height:1562px;" aria-label="Fundlix 六层模块地图：点击模块阅读对应文章">
<a href="/fundlix-article/visuals/fundlix/module-map.zh-CN.svg">打开可点击 SVG</a>
</object>
</div>
</PanoramaViewer>

[在独立页面打开图](https://hpoenixf.com/fundlix-article/visuals/fundlix/module-map.zh-CN.svg)

<details>
<summary>逐模块文章入口（与图内链接一致）</summary>

### L1 · 任务输入与触发

- **CLI** → [十五分钟入门 Agent](https://hpoenixf.com/fundlix-article/articles/agent-in-15-minutes) · 导读
- **Research Project** → [把自己的资料交给 Agent：从第一份报告到可恢复的研究项目](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-research-project-workshop) · 专题练手篇
- **Research Materials** → [一份研究报告，为什么需要先变成「资产」？](https://hpoenixf.com/fundlix-article/articles/agent-research-assets-identity-version-lifecycle) · 模块专文
- **Schedule** → [定时研究：会话结束后继续](https://hpoenixf.com/fundlix-article/articles/agent-autonomous-scheduled-research) · 模块专文
- **Daily Research Watch** → [定时研究：会话结束后继续](https://hpoenixf.com/fundlix-article/articles/agent-autonomous-scheduled-research) · 模块专文

### L2 · 身份、会话与上下文

- **Session** → [Agent 运行身份全景：从一次聊天到 Model Turn，系统到底在继续什么？](https://hpoenixf.com/fundlix-article/articles/agent-task-session-run-worker-schedule) · 导读
- **Conversation** → [对话接纳：接着聊不等于接着执行](https://hpoenixf.com/fundlix-article/articles/agent-conversation-admission-task-continuation) · 模块专文
- **Temporal** → [Agent 说“今天”时，到底是哪一天](https://hpoenixf.com/fundlix-article/articles/agent-temporal-semantics-market-calendar) · 模块专文
- **Context** → [Agent 上下文治理全景·行动篇：从首轮输入到长期记忆，怎样真正落地](https://hpoenixf.com/fundlix-article/articles/agent-context-governance-actions) · 导读
- **Compaction** → [Main 压缩：摘要不改写原始事实](https://hpoenixf.com/fundlix-article/articles/agent-main-run-context-compaction) · 模块专文
- **Memory** → [Memory：从保存、召回到安全遗忘](https://hpoenixf.com/fundlix-article/articles/026-agent-memory-forget-durable-effects) · 模块专文
- **Human Interaction** → [Agent 问完用户之后：持久人机交互](https://hpoenixf.com/fundlix-article/articles/agent-durable-human-interaction-response-adoption) · 模块专文
- **Specialist Profile** → [自定义专家，不应该只是一个 Prompt 输入框](https://hpoenixf.com/fundlix-article/articles/agent-custom-expert-from-prompt-to-recovery) · 模块专文
- **Skill** → [Skill 与普通 Prompt 有什么不同？从按需加载到脚本执行](https://hpoenixf.com/fundlix-article/articles/agent-skill-from-markdown-to-callable-research) · 模块专文

### L3 · Agent 决策与运行

- **Worker** → [Agent 深入：从一份报告到持续执行与专家协作](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v010-system-design) · 练手导读
- **Admission** → [模型返回 HTTP 200，为什么下一次还要排队](https://hpoenixf.com/fundlix-article/articles/agent-provider-admission-capacity-lease) · 模块专文
- **Gateway** → [Provider：统一接口之后，为什么还需要共享准入](https://hpoenixf.com/fundlix-article/articles/agent-provider-architecture-and-admission) · 模块专文
- **Runtime** → [投研 Agent 的关键不是多调用工具：Model、Harness 与 Loop](https://hpoenixf.com/fundlix-article/articles/etf-agent-model-harness-research-loop) · 导读
- **Hooks** → [多生态 Hook：Claude、Pi 与 Codex](https://hpoenixf.com/fundlix-article/articles/agent-multi-ecosystem-hook-execution) · 模块专文
- **Run Control** → [Run 终结权、阶段预算与安全恢复](https://hpoenixf.com/fundlix-article/articles/agent-veto-authority-and-run-termination) · 模块专文
- **Main → Child** → [Subagent 全景：独立上下文、专业协作与真实成果交接](https://hpoenixf.com/fundlix-article/articles/agent-subagent-context-specialization) · 导读
- **Child Lifecycle** → [Subagent 全景：独立上下文、专业协作与真实成果交接](https://hpoenixf.com/fundlix-article/articles/agent-subagent-context-specialization) · 导读
- **Action Confirmation** → [Agent 问完用户之后：持久人机交互](https://hpoenixf.com/fundlix-article/articles/agent-durable-human-interaction-response-adoption) · 模块专文

### L4 · 工具与领域能力

- **Tool Host** → [工具调用到模型输入的观测链](https://hpoenixf.com/fundlix-article/articles/agent-tool-lifecycle-and-model-input) · 模块专文
- **MCP** → [从接上 MCP 到真正用上工具：Agent 的接入链路怎样构建](https://hpoenixf.com/fundlix-article/articles/mcp-host-from-discovery-to-consumption) · 模块专文
- **Trusted Plugin** → [Extension Host：从功能机到智能机](https://hpoenixf.com/fundlix-article/articles/020-agent-extension-host-smartphone) · 模块专文
- **Web Acquisition** → [Web：从搜索到连续阅读](https://hpoenixf.com/fundlix-article/articles/021-agent-web-research-from-search-to-deep-reading) · 模块专文
- **PDF** → [PDF：从文本到证据](https://hpoenixf.com/fundlix-article/articles/024-agent-pdf-from-text-to-evidence) · 模块专文
- **Result / ResultRef** → [结果外置与完整性：模型到底读到了多少](https://hpoenixf.com/fundlix-article/articles/tool-results-outside-model-context) · 模块专文
- **Retrieval** → [RAG 全链路：从文档入库到可引用回答](https://hpoenixf.com/fundlix-article/articles/agent-knowledge-retrieval-end-to-end) · 导读
- **Knowledge** → [RAG 全链路：从文档入库到可引用回答](https://hpoenixf.com/fundlix-article/articles/agent-knowledge-retrieval-end-to-end) · 模块专文
- **Calculation** → [Agent 深入：从一份报告到持续执行与专家协作](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v010-system-design) · 练手导读
- **Child Results** → [多专家 Agent：怎么证明专家的结论真的被主 Agent 用到了？](https://hpoenixf.com/fundlix-article/articles/agent-subagent-contribution-evidence) · 模块专文

### L5 · 结果发布与交付

- **Main → Report** → [Fundlix v0.1：从第一份可回读报告开始](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v01-first-readable-report) · 练手导读
- **Report** → [Fundlix v0.1：从第一份可回读报告开始](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v01-first-readable-report) · 练手导读
- **Financial Report** → [Fundlix v0.1：从第一份可回读报告开始](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v01-first-readable-report) · 练手导读
- **Artifact / Revision** → [研究产物：从固定版本到定向分享](https://hpoenixf.com/fundlix-article/articles/agent-artifact-version-access-sharing) · 模块专文
- **Publication** → [Publication：为什么需要独立发布系统](https://hpoenixf.com/fundlix-article/articles/019-agent-answer-publication) · 模块专文
- **Report Review** → [报告写完以后：让 Agent 查证、协作，再独立复核](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-report-review-workshop) · 专题练手篇

### L6 · 用户界面

- **Loopback Reader** → [Agent 深入：从一份报告到持续执行与专家协作](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v010-system-design) · 练手导读
- **Local Research GUI** → [对话接纳：接着聊不等于接着执行](https://hpoenixf.com/fundlix-article/articles/agent-conversation-admission-task-continuation) · 模块专文
- **Account Site** → [Agent 深入：从一份报告到持续执行与专家协作](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v010-system-design) · 导读
- **CLI Delivery Eval** → [Fundlix v0.1：从第一份可回读报告开始](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v01-first-readable-report) · 练手导读
- **Portable Report Bundle** → [Fundlix v0.1：从第一份可回读报告开始](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v01-first-readable-report) · 练手导读
- **ETF Snapshot Compare** → [Fundlix v0.1：从第一份可回读报告开始](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v01-first-readable-report) · 练手导读
- **Skill Author Preflight** → [Skill 与普通 Prompt 有什么不同？从按需加载到脚本执行](https://hpoenixf.com/fundlix-article/articles/agent-skill-from-markdown-to-callable-research) · 模块专文
- **Self-host Recovery** → [Agent 深入：从一份报告到持续执行与专家协作](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-v010-system-design) · 练手导读
- **Guest Session** → [账户身份：如何隔离每个人的研究](https://hpoenixf.com/fundlix-article/articles/agent-account-identity-private-scope) · 模块专文
- **Owner Portfolio** → [账户身份：如何隔离每个人的研究](https://hpoenixf.com/fundlix-article/articles/agent-account-identity-private-scope) · 模块专文

</details>

虚线卡片是已有模块的调用位置，不另算独立模块。文章链接属于阅读导航，不改变已有文章覆盖资格与历史验收记录。GitHub README 中的图仅作预览，图内交互在本页提供。

</div>
<!-- open-module-map:end -->

</template>
</OpenEtfTopic>
