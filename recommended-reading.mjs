// One bilingual editorial selection. Titles, article identity and translations
// stay owned by the canonical catalogue; the shortlist adds only reading order
// and a reason to read each article.
import { chapters } from './book.mjs'
import { englishTitles, englishArticleSlugs } from './book.en.mjs'

const groups = [
  {
    id: 'architecture',
    title: ['先理解 Agent 的系统结构', 'Understand the agent system'],
    description: ['从一条完整请求出发，理解模型、运行时和业务系统的分工。', 'Follow a full request and understand which responsibilities belong to the model, runtime, and business system.'],
    articles: [
      ['agent-in-15-minutes', '用不依赖模型密钥的文档比较练习，亲手理解模型、工具与最小执行循环。', 'Use a document-comparison exercise that needs no model key to understand the model, tools, and minimal agent loop.', [1, ['入门','十五分钟入门 Agent','亲手理解模型、工具与执行循环。'], ['Start here','Agents in 15 minutes','Work through the model, tools, and execution loop.']]],
      ['017-prompt-to-answer-six-layer-panorama-v3', '从一次提问一路读到答案可见，建立定位问题、理解各层职责的整体地图。', 'Follow a request all the way to a visible answer and build a map for locating faults and ownership.'],
      ['agent-model-runtime-mcp-skill-boundaries', '分清模型、技能、工具、运行时和 Hook 的边界，避免重复封装业务逻辑。', 'Distinguish models, skills, tools, runtime, and hooks so business semantics are not repeatedly wrapped.', [2, ['架构','模型、Runtime、MCP、Skill 究竟怎么分工？','理解什么该由模型决定，什么应该确定执行。'], ['Architecture','Who owns what: model, runtime, MCP, and skill?','Separate model decisions from deterministic execution.']]],
      ['agent-independent-evolution-panorama', '从替换模型和框架的假设需求出发，学习怎样让业务契约与基础设施独立演进。', 'Explore how business contracts remain stable as hypothetical model and framework replacements change the infrastructure.']
    ]
  },
  {
    id: 'long-running',
    title: ['让 Agent 跨越时间继续工作', 'Build agents that continue across time'],
    description: ['长期任务不只是更多 Token，也不是让模型一直运行；更关键的是执行身份、恢复和人机交互。', 'Long tasks are not just more tokens or uninterrupted inference: execution identity, recovery, and human interaction matter.'],
    articles: [
      ['agent-task-session-run-worker-schedule', '区分对话、Run、Model Turn、Attempt 与 Worker，知道重试或接续时究竟要保持什么。', 'Separate conversations, runs, model turns, attempts, and workers to know what must persist across retries or continuation.'],
      ['agent-long-horizon-research-panorama', '以基金研究为例，理解阶段交付、上下文减负、进程恢复和显式继续各自的条件。', 'Use fund research to distinguish staged delivery, context reduction, process recovery, and explicit continuation.'],
      ['agent-durable-human-interaction-response-adoption', '研究遇到用户追问时，判断哪些工作能继续、何时等待、如何把回复接回原任务。', 'Learn what work can continue while an agent awaits human input and how the reply is adopted by the original task.'],
      ['agent-checkpoint-ownership-and-recovery', '把进度快照、真实外部效果和续跑权限分开，理解检查点如何恢复以及何时不能重放。', 'Separate progress snapshots, real external effects, and permission to resume, understanding when a checkpoint can recover work and when replay is unsafe.', [3, ['可靠性','Agent 保存什么，又凭什么继续？','搞清中断恢复与可重放执行的边界。'], ['Reliability','What should an agent checkpoint save?','Understand interruption recovery and replay boundaries.']]]
    ]
  },
  {
    id: 'research-trust',
    title: ['让研究结论能够被验证', 'Make research conclusions verifiable'],
    description: ['金融研究是严格的工程检验场：不仅要取得数据，还要保留判断成立的条件。', 'Financial research makes the engineering challenge concrete: obtaining data is not enough without its conditions of validity.'],
    articles: [
      ['agent-research-decisions-evidence-synthesis', '用基金费用比较理解什么时候继续检索，什么时候收束成有依据的答案。', 'Use a fund fee comparison to decide when further retrieval matters and when an evidence-backed answer is sufficient.'],
      ['fundlix-data-source-to-report-panorama', '从一个利率数字追到原始来源、时间、单位与许可，防止用今天的数据改写昨天的报告。', 'Trace an interest-rate figure to its source, timing, unit, and permission so today’s data cannot silently rewrite yesterday’s report.', [5, ['数据','4.31% 的来路','从数据原始发布记录追到研究报告里的数字。'], ['Data','Where did 4.31% come from?','Trace an observation from its source to the report.']]],
      ['financial-agent-trustworthy-evidence-chain', '沿网页、PDF、计算和多代理交接追踪结论，理解可追溯与投资判断正确的区别。', 'Trace findings across web pages, PDFs, calculations, and agent handoffs; distinguish traceability from a correct investment judgment.']
    ]
  },
  {
    id: 'engineering-evaluation',
    title: ['判断研发和评测是否真的带来进步', 'Tell whether engineering and evaluation improve outcomes'],
    description: ['把“它做完了”与“产品真正变好”分开：控制对象、实验条件和评分依据都要清楚。', 'Separate “the work completed” from “the product improved” by clarifying the object of control, experimental conditions, and grounds for judgment.'],
    articles: [
      ['development-harness-vs-agent-harness', '区分开发软件的 Harness 和运行用户任务的 Harness，明确一次失败应该回到哪一层修复。', 'Separate the harness for engineering software from the harness for running user tasks, and locate the right layer for a fix.'],
      ['agent-evaluation-environment-design', '用两版本、两环境的对照区分系统增量与资料变化，避免把分数上涨直接当作能力提升。', 'Use a two-version, two-environment comparison to distinguish system gains from changing source material.'],
      ['fundlix-eval-score-is-not-verdict', '保留原答、独立复核红线并抽查通过题，理解为什么满分不能直接替代发布判断。', 'Preserve original answers, independently review critical constraints, and sample passed cases to see why a perfect score is not a release verdict.', [4, ['评测','题目拿了满分，为什么还没通过？','辨别任务得分、关键红线与真实验收。'], ['Evaluation','Full marks. Still blocked.','Distinguish task scores, critical constraints, and release acceptance.']]],
      ['fundlix-operations-panorama', '从一次真实 Issue→主机的回执反例走到发布、预发、生产和恢复，理解为什么请求、执行、服务健康与交付各需自己的证据。', 'Follow a real historical issue-to-host receipt failure into release, staging, production, and recovery; a request, execution, service health, and delivery require distinct evidence.', [6, ['交付','点了一次部署，怎么确认服务真执行了？','从请求回执到真实服务验证和可恢复交付。'], ['Delivery','Did the service really act on my deployment request?','From request receipts to service verification and recoverable delivery.']]]
    ]
  }
]

const chineseTitles = new Map(chapters.flatMap(chapter => chapter.items))
const englishSlugs = new Set(englishArticleSlugs)

export function recommendedReading(locale = 'zh') {
  const english = locale === 'en'
  const index = english ? 1 : 0
  let position = 0
  return groups.map(group => ({
    id: group.id,
    title: group.title[index],
    description: group.description[index],
    articles: group.articles.map(([slug, zhReason, enReason]) => {
      const title = english ? englishTitles[slug] : chineseTitles.get(slug)
      // An editorial selection must remain current and fully bilingual.
      if (!title || !chineseTitles.has(slug) || !englishSlugs.has(slug)) {
        throw new Error('Recommended article missing from the current bilingual catalogue: ' + slug)
      }
      return { slug, title, reason: english ? enReason : zhReason, position: ++position, href: (english ? '/en' : '') + '/articles/' + slug }
    })
  }))
}

// The existing six homepage teasers are the entry-point subset of this guide.
export function featuredReading(locale = 'zh') {
  const english = locale === 'en'
  return groups.flatMap(group => group.articles)
    .filter(([, , , home]) => home)
    .sort((a, b) => a[3][0] - b[3][0])
    .map(([slug, , , home]) => {
      const [label, title, description] = home[english ? 2 : 1]
      return { slug, label, title, description, href: (english ? '/en' : '') + '/articles/' + slug }
    })
}
