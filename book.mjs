// One canonical reading tree. Historical editions remain fully readable.
// Finance is a curated subject, not a substitute for the four canonical reading perspectives.
export const collections = [
  {
    "id": "modules",
    "title": "模块维度",
    "subtitle": "沿六层请求链阅读模块的对象、接口、生命周期与边界；跨模块专题另列关联阅读。",
    "label": "MODULE DEEP DIVES",
    "chapters": [
      {
        "id": "l1",
        "title": "L1 · 任务输入与触发",
        "desc": "工作从定时任务或其他获准触发开始；输入不代替后续研究决策。",
        "items": [
          ["agent-autonomous-scheduled-research", "定时研究：会话结束后继续"],
          ["agent-personalized-daily-research-cache", "每天一份个性化研究：生成、去重与回读"]
        ]
      },
      {
        "id": "l2",
        "title": "L2 · 身份、会话与上下文",
        "desc": "按原 Owner 主层阅读身份、能力准入、上下文和持久交互；跨层参与不改变事实归属。",
        "items": [
          ["agent-conversation-admission-task-continuation", "对话接纳：接着聊不等于接着执行"],
          ["agent-account-identity-private-scope", "账户身份：如何隔离每个人的研究"],
          ["011-model-understands-code-authorizes", "模型会理解，代码才授权：Run 授权的生命周期"],
          ["020-agent-extension-host-smartphone", "Extension Host：从功能机到智能机"],
          ["agent-main-run-context-compaction", "Main 压缩：摘要不改写原始事实"],
          ["agent-conversation-history-compaction-source-boundaries", "跨 Run 会话压缩：旧助手摘要不能替代用户原文"],
          ["agent-research-workspace-goal-continuity", "Workspace：从一次性对话到长期研究"],
          ["026-agent-memory-forget-durable-effects", "Memory：从保存、召回到安全遗忘"],
          ["agent-content-trust-prompt-injection", "内容信任：Prompt Injection 不只是恶意文本"],
          ["agent-control-events-durable-owner-adoption", "Agent 收到控制指令后，为什么不能立刻执行"],
          ["agent-durable-human-interaction-response-adoption", "Agent 问完用户之后：持久人机交互"],
          ["agent-custom-expert-from-prompt-to-recovery", "自定义专家，不应该只是一个 Prompt 输入框"],
          ["agent-personal-credits-shadow-accounting", "Agent 的请求数、Token 与 Credits 记账"],
          ["agent-skill-from-markdown-to-callable-research", "Skill 与普通 Prompt 有什么不同？从按需加载到脚本执行"],
          ["agent-action-reminder-coordination", "行动提醒：从生成建议到真正送达模型"]
        ],
        "related": [
          ["agent-research-assets-identity-version-lifecycle", "一份研究报告，为什么需要先变成「资产」？"],
          ["tool-results-outside-model-context", "结果外置与完整性：模型到底读到了多少"]
        ]
      },
      {
        "id": "l3",
        "title": "L3 · Agent 决策与运行",
        "desc": "Entry 与 Main 选择研究动作，Child、Provider、工具表面和预算支撑有边界的执行。",
        "items": [
          ["022-agent-entry-from-intent-to-direct-research", "Entry：为什么入口越来越简单"],
          ["agent-research-decisions-evidence-synthesis", "研究决策：什么时候停止搜索并回答"],
          ["agent-provider-architecture-and-admission", "Provider：统一接口之后，为什么还需要共享准入"],
          ["agent-provider-admission-capacity-lease", "模型返回 HTTP 200，为什么下一次还要排队"],
          ["agent-model-capability-presentation-tool-surface", "Tool Surface：Agent 有工具，模型为什么看不到"],
          ["agent-multi-ecosystem-hook-execution", "多生态 Hook：Claude、Pi 与 Codex"],
          ["agent-checkpoint-ownership-and-recovery", "Checkpoint 系统设计：Agent 保存什么，又凭什么继续？"],
          ["agent-research-evidence-store-lifecycle", "一次模型调用留下了什么：研究证据的采集、留存与回读"]
        ],
        "related": [
          ["025-agent-langfuse-from-trace-to-trustworthy-observability", "Agent 可观测全景：从一次模型请求到可回查的研究事实"],
          ["agent-deep-research-resource-and-delivery", "Deep Research：从资源升级到研究交付，我们怎么实现，又测出了什么？"],
          ["adaptive-research-python-workbench", "Adaptive Research 与 Python"],
          ["agent-subagent-context-specialization", "Subagent 全景：独立上下文、专业协作与真实成果交接"],
          ["agent-runtime-constraint-governance-v2", "Run 预算与约束治理"],
          ["agent-action-reminder-coordination", "行动提醒：从生成建议到真正送达模型"]
        ]
      },
      {
        "id": "l4",
        "title": "L4 · 工具与领域能力",
        "desc": "受控读取、隔离计算、MCP、市场时间与投资事实；工具回执不自动成为研究结论。",
        "items": [
          ["021-agent-web-research-from-search-to-deep-reading", "Web：从搜索到连续阅读"],
          ["024-agent-pdf-from-text-to-evidence", "PDF：从文本到证据"],
          ["agent-temporal-semantics-market-calendar", "Agent 说“今天”时，到底是哪一天"],
          ["agent-python-compute-workbench-evolution", "Python：从工具到计算工作台"],
          ["agent-numeric-kernel-exact-units-rounding", "精确数字并不等于正确投资：数值核的单位、舍入与残差"],
          ["agent-deterministic-fund-allocation", "确定性基金计算：从持仓事实到金额建议"],
          ["agent-atomic-portfolio-report-production", "一份组合报告，为什么不能边算边写？"],
          ["portfolio-mcp-readonly-investment-data", "把个人持仓接入 Agent：我们怎样设计一个只读金融 MCP"],
          ["agent-knowledge-retrieval-end-to-end", "RAG 全链路：从文档入库到可引用回答"],
          ["mcp-host-from-discovery-to-consumption", "从接上 MCP 到真正用上工具：Agent 的接入链路怎样构建"],
          ["agent-research-assets-identity-version-lifecycle", "一份研究报告，为什么需要先变成「资产」？"],
          ["tool-results-outside-model-context", "结果外置与完整性：模型到底读到了多少"]
        ],
        "related": [
          ["agent-tool-lifecycle-and-model-input", "工具调用到模型输入的观测链"],
          ["027-rag-revocation-publish-replay", "RAG：文档撤权与历史回放"],
          ["unavailable-is-correct", "数据过期后的受控刷新"],
          ["agent-skill-from-markdown-to-callable-research", "Skill 与普通 Prompt 有什么不同？从按需加载到脚本执行"],
          ["agent-research-evidence-store-lifecycle", "一次模型调用留下了什么：研究证据的采集、留存与回读"]
        ]
      },
      {
        "id": "l5",
        "title": "L5 · 结果发布与交付",
        "desc": "区分正文接纳、版本提交、会话交付与用户反馈事实。",
        "items": [
          ["019-agent-answer-publication", "Publication：为什么需要独立发布系统"],
          ["agent-artifact-version-access-sharing", "研究产物：从固定版本到定向分享"],
          ["agent-feedback-facts-not-automatic-learning", "用户点了踩，Agent 就该学习吗？"]
        ],
        "related": [
          ["agent-asynchronous-research-time-bound-delivery", "异步研究：离开页面后怎样按时交付"]
        ]
      },
      {
        "id": "l6",
        "title": "L6 · 用户界面",
        "desc": "围绕客户端实际可见的回答、进度与正确 Run 归属阅读；不等同于独占前端 Owner。",
        "items": [
          ["agent-client-interaction-and-reading", "客户端：从进度到可信研究交互"]
        ],
        "related": [
          ["agent-progressive-answer-coherence", "渐进式回答如何保持连贯"]
        ]
      }
    ]
  },
  {
    "id": "thinking",
    "title": "架构设计与系统思考",
    "subtitle": "跨模块看 Owner、边界、可靠性、演化与真实用户价值。",
    "label": "ARCHITECTURE & SYSTEMS THINKING",
    "chapters": [
      {
        "title": "深度持续研究",
        "desc": "后台异步研究、阶段交付、持久恢复和历史论点连续性：让复杂研究跨时间真正完成。",
        "items": [
          ["agent-client-interaction-panorama", "Agent 客户端交互全景：从提出问题，到读懂结果、继续研究"],
          ["agent-streaming-answer-correction", "当用户改口时，Agent 已经写出的半句话怎么办？"],
          ["agent-long-horizon-research-panorama", "超长研究全景：让 Agent 跨越上下文、中断与时间继续交付"],
          ["agent-half-hour-research-engineering-practice", "让 Agent 持续研究半小时：从普通研究到可靠交付的设计"],
          ["agent-background-research-collaborative-experience", "想聊就聊，没收 AI 对话框的中止按钮！一天让你的 Agent 支持异步后台深度研究"],
          ["deepseek-superagent-continuous-research", "从投研聊天到持续研究：DeepSeek Super-agent 给我们的启示"],
          ["agent-weekly-thesis-history-continuous-research", "一份周报过去后，Agent 还记得为什么这样判断吗？"],
          ["agent-html-evolution-challenges", "HTML 保存了，为什么还是交付失败"],
          ["agent-provider-failover-without-resetting-the-run", "故障切换：换路线，不重置任务"],
          ["agent-disconnect-is-not-crash-recovery-contract", "断线不是崩溃：为什么 Agent 不必恢复原来的执行图？"],
          ["agent-veto-authority-and-run-termination", "Run 终结权、阶段预算与安全恢复"],
          ["etf-agent-model-harness-research-loop", "投研 Agent 的关键不是多调用工具：Model、Harness 与 Loop"],
          ["agent-deep-research-resource-and-delivery", "Deep Research：从资源升级到研究交付，我们怎么实现，又测出了什么？"],
          ["adaptive-research-python-workbench", "Adaptive Research 与 Python"],
          ["agent-asynchronous-research-time-bound-delivery", "异步研究：离开页面后怎样按时交付"],
          ["agent-progressive-answer-coherence", "渐进式回答如何保持连贯"],
          ["agent-delivery-critical-path", "Agent 为什么还在等：从用户交付目标到关键路径"]
        ]
      },
      {
        "title": "Subagent 与专家",
        "desc": "从多视角研究和有界对抗，到专业化协作、独立交接与 Main 综合。",
        "items": [
          ["investment-perspectives-and-thesis-falsification", "不止一个投资专家：多视角 Agent 如何共同检验投资假设"],
          ["bounded-bull-bear-peer-dialogue", "当两个 Agent 开始直接对话：有界多空协作的 Runtime 设计"],
          ["agent-subagent-context-specialization", "Subagent 全景：独立上下文、专业协作与真实成果交接"]
        ],
        "related": [
          ["agent-subagent-contribution-evidence", "多专家 Agent：怎么证明专家的结论真的被主 Agent 用到了？"],
          ["agent-custom-expert-from-prompt-to-recovery", "自定义专家，不应该只是一个 Prompt 输入框"],
          ["agent-runtime-refactor-one-day-blocked", "一个 Subagent 改动，为什么拖住了我们整整一天？"]
        ]
      },
      {
        "title": "金融研究与业务责任",
        "desc": "金融数据与计算口径、投研服务边界，以及投资业务的真实责任。",
        "items": [
          ["financial-agent-from-talk-to-research", "金融 Agent 如何成为专业研究者：从用户目的到研究系统"],
          ["vertical-financial-agent-principles-panorama", "通用 Agent 框架之后，为什么还需要金融垂类能力？"],
          ["etf-agent-framework-comparison-panorama", "从通用 Harness 到金融研究系统：ETF Agent 的四方架构对照"],
          ["financial-agent-system-panorama", "金融 Agent 全景：连接研究、业务与责任的系统架构"],
          ["financial-business-agent-trusted-handoff", "金融多业务 Agent 的可信交接：为什么不只是一个 Router？"],
          ["mcp-market-responsibility-retrospective", "金融数据 MCP 为什么变成决策系统"],
          ["fundlix-data-source-to-report-panorama", "4.31% 的来路：Fundlix Data 从数据源到研究报告"],
          ["fund-account-returns", "基金涨了 20%，为什么我的账户收益率不是 20%？"],
          ["030-fintech-from-research-to-investment-advice", "从投资研究到投顾与交易的边界"],
          ["031-fintech-data-time-and-reproducible-numbers", "金融数字的时点、口径与复算"],
          ["financial-briefing-time-contract", "周一的投研日报，周二补跑时该查哪一天？"],
          ["financial-agent-python-result-consumption", "Python 算过了，投研报告为什么还会错"],
          ["financial-agent-research-claim-boundaries", "一份基金研究报告，为什么关键结论仍可能不成立？"]
        ]
      },
      {
        "title": "架构学习路线",
        "desc": "从入门、进阶到深入机制；用自己的资料练手，再展开六层全景。",
        "items": [
          ["agent-in-15-minutes", "十五分钟入门 Agent"],
          ["prompt-context-rag-memory", "Prompt、Context、RAG、Memory，模型的输入从哪里来？"],
          ["agent-ten-modules", "Agent 进阶：读懂 Fundlix 的十个核心模块"],
          ["tools-function-calling-mcp-skill", "Tool、Function Calling、MCP、Skill，一次行动怎样发生？"],
          ["conversation-context-memory-checkpoints", "聊天记录、上下文、记忆、检查点，Agent 怎样接上过去？"],
          ["switch-ai-assistants-memory-handoff", "换个 AI，难道又要从头介绍自己？"],
          ["agent-task-session-run-worker-schedule", "Agent 运行身份全景：从一次聊天到 Model Turn，系统到底在继续什么？"],
          ["open-etf-agent-v010-system-design", "Agent 深入：从一份报告到持续执行与专家协作"],
          ["open-etf-agent-research-project-workshop", "把自己的资料交给 Agent：从第一份报告到可恢复的研究项目"],
          ["agent-expert-subagent-review-judge", "专家、Subagent、Review、Judge：都是另一个模型，为什么不是同一回事？"],
          ["open-etf-agent-report-review-workshop", "报告写完以后：让 Agent 查证、协作，再独立复核"],
          ["open-etf-agent-material-version-workshop", "资料更新以后：让 Agent 用新版继续研究，旧报告还能查证"],
          ["open-etf-agent-evidence-and-history-workshop", "从能回答到可信任：研究 Agent 必须保存结论成立的条件"],
          ["open-etf-agent-research-workbench", "从命令行到研究工作台：让一份研究下次还能接着做"],
          ["open-etf-agent-verify-and-reopen-research", "从第一次提问到重新打开：用 Fundlix 做一次可回看的研究"],
          ["open-etf-agent-prove-delivery", "Agent 回答了，怎么证明它真的交付了？"],
          ["open-etf-agent-staged-deployment", "从零上线 Fundlix：把研究工作台部署到自己的服务器"],
          ["017-prompt-to-answer-six-layer-panorama-v3", "从一次提问到答案可见：ETF Agent 六层调用全景"],
          ["open-etf-agent-four-offline-cli-workshops", "不用模型密钥，先跑通 Fundlix 的四个练习"],
          ["open-etf-agent-daily-report-missing-source", "网页打不开，Agent 的日报还怎么写？"],
          ["open-etf-agent-daily-mail-unknown", "日报生成了，为什么不能直接再发一次？"],
          ["editing-recurring-task-identity", "改了盯盘任务，昨天的报告和待发提醒归谁？"],
          ["open-etf-agent-recompute-financial-chart-workshop", "从两份财报到一张能复算的图"],
          ["open-etf-agent-missing-answer-replay-workshop", "Agent 回答不见了，先别点重跑"],
          ["open-etf-agent-wind-fund-workshop", "让 Agent 查基金：为什么不能只接一个行情接口？"],
          ["agent-context-governance-principles", "Agent 上下文治理全景·原则篇：让每一步判断围绕目标展开"],
          ["agent-context-governance-actions", "Agent 上下文治理全景·行动篇：从首轮输入到长期记忆，怎样真正落地"]
        ]
      },
      {
        "title": "系统边界与演进",
        "desc": "跨模块证据关系、职责边界、故障归因、可靠性与长期架构演化。",
        "items": [
          ["agent-critical-thinking-harness-correction", "让 Agent 的错误能够被纠正：从批判性思维到 Harness Engineering"],
          ["why-enterprises-still-need-agent-engineers", "通用 AI Agent 已经很强了，企业为什么还要招聘 Agent 工程师？"],
          ["development-harness-vs-agent-harness", "两种 Harness：开发软件的工程环境，运行 Agent 的任务底座"],
          ["etf-agent-vs-langgraph", "ETF Agent 与 LangGraph 深度对比：概念映射、状态恢复与研究交付"],
          ["chat-copilot-agent-runtime-evolution", "从 Chat 到 Copilot，再到 Agent：AI 系统的底层架构究竟发生了什么变化？"],
          ["agent-three-host-lifecycle-architecture", "把 Agent 拆成三个进程，究竟换来了什么？从单体 Runtime 到独立宿主"],
          ["agent-vs-backend-development-panorama", "Agent 开发与后台开发有什么不同：从一次请求到长期个人助手"],
          ["one-report-nine-architecture-judgments", "一份报告背后的九个架构判断"],
          ["agent-trust-from-claims-to-commitments", "Agent 的可信与不可信：从局部事实到系统承诺"],
          ["agent-fragility-and-antifragility", "Agent 的脆弱与反脆弱：当保护机制开始制造故障"],
          ["agent-cleanup-result-ownership", "失败已经确定，为什么还返回不了？清理与结果结算的责任边界"],
          ["runtime-model-protocol-boundary-agent-article-v2", "别让模型当状态机"],
          ["agent-model-runtime-mcp-skill-boundaries", "Model / Runtime / MCP / Skill 的分工"],
          ["agent-before-reasoning", "Agent 开始思考之前，我们应该先做什么？"],
          ["financial-agent-trustworthy-evidence-chain", "金融 Agent 的可信证据链"],
          ["agent-thinking-fast-slow-research-needs", "为什么 AI Agent 也需要《思考，快与慢》？"],
          ["ai-citations-do-not-prove-reliability", "Agent 引用系统设计：从来源签发、版本绑定到独立复核"],
          ["code-cheaper-systems-harder-to-evolve", "代码越来越便宜，为什么系统却越来越难升级？"],
          ["agent-differentiated-evolution-contracts", "Agent 架构如何做到该稳定的稳定，该变化的变化？"],
          ["agent-independent-evolution-panorama", "当模型、Agent 框架和服务都在变化，业务如何持续演进？"],
          ["agent-dependency-evolution", "不换模型，怎么给 Agent 换底座？"],
          ["agent-from-four-to-six-layers", "一份日报背后的六层：Agent 产品怎样独立演进？"],
          ["agent-role-transition-across-six-layers", "前端程序员与后端开发转型做agent的区别在哪里？"],
          ["private-to-open-agent-rebuild-retrospective","从私有投研到开源：当我们把 Agent 产品重做一遍"],
          ["agent-failure-is-a-boundary-problem", "别把每个失败都算给模型"],
          ["local-improvement-is-not-system-progress", "局部改善不等于整体进步：怎样判断 Agent 真的变好了？"],
          ["025-agent-langfuse-from-trace-to-trustworthy-observability", "Agent 可观测全景：从一次模型请求到可回查的研究事实"],
          ["agent-report-cost-attribution", "Agent 生成一份报告，到底应该怎么算成本？"],
          ["agent-tool-lifecycle-and-model-input", "工具调用到模型输入的观测链"]
        ]
      }
    ]
  },
  {
    "id": "engineering",
    "title": "AI Agent 研发工程实践",
    "subtitle": "从 Coding Agent 辅助开发到 Agent Runtime 的真实验证，围绕规范、测试、协议、故障复盘与任务收敛持续改进系统。",
    "label": "AI-ASSISTED ENGINEERING",
    "chapters": [
      {
        "title": "Spec、证据与工程记忆",
        "desc": "从规范到真实执行证据，再到按需加载的长期工程历史。",
        "items": [
          ["ai-coding-quality-panorama", "AI Coding 质量全景：当代码大多由 AI 编写，怎样对整个项目负责？"],
          ["agent-engineering-suite", "验收记录全部通过，为什么交付的仍可能不是正确的软件？"],
          ["docs-code-tests-evolve-together", "测试比实现还多之后：怎样让文档、代码和测试一起向前"],
          ["open-source-contribution-loop", "陌生人来提 PR 以后，开源项目才算真的开门了吗？"],
          ["agent-article-code-evidence-contract", "文章说能运行，代码真的支持吗？——技术文章与开源实现的证据契约"],
          ["agent-spec-driven-development-panorama", "Spec 驱动的 Agent 研发全景：从需求澄清到可信交付"],
          ["agent-refactor-with-stable-contracts", "不改外部契约，怎么给一个在线 Agent 拆层？"],
          ["026-agent-spec-evidence-workflow", "Agent 研发中的证据链与可信验收"],
          ["agent-weekly-review-staged-delivery", "周报做了整晚，为何首份交付还没完成？"],
          ["027-agent-context-document-history", "工程知识：按需加载、长期记忆与退役"]
        ]
      },
      {
        "title": "真实验证与任务收敛",
        "desc": "核对 Runtime 协议、追踪、专家交接与研究质量，区分局部测试通过、运行完成和最终任务价值。",
        "items": [
          ["open-etf-agent-v01-first-readable-report", "Fundlix v0.1：从第一份可回读报告开始"],
          ["honest-agent-evaluation", "Agent 测评全景：从测试绿灯到真实任务价值"],
          ["fundlix-eval-score-is-not-verdict", "这道题拿了满分，为什么还没通过？"],
          ["test-the-artifact-you-ship", "发版前测过的，是用户下载的那一份吗？"],
          ["cli-json-errors-beyond-stderr", "CLI 返回了 JSON，为什么自动化还是读不懂？"],
          ["fundlix-eval-release-evidence-panorama", "从十道真题到一次发版：Fundlix Eval 的证据链"],
          ["agent-evaluation-effective-identity-reuse", "Agent 测评的身份难题：一次任务换了模型，历史成绩还能算数吗？"],
          ["agent-evaluation-set-for-iteration", "怎样建立贯穿研发与验收的 Agent 评测集"],
          ["agent-evaluation-environment-design", "昨天测了 75 分，今天测了 90 分，Agent 真的变强了吗？"],
          ["agent-comparison-eligible-pairs", "两个 Agent 都答对了，为什么还不能说谁更强？"],
          ["agent-counterfactual-replay", "Agent 答错了，怎样证明究竟是哪一个环节出了问题？"],
          ["agent-multi-agent-value-evaluation", "多 Agent 值不值得开？我们测了启动、送达和最终收益"],
          ["agent-document-navigation-after-empty-search", "资料明明在，Agent 为什么读不到？"],
          ["agent-code-mode-read-only-tool-orchestration", "Code Mode 是什么：让 Agent 用代码串起工具调用"],
          ["agent-subagent-contribution-evidence", "多专家 Agent：怎么证明专家的结论真的被主 Agent 用到了？"],
          ["agent-stream-tool-call-null-continuation", "一个 null 如何让 Agent 工具调用失败：流式协议兼容性实战"],
          ["rag-retrieval-evaluation-evidence", "RAG 召回率很好看，为什么仍不能证明 Agent 找对了金融证据？"],
          ["agent-runtime-refactor-one-day-blocked", "一个 Subagent 改动，为什么拖住了我们整整一天？"],
          ["032-ai-development-from-bug-loop-to-task-convergence", "从 Bug 循环到完整任务收敛"],
          ["etf-assistant-engineering-origins", "一个 ETF 投资助手的工程起点"],
          ["ai-coding-judgment-and-verification", "AI Coding 最贵的不是写代码，而是决定什么值得验证"],
          ["027-rag-revocation-publish-replay", "RAG：文档撤权与历史回放"],
          ["unavailable-is-correct", "数据过期后的受控刷新"],
          ["agent-runtime-constraint-governance-v2", "Run 预算与约束治理"]
        ]
      }
    ]
  },
  {
    "id": "application",
    "title": "部署运维",
    "subtitle": "从个人 Agent 到可长期运行的应用：部署、后端、持久化、外部服务与多模态交付。",
    "label": "DEPLOYMENT & OPERATIONS",
    "chapters": [
      {
        "title": "部署与持久化",
        "desc": "从最小自托管到后台任务与可靠恢复。",
        "items": [
          [
            "agent-app-deployment-recovery",
            "一个人如何低成本部署自己的 AI Agent"
          ],
          [
            "agent-app-durable-job-queue",
            "定时任务不是队列：让 Agent 后台任务及时执行并可恢复"
          ],
          [
            "agent-app-database-readiness",
            "Agent 的数据库选型：连得上，为什么还不能开始研究？"
          ],
          [
            "agent-app-compose-first-deployment",
            "从零部署个人 Agent：用 Docker Compose、PostgreSQL 和 HTTPS 跑通第一条链路"
          ],
          [
            "agent-app-connection-diagnostics",
            "Agent 服务器连不上：怎样区分云控制台、SSH、Git 和应用故障"
          ],
          [
            "agent-app-fixed-preview-release",
            "固定预发与正式发版：怎样证明正在运行的是刚刚验证过的版本"
          ],
          ["fundlix-operations-panorama", "从合并 PR 到生产上线：Fundlix 的 AI 自动化部署与运维全景"],
          ["github-actions-release-costs", "GitHub Actions 额度用完后，我重新设计了整条发布流水线"],
          ["async-eval-without-idle-runners", "真测还在跑，GitHub Actions 可以先退出吗？"],
          ["release-eval-second-candidate", "从 8/10 到 10/10，同一个版本为什么保留两份成绩？"],
          ["who-upgrades-the-deployment-receiver", "部署程序也要升级，谁来更新它？"],
          ["github-issue-start-service-receipt", "用 GitHub Issue 启动服务，怎么知道服务器真的执行了？"],
          ["recover-web-worker-without-duplicate-jobs", "Web 挂了，为什么要让 Worker 继续跑？"],
          ["agent-postgres-locks-and-async-boundaries", "一个数据库锁，为什么能卡住整个 Agent？"],
          [
            "agent-app-postgres-cold-restore",
            "个人 Agent 的冷恢复演练：从 PostgreSQL 备份找回原来的报告"
          ]
        ]
      },
      {
        "title": "外部服务与多模态交付",
        "desc": "消息渠道、图片生成与可信研究产物。",
        "items": [
          [
            "agent-app-lark-notifications",
            "为个人 Agent 接入 Lark：从研究报告到群消息"
          ],
          [
            "agent-app-wecom-notifications",
            "为个人 Agent 接入企业微信：用群机器人交付研究提醒"
          ],
          [
            "agent-app-image-generation",
            "如何给 Agent 接入图片生成，又不让模型决定金融事实"
          ],
          [
            "agent-app-email-delivery",
            "Agent 发出邮件之后：怎样证明研究提醒真的送到了？"
          ],
          [
            "agent-app-lark-identity-subscriptions",
            "Lark 机器人进阶：个人身份绑定与群订阅怎样可靠生效"
          ],
          [
            "agent-app-transactional-notification-outbox",
            "Agent 报告保存后，如何立即通知又不丢消息：事务 Outbox"
          ],
          [
            "agent-app-image-partial-recovery",
            "AI 图片任务失败后，如何只补缺失的图：从视觉简报到多画幅交付"
          ]
        ]
      },
      {
        "title": "身份、权限与业务写入",
        "desc": "保住既有账号、会话和业务数据，约束 AI 候选结果的采用。",
        "items": [
          [
            "agent-app-identity-provider-migration",
            "从独立登录到统一身份：怎样保住 Agent 的历史研究与权限？"
          ],
          [
            "fundlix-credential-lifecycle-panorama",
            "把模型 Key 收到一个入口，不是让所有环境共用一把 Key"
          ],
          [
            "agent-app-password-recovery",
            "个人 Agent 的账户恢复：忘记密码不只是发一封邮件"
          ],
          [
            "agent-app-versioned-ai-writeback",
            "模型回答正确，也可能不该写入：AI 应用的版本化写回"
          ]
        ]
      }
    ]
  }
];
export const chapters = collections.flatMap(collection => collection.chapters);
export const articleCount = chapters.reduce((n, chapter) => n + chapter.items.length, 0);

// #全景系列 is a cross-category tag: curated existing essays, never an additional canonical collection.
export const panoramaSeriesSlugs = Object.freeze([
  'financial-agent-from-talk-to-research',
  'agent-spec-driven-development-panorama',
  'ai-coding-quality-panorama',
  'agent-vs-backend-development-panorama',
  '017-prompt-to-answer-six-layer-panorama-v3',
  'agent-task-session-run-worker-schedule',
  'financial-agent-system-panorama',
  'one-report-nine-architecture-judgments',
  'agent-context-governance-principles',
  'agent-context-governance-actions',
  '025-agent-langfuse-from-trace-to-trustworthy-observability',
  'honest-agent-evaluation',
  'fundlix-credential-lifecycle-panorama',
  'fundlix-data-source-to-report-panorama',
  'fundlix-eval-release-evidence-panorama',
  'fundlix-operations-panorama',
  'agent-subagent-context-specialization',
  'agent-long-horizon-research-panorama',
  'vertical-financial-agent-principles-panorama',
  'etf-agent-framework-comparison-panorama',
  'agent-knowledge-retrieval-end-to-end',
  'agent-client-interaction-panorama',
  'agent-independent-evolution-panorama',
  'agent-from-four-to-six-layers',
  'private-to-open-agent-rebuild-retrospective'
]);

// A curated subset of the canonical catalogue, not a second classification tree.
export const learningPathSlugs = [
  "agent-in-15-minutes",
  "prompt-context-rag-memory",
  "agent-ten-modules",
  "tools-function-calling-mcp-skill",
  "conversation-context-memory-checkpoints",
  "agent-task-session-run-worker-schedule",
  "open-etf-agent-v010-system-design",
  "open-etf-agent-research-project-workshop",
  "agent-expert-subagent-review-judge",
  "open-etf-agent-report-review-workshop",
  "open-etf-agent-material-version-workshop",
  "open-etf-agent-evidence-and-history-workshop",
  "open-etf-agent-research-workbench",
  "open-etf-agent-verify-and-reopen-research",
  "open-etf-agent-prove-delivery",
  "open-etf-agent-staged-deployment",
  "017-prompt-to-answer-six-layer-panorama-v3"
];

// Optional workshops extend the beginner page without changing the guided path.
export const introWorkshopSlugs = [
  "open-etf-agent-daily-report-missing-source",
  "open-etf-agent-daily-mail-unknown",
  "open-etf-agent-recompute-financial-chart-workshop",
  "open-etf-agent-missing-answer-replay-workshop",
];

// Previously published URLs remain readable, without duplicating essays in search/navigation.
export const mergedArticles = {
  "fundlix-pr-to-production": "fundlix-operations-panorama",
  "rag-end-to-end-system-panorama": "agent-knowledge-retrieval-end-to-end",
  "agent-loop-to-application": "open-etf-agent-v010-system-design",
  "001-one-week-4-billion-tokens-etf-investment-agent": "etf-assistant-engineering-origins",
  "023-agent-publication-governance-retrospective": "019-agent-answer-publication",
  "runtime-natural-language-boundary-article-v2": "runtime-model-protocol-boundary-agent-article-v2",
  "028-agent-feedback-system-without-false-learning": "agent-failure-is-a-boundary-problem",
  "010-agent-first-brakes": "011-model-understands-code-authorizes",
  "partial-is-not-complete": "tool-results-outside-model-context",
  "green-tests-can-lie": "honest-agent-evaluation",
  "agent-engineering-knowledge-lifecycle": "027-agent-context-document-history",
  "honest-agent-failure-semantics": "agent-veto-authority-and-run-termination",
  "agent-reliability-mechanisms-without-blocking-progress": "agent-veto-authority-and-run-termination",
  "agent-trace-complete-observation-gaps": "025-agent-langfuse-from-trace-to-trustworthy-observability",
  "test-lifecycle-refactoring-retirement-and-spec": "docs-code-tests-evolve-together"
};

// Historical full-text editions remain readable at independent URLs but are not counted as new canonical essays.
export const historicalEditions = {
  "017-prompt-to-answer-six-layer-panorama-v1": "017-prompt-to-answer-six-layer-panorama-v3",
  "017-prompt-to-answer-six-layer-panorama": "017-prompt-to-answer-six-layer-panorama-v3",
  "multi-layer-agent-collaboration-outlook": "agent-subagent-context-specialization"
};
