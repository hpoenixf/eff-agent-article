<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { chapters, panoramaSeriesSlugs } from '../../book.mjs'
import { englishArticlePath, englishTitles } from '../../book.en.mjs'

const { lang } = useData()
const english = computed(() => lang.value.startsWith('en'))
const chineseTitles = new Map<string, string>(
  chapters.flatMap((chapter: { items: Array<[string, string]> }) => chapter.items)
)

// Descriptions are editorial labels, not another index of article IDs or ownership.
const descriptions: Record<string, { zh: [string, string]; en: [string, string] }> = {
  'financial-agent-from-talk-to-research': {
    zh: ['专业研究全景', '从用户目的定义研究产物，沿组合比较理解事实、方法与计算怎样形成有用的判断，并在前提变化时修订。'],
    en: ['PROFESSIONAL RESEARCH', 'Define research by the user’s purpose, then follow a portfolio comparison from facts and methods to a useful judgment that can be revised.']
  },
  'agent-spec-driven-development-panorama': {
    zh: ['Spec 研发全景', '沿一次文件接入变更，贯通需求澄清、设计、规范增量、实施、复核、验收与归档，理解承诺怎样变成可交接的结果。'],
    en: ['SPEC-DRIVEN DEVELOPMENT', 'Follow a file-ingestion change through clarification, design, specification deltas, implementation, review, acceptance and archiving.']
  },
  'ai-coding-quality-panorama': {
    zh: ['AI Coding 质量全景', '从业务约定、可理解的变化和有辨别力的检查，贯通审查、实际交付与持续演进，判断何时有理由接受一次改动。'],
    en: ['AI CODING QUALITY', 'Connect behavior contracts, understandable changes, discriminating checks, review, actual delivery and evolution to judge when a change deserves acceptance.']
  },
  'agent-vs-backend-development-panorama': {
    zh: ['Agent 开发全景', '从后台应用中的模型决策出发，串起工具、状态、恢复与交付，再推演持久运行、个性化和长期个人助手。'],
    en: ['AGENT DEVELOPMENT', 'Connect model-driven decisions with tools, state, recovery and delivery, then explore durable work, personalization and long-term personal assistants.']
  },
  '017-prompt-to-answer-six-layer-panorama-v3': {
    zh: ['系统运行全景', '沿 L1–L6 梳理输入、身份、Main/Child、工具、发布和界面，读懂一次任务如何在真实交接中推进。'],
    en: ['SYSTEM RUNTIME', 'Follow L1–L6 from input and identity through Main/Child, tools, publication and UI to understand the full execution lifecycle.']
  },
  'agent-task-session-run-worker-schedule': {
    zh: ['运行身份全景', '沿一段基金比较对话，分清 Run、模型回合、请求尝试与工具动作，再看澄清、重试、进程接管和定时执行如何延续工作。'],
    en: ['EXECUTION IDENTITY', 'Follow one conversation through runs, model turns, request attempts and tool actions, then distinguish replies, retries, process recovery and scheduled work.']
  },
  'financial-agent-system-panorama': {
    zh: ['金融业务全景', '从投资者、机构和责任治理三个视角，分清研究、金融数据、业务授权与真实交易效果。'],
    en: ['FINANCIAL SYSTEMS', 'Connect investors, institutions and accountability while distinguishing research, financial data, authorization and real effects.']
  },
  'one-report-nine-architecture-judgments': {
    zh: ['架构决策全景', '以一份可回读的文档报告贯穿九个架构判断：分工、权限、证据、恢复、交付和长期演进。'],
    en: ['ARCHITECTURE DECISIONS', 'Use one verifiable document report to explore nine design judgments about ownership, permissions, evidence, recovery, delivery and evolution.']
  },
  'agent-context-governance-principles': {
    zh: ['上下文治理·原则篇', '目标、依据、边界、记忆、探索与进展怎样形成同一份任务视图，让每一步判断围绕目标展开。'],
    en: ['CONTEXT · PRINCIPLES', 'How goals, evidence, boundaries, memory, discovery and progress form one task view and keep decisions aligned with the goal.']
  },
  'agent-context-governance-actions': {
    zh: ['上下文治理·行动篇', '从系统提示词和记忆召回，到结果回读、进展更新、纠正遗忘、压缩与接续，讲清具体交接。'],
    en: ['CONTEXT · PRACTICE', 'Connect system prompts, memory recall and forgetting, exact readback, progress updates, compaction and continuation.']
  },
  '025-agent-langfuse-from-trace-to-trustworthy-observability': {
    zh: ['可观测全景', '贯通模型请求、工具、实际输入、发布与历史回查，分清原始执行事实、遥测副本和观察缺口。'],
    en: ['OBSERVABILITY', 'Connect model requests, tools, actual inputs, publication and readback while preserving original facts and observation gaps.']
  },
  'honest-agent-evaluation': {
    zh: ['测评全景', '从声明、样本与分母，到裁判、实际交付、可比对照和成本，判断一项研究到底证明了什么。'],
    en: ['EVALUATION', 'Follow claims, samples, denominators, graders, delivered content, comparable trials and cost to understand what a result establishes.']
  },
  'fundlix-credential-lifecycle-panorama': {
    zh: ["凭据管理全景","从一次任务领用 Key 出发，分清环境权限、交接方式和撤销的两道边界。"],
    en: ["CREDENTIAL LIFECYCLE","Follow one model job through environment scope, secure delivery, rotation and revocation."]
  },
  'fundlix-data-source-to-report-panorama': {
    zh: ["数据到报告全景","沿两个 SOFR 日期回查数字、时点、缺值与来源，分清安装、联网和可复算。"],
    en: ["DATA TO REPORT","Trace two SOFR dates through installation, network access, missing values and report evidence."]
  },
  'fundlix-eval-release-evidence-panorama': {
    zh: ["发布评测全景","追踪一次真实发版，分清十份原答、九项合格与一次受到约束的发布判断。"],
    en: ["RELEASE EVALUATION","Follow one release through ten original answers, nine passes and a scoped release decision."]
  },
  'fundlix-operations-panorama': {
    zh: ['运维全景', '拿一份晨报检验整条交付链，看看同包发行、后台交接和故障恢复如何避免漏发或重复发送。'],
    en: ['OPERATIONS', 'Follow a morning report through release verification, worker handoff and recovery without sending it twice.']
  },
  'agent-subagent-context-specialization': {
    zh: ['Subagent 全景', '讲透独立上下文、专业方法、真实依赖、成果交接、恢复和总开销，让局部自主回到整体交付。'],
    en: ['SUBAGENTS', 'Connect context isolation, methods, dependencies, handoffs, recovery and total cost so local autonomy serves one delivered result.']
  },
  'agent-long-horizon-research-panorama': {
    zh: ['超长研究全景', '把研究循环、上下文减负、阶段交付、中断恢复、显式接续与用户调整串成一条持续工作的路径。'],
    en: ['LONG-HORIZON RESEARCH', 'Connect research loops, context reduction, staged delivery, recovery, explicit continuation and user adjustments across time.']
  },
  'vertical-financial-agent-principles-panorama': {
    zh: ['金融垂类原则', '沿基金组合研究区分通用执行框架、金融领域能力和业务产品，说明何时值得自研运行时。'],
    en: ['FINANCIAL DOMAIN PRINCIPLES', 'Distinguish general agent execution, financial domain capabilities and business products, including when a custom runtime is justified.']
  },
  'etf-agent-framework-comparison-panorama': {
    zh: ['金融架构对照', '用同一基金研究任务回看早期四类架构设计，区分通用框架与领域责任；现行 Fundlix 模块另见公开地图。'],
    en: ['FRAMEWORK COMPARISON', 'Revisit four historical designs through one fund-research task; separate reusable frameworks from domain ownership. See the current Fundlix map for public implementation.']
  },
  'agent-knowledge-retrieval-end-to-end': {
    zh: ['RAG 全链路全景', '用一份公告走完解析切块、混合检索、上下文与引用回答，对照主流框架和项目实现。'],
    en: ['END-TO-END RAG', 'Follow a notice through parsing, chunking, retrieval, context and cited answers, with framework and implementation comparisons.']
  },
  'agent-independent-evolution-panorama': {
    zh: ['架构演进全景', '沿基金研究任务，从业务契约、依赖方向、状态归属与服务编排出发，设计可独立迭代的模型与 Harness，并用独立 Eval 保障业务。'],
    en: ['INDEPENDENT EVOLUTION', 'Design independent evolution around business contracts, dependency direction, state ownership, service orchestration and independent Eval.']
  },
  'agent-from-four-to-six-layers': {
    zh: ['应用六层全景', '沿一份基金日报看客户端、模型与 Harness、检索和外部服务、持久化及部署怎样独立演进，并用观测与测评决定能否切换。'],
    en: ['SIX-LAYER APPLICATION', 'Follow one fund brief through client, model and harness, retrieval and integrations, then storage and deployment. Use observability and evaluation to decide when a change is ready.']
  },
  'private-to-open-agent-rebuild-retrospective': {
    zh: ['迁移复盘全景', '回看怎样从私有工作中辨认真问题，在公开实现中保留交付契约、验证失败，再把反例和测评带进下一次建设。'],
    en: ['REBUILD RETROSPECTIVE', 'Trace how private research exposed real failure modes, how an open rebuild tested delivery contracts, and what counterexamples and evaluation carry forward.']
  },
  'agent-client-interaction-panorama': {
    zh: ['客户端交互全景', '沿提出需求、阶段阅读、补充与停止、来源核查和离页重开，组织一段可理解、可干预、可续接的研究体验。'],
    en: ['CLIENT INTERACTION', 'Follow requests, early reading, amendments, stopping, evidence inspection and reopening to design understandable, controllable research.']
  }
}
const cards = computed(() => panoramaSeriesSlugs.map((slug: string, index: number) => {
  const copy = descriptions[slug][english.value ? 'en' : 'zh']
  return {
    slug,
    ordinal: String(index + 1).padStart(2, '0'),
    type: copy[0],
    summary: copy[1],
    title: english.value
      ? (englishTitles as Record<string, string>)[slug]
      : chineseTitles.get(slug),
    href: english.value ? englishArticlePath(slug) : '/articles/' + slug
  }
}))
</script>

<template>
  <section class="panorama-series-grid" :aria-label="english ? 'Panorama series articles' : '全景系列文章'">
    <article v-for="card in cards" :key="card.slug" class="panorama-series-card">
      <p class="panorama-series-card__category">{{ card.ordinal }} / {{ card.type }}</p>
      <h2><a :href="withBase(card.href)">{{ card.title }}</a></h2>
      <p>{{ card.summary }}</p>
      <a class="panorama-series-card__read" :href="withBase(card.href)">
        {{ english ? 'Read full essay' : '阅读全景正文' }} <span aria-hidden="true">↗</span>
      </a>
    </article>
  </section>
</template>
