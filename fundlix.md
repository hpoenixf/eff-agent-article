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

正式源码发布、此固定模块图与生产部署是不同事实。41 个模块各有一篇不同的主读文章，属文集编辑选择，不改变原地图的文章覆盖资格。调用位置只指向相关主题，不新增模块名额。后续发布以独立发布记录为准。旧版图保留为历史截面。

<PanoramaViewer src="/fundlix-article/visuals/fundlix/module-map.zh-CN.svg" label="Fundlix 六层模块地图：点击模块阅读对应文章" :canvas-width="2240" :canvas-height="2650">
<div style="overflow: auto; max-width: 100%;">
<object type="image/svg+xml" data="/fundlix-article/visuals/fundlix/module-map.zh-CN.svg" style="display:block;width:1320px;max-width:none;height:1562px;" aria-label="Fundlix 六层模块地图：点击模块阅读对应文章">
<a href="/fundlix-article/visuals/fundlix/module-map.zh-CN.svg">打开可点击 SVG</a>
</object>
</div>
</PanoramaViewer>

[在独立页面打开图](https://hpoenixf.com/fundlix-article/visuals/fundlix/module-map.zh-CN.svg)

<section aria-label="公开业务模块扩展" style="margin: 24px 0; padding: 16px; border: 1px solid var(--vp-c-divider); border-radius: 12px;">

### L4 · 业务模块扩展（站点编辑映射）

下列 2 个独立主读主题在固定正式源码中已有对应实现，原发布地图没有单列这两项。它们是文集编辑扩展，不修改原 41 模块 + 8 调用位置图，也不宣称下一版本开发增量已上线。当前阅读地图共 43 个不同模块主文。

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%, 280px),1fr));gap:12px;">
<article style="padding:16px;border:1px solid var(--vp-c-divider);border-radius:10px;background:var(--vp-c-bg-soft);"><a class="editorial-module-card" href="https://hpoenixf.com/fundlix-article/articles/fundlix-household-ledger-cashflow" style="font-weight:650;">家庭账本与现金流 ↗</a><p style="font-size:0.9rem;margin:8px 0;">正式版已有月收支、账本修订与家庭权限；多月现金流/保单增强属开发增量，未发布。</p><a href="https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/household/workspace.mts">固定源码</a> · <a href="https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/household.test.mjs">对应测试</a></article>
<article style="padding:16px;border:1px solid var(--vp-c-divider);border-radius:10px;background:var(--vp-c-bg-soft);"><a class="editorial-module-card" href="https://hpoenixf.com/fundlix-article/articles/fundlix-life-wealth-planning-constraints" style="font-weight:650;">人生与财富规划 ↗</a><p style="font-size:0.9rem;margin:8px 0;">现金下限、退休/职业间隔与合成方案比较；限定假设，不是现实收益或决策承诺。</p><a href="https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/finance/planning/career-break.mts">固定源码</a> · <a href="https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/planning-comparison.test.mjs">对应测试</a></article>
</div>
</section>

<details>
<summary>原图逐模块文章入口（与图内链接一致）</summary>

### L1 · 任务输入与触发

- **CLI** → [CLI 返回了 JSON，为什么自动化还是读不懂？](https://hpoenixf.com/fundlix-article/articles/cli-json-errors-beyond-stderr) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/cli.mjs) · 离线演示 / 显式提交
- **Research Project** → [把自己的资料交给 Agent：从第一份报告到可恢复的研究项目](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-research-project-workshop) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/research-project/eval-handoff.mts) · 显式输入凭据、同 Run 交接；不调用评审模型
- **Research Materials** → [一份研究报告，为什么需要先变成「资产」？](https://hpoenixf.com/fundlix-article/articles/agent-research-assets-identity-version-lifecycle) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/research-project/materials.mts) · 仅显式启用的本地工作台
- **Schedule** → [定时研究：会话结束后继续](https://hpoenixf.com/fundlix-article/articles/agent-autonomous-scheduled-research) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/schedule/tasks.mts) · 独立启动；单租约
- **Daily Research Watch** → [每天一份个性化研究：生成、去重与回读](https://hpoenixf.com/fundlix-article/articles/agent-personalized-daily-research-cache) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/schedule/daily-watch.mts) · 没有真实早报投递资格

### L2 · 身份、会话与上下文

- **Session** → [Checkpoint 系统设计：Agent 保存什么，又凭什么继续？](https://hpoenixf.com/fundlix-article/articles/agent-checkpoint-ownership-and-recovery) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/session/checkpoint-transition.mts) · 最终落库权仍归 Session
- **Conversation** → [对话接纳：接着聊不等于接着执行](https://hpoenixf.com/fundlix-article/articles/agent-conversation-admission-task-continuation) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/conversation/progress.mts) · 断线不取消，原成果不重做
- **Temporal** → [Agent 说“今天”时，到底是哪一天](https://hpoenixf.com/fundlix-article/articles/agent-temporal-semantics-market-calendar) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/temporal.mts) · 时区锚点；非市场日历
- **Context** → [Agent 上下文治理全景·行动篇：从首轮输入到长期记忆，怎样真正落地](https://hpoenixf.com/fundlix-article/articles/agent-context-governance-actions) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/recent-context/dispatch.mts) · PDF 和定时任务不注入
- **Compaction** → [Main 压缩：摘要不改写原始事实](https://hpoenixf.com/fundlix-article/articles/agent-main-run-context-compaction) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/compaction.mts) · 显式开启；保留原文和最后调用
- **Memory** → [Memory：从保存、召回到安全遗忘](https://hpoenixf.com/fundlix-article/articles/026-agent-memory-forget-durable-effects) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/memory/library.mts) · 可限定修订或临时关闭
- **Human Interaction** → [Agent 问完用户之后：持久人机交互](https://hpoenixf.com/fundlix-article/articles/agent-durable-human-interaction-response-adoption) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/human/response.mts) · 仅合格的登录研究；非通用审批
- **Specialist Profile** → [自定义专家，不应该只是一个 Prompt 输入框](https://hpoenixf.com/fundlix-article/articles/agent-custom-expert-from-prompt-to-recovery) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/child/specialist-profiles.mts) · 继承原任务边界
- **Skill** → [Skill 与普通 Prompt 有什么不同？从按需加载到脚本执行](https://hpoenixf.com/fundlix-article/articles/agent-skill-from-markdown-to-callable-research) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/skills/catalog.mts) · 方法说明不扩大工具权

### L3 · Agent 决策与运行

- **Worker** → [定时任务不是队列：让 Agent 后台任务及时执行并可恢复](https://hpoenixf.com/fundlix-article/articles/agent-app-durable-job-queue) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/worker.mts) · 结果未知时不重放原调用
- **Admission** → [模型返回 HTTP 200，为什么下一次还要排队](https://hpoenixf.com/fundlix-article/articles/agent-provider-admission-capacity-lease) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/admission/owner.mts) · 保留旧事务路径
- **Gateway** → [Provider：统一接口之后，为什么还需要共享准入](https://hpoenixf.com/fundlix-article/articles/agent-provider-architecture-and-admission) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/providers/openai-responses.mts) · Terra 工具；不回退 Go
- **Runtime** → [投研 Agent 的关键不是多调用工具：Model、Harness 与 Loop](https://hpoenixf.com/fundlix-article/articles/etf-agent-model-harness-research-loop) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/recovered-history.mts) · 回读不能重新派发
- **Hooks** → [多生态 Hook：Claude、Pi 与 Codex](https://hpoenixf.com/fundlix-article/articles/agent-multi-ecosystem-hook-execution) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/tools/hooks.mts) · 受原控制面约束
- **Run Control** → [Run 终结权、阶段预算与安全恢复](https://hpoenixf.com/fundlix-article/articles/agent-veto-authority-and-run-termination) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/runtime/run-control.mts) · 保留原有导入与权限边界
- **Main → Child** → [Subagent 全景：独立上下文、专业协作与真实成果交接](https://hpoenixf.com/fundlix-article/articles/agent-subagent-context-specialization) · 调用位置导读 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/child/execution.mts) · 原 Session 与 Root 预算
- **Child Lifecycle** → [Subagent 全景：独立上下文、专业协作与真实成果交接](https://hpoenixf.com/fundlix-article/articles/agent-subagent-context-specialization) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/child/execution.mts) · 晚到结果隔离 / 冷恢复
- **Action Confirmation** → [模型会理解，代码才授权：Run 授权的生命周期](https://hpoenixf.com/fundlix-article/articles/011-model-understands-code-authorizes) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/actions/confirmation.mts) · 限 CLI 提醒与一次性调度适配

### L4 · 工具与领域能力

- **Tool Host** → [工具调用到模型输入的观测链](https://hpoenixf.com/fundlix-article/articles/agent-tool-lifecycle-and-model-input) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/tools/host.mts) · Host 仍负责授权和派发
- **MCP** → [从接上 MCP 到真正用上工具：Agent 的接入链路怎样构建](https://hpoenixf.com/fundlix-article/articles/mcp-host-from-discovery-to-consumption) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/mcp/session.mts) · 新任务复核授权，未知调用不重发
- **Trusted Plugin** → [Extension Host：从功能机到智能机](https://hpoenixf.com/fundlix-article/articles/020-agent-extension-host-smartphone) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/tools/plugins.mts) · 不是 JavaScript 沙箱
- **Web Acquisition** → [Web：从搜索到连续阅读](https://hpoenixf.com/fundlix-article/articles/021-agent-web-research-from-search-to-deep-reading) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/web/acquisition.mts) · 需启用；遵循现有访问规则
- **PDF** → [PDF：从文本到证据](https://hpoenixf.com/fundlix-article/articles/024-agent-pdf-from-text-to-evidence) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/gui-host/live-config.mts) · 明确同意，只支持文字层
- **Result / ResultRef** → [结果外置与完整性：模型到底读到了多少](https://hpoenixf.com/fundlix-article/articles/tool-results-outside-model-context) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/result-store.mts) · 来源版本与选择不混同
- **Retrieval** → [RAG 召回率很好看，为什么仍不能证明 Agent 找对了金融证据？](https://hpoenixf.com/fundlix-article/articles/rag-retrieval-evaluation-evidence) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/memory/retrieval.mts) · 检索命中 ≠ 已取得原文
- **Knowledge** → [RAG 全链路：从文档入库到可引用回答](https://hpoenixf.com/fundlix-article/articles/agent-knowledge-retrieval-end-to-end) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/knowledge/current.mts) · 本地索引，不依赖共享向量服务
- **Calculation** → [精确数字并不等于正确投资：数值核的单位、舍入与残差](https://hpoenixf.com/fundlix-article/articles/agent-numeric-kernel-exact-units-rounding) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/core/calculation.mts) · 算法和输出字节不变
- **Child Results** → [多专家 Agent：怎么证明专家的结论真的被主 Agent 用到了？](https://hpoenixf.com/fundlix-article/articles/agent-subagent-contribution-evidence) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/child-results.mts) · 建议不能冒充原证据

### L5 · 结果发布与交付

- **Main → Report** → [HTML 保存了，为什么还是交付失败](https://hpoenixf.com/fundlix-article/articles/agent-html-evolution-challenges) · 调用位置导读 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/report.mts) · 完成宣称要有回执
- **Report** → [HTML 保存了，为什么还是交付失败](https://hpoenixf.com/fundlix-article/articles/agent-html-evolution-challenges) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/report.mts) · 报告原件、清单和原回执
- **Financial Report** → [从两份财报到一张能复算的图](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-recompute-financial-chart-workshop) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/finance/report/financial-report-report.mjs) · 仅 CLI，不调用模型或 OCR
- **Artifact / Revision** → [研究产物：从固定版本到定向分享](https://hpoenixf.com/fundlix-article/articles/agent-artifact-version-access-sharing) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/store.mts) · 文件存在 ≠ 正式发布
- **Publication** → [Publication：为什么需要独立发布系统](https://hpoenixf.com/fundlix-article/articles/019-agent-answer-publication) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/publication.mts) · 有序分段与恢复需要显式启用
- **Report Review** → [报告写完以后：让 Agent 查证、协作，再独立复核](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-report-review-workshop) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/artifacts/review.mts) · 建议性复核，不作认证

### L6 · 用户界面

- **Loopback Reader** → [Agent 回答了，怎么证明它真的交付了？](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-prove-delivery) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/reader/server.mts) · 本机 HTTP；非完整 Web UI
- **Local Research GUI** → [对话接纳：接着聊不等于接着执行](https://hpoenixf.com/fundlix-article/articles/agent-conversation-admission-task-continuation) · 调用位置导读 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/gui-host/server.mts) · 仅绑定现有 Owner PostgreSQL
- **Account Site** → [从独立登录到统一身份：怎样保住 Agent 的历史研究与权限？](https://hpoenixf.com/fundlix-article/articles/agent-app-identity-provider-migration) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/account/postgres-workspace.mts) · 不自动启动 Worker 或迁移
- **CLI Delivery Eval** → [Agent 回答了，怎么证明它真的交付了？](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-prove-delivery) · 调用位置导读 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/public-eval-cli.mjs) · 仅离线，不判断回答语义质量
- **Portable Report Bundle** → [Agent 回答了，怎么证明它真的交付了？](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-prove-delivery) · 调用位置导读 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/report-bundle-cli.mjs) · 公开引用与内容校验
- **ETF Snapshot Compare** → [从两份财报到一张能复算的图](https://hpoenixf.com/fundlix-article/articles/open-etf-agent-recompute-financial-chart-workshop) · 调用位置导读 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/etf-compare-cli.mjs) · 仅本地 JSON/CSV，不自动取数
- **Skill Author Preflight** → [Skill 与普通 Prompt 有什么不同？从按需加载到脚本执行](https://hpoenixf.com/fundlix-article/articles/agent-skill-from-markdown-to-callable-research) · 调用位置导读 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/skill-preflight-cli.mjs) · 工具权限归调用方
- **Self-host Recovery** → [从合并 PR 到生产上线：Fundlix 的 AI 自动化部署与运维全景](https://hpoenixf.com/fundlix-article/articles/fundlix-operations-panorama) · 调用位置导读 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/docs/deployment-recovery.md) · 仅隔离样例，不切换托管流量
- **Guest Session** → [账户身份：如何隔离每个人的研究](https://hpoenixf.com/fundlix-article/articles/agent-account-identity-private-scope) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/guest/site.mts) · 默认关闭；不读取 Owner 资料
- **Owner Portfolio** → [把个人持仓接入 Agent：从可核对的组合账本到只读研究](https://hpoenixf.com/fundlix-article/articles/portfolio-mcp-readonly-investment-data) · 主读文章 · [正式版源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/portfolio-ledger/cli.mjs) · 仅本地输入；不含托管界面

</details>

虚线卡片是已有模块的调用位置，不另算独立模块。文章链接属于阅读导航，不改变已有文章覆盖资格与历史验收记录。GitHub README 中的图仅作预览，图内交互在本页提供。

</div>
<!-- open-module-map:end -->

</template>
</OpenEtfTopic>
