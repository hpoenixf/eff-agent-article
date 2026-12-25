---
title: Agent 架构原则与系统方法
description: 用比较资料、保存报告的简单例子，理解 Agent 为什么要分清判断、执行、故障范围与真正的用户结果，并按需查阅九条原则和七组工程方法。
---

# Agent 架构判断：核心原则与外围方法

**这九条原则不是为了把 Agent 设计得更复杂，而是为了让用户真正拿到结果。**

下面用一个教学示例理解它们：同事请 AI 比较两份产品说明，回答“新版能不能导出 PDF”，然后保存一份带出处的报告。模型答对了，页面也显示“完成”，但保存接口没有返回确定的结果。**报告到底算不算交付了？**

这时不用先认识十几个模块，只需追问三件事：**谁负责读懂问题，谁知道文件有没有保存，出了错还能把哪些结果交给用户？** 前四条原则解决理解、授权和失败范围；第五到第七条帮助系统长期修改而不堆积旧机制；最后两条检查用户任务是否完成，以及改动是否真的带来收益。

如果第一次接触 Agent 架构，建议先读[一份报告背后的九个架构判断](/articles/one-report-nine-architecture-judgments)，跟着同一个例子走完；遇到具体问题，再回本页按原则查找。需要查看完整技术调用链，可读[六层系统全景](/articles/017-prompt-to-answer-six-layer-panorama-v3)。

这些是帮助作决策的判断，不是要新增九个审批步骤。模型可以提出计划；权限、保存结果和可追溯的记录，仍由真正掌握这些事实的程序确认。

<FlagshipEntry compact />

![一份报告的三个架构问题：谁理解、谁确认事实、失败影响哪里](visuals/reading-guides/principles-zh.svg)

## 第一层 · 九条核心判断

**记住这一个目标：** 用户能得到一份可靠、可核对、能重新打开的成果。职责分清楚、故障影响有限、旧机制可退出，都是实现这个目标的手段。

**怎么查：** ①—④ 看“谁说了算、出了错影响谁”；⑤—⑦ 看“下次修改会不会更难”；⑧—⑨ 看“用户是否得到更好的结果”。不用让每个请求都经过九次检查。


| 原则 | 核心问题 | 值得记住的一句话 | 深入文章 |
| --- | --- | --- | --- |
| <span id="principle-1"></span> **1. 模型负责语义，系统负责客观事实** | **谁负责理解？** | 模型可以看出新版增加了 PDF；但资料是否读到、工具是否获准、报告是否真的保存，要看程序的实际记录。 | [别让模型当状态机](/articles/runtime-model-protocol-boundary-agent-article-v2) · [职责分工](/articles/agent-model-runtime-mcp-skill-boundaries) · [六层全景中的执行链](/articles/017-prompt-to-answer-six-layer-panorama-v3) |
| <span id="principle-2"></span> **2. 复杂度必须归属正确的 Owner** | **谁拥有决定权？** | 读取器决定怎样读文件，存储系统确认是否写入；不要再造一个同时替两者签字的“总管”。实体身份由真正的领域 Owner 定义，子系统增加自己的不变量。 | [Owner 分工](/articles/agent-model-runtime-mcp-skill-boundaries) · [工具表面归属](/articles/agent-model-capability-presentation-tool-surface) · [一次 Runtime 重构的真实代价](/articles/agent-refactor-with-stable-contracts#一个-subagent-改动-为什么拖住了我们整整一天) · [实体身份与重建](/articles/editing-recurring-task-identity) |
| <span id="principle-3"></span> **3. 提议、批准、执行、生效是不同事实** | **什么才算真正发生？** | 模型说“保存报告”只是请求；收到可靠保存回执才是结果。若结果未知，不能当作从未执行就盲目重试。 | [独立 Publication](/articles/019-agent-answer-publication) · [Memory 持久效果](/articles/026-agent-memory-forget-durable-effects) |
| <span id="principle-4"></span> **4. 局部失败不能取得全局否决权** | **失败影响到哪里？** | 附图失败不应连带删除已经合格的正文；但缺少必需授权的内容不能绕过检查继续交付。 | [否决权与 Run 终结权](/articles/agent-veto-authority-and-run-termination) |
| <span id="principle-5"></span> **5. Context 是工作台，不是事实数据库** | **事实如何在长任务中保留？** | 模型忘记了第 3 页，不等于原文消失了；需要核对时应重新读取保存的原始资料。 | [工具结果外置](/articles/tool-results-outside-model-context) · [Main 压缩](/articles/agent-main-run-context-compaction) |
| <span id="principle-6"></span> **6. 坚持最小充分机制** | **需要多少机制才够？** | 比较两份短文档先完成读取、核对和保存，不必先搭一套通用规划与审批系统。身份已经改变时，直接重建实体比增加一套维持旧 ID 的代次机制更简单。 | [Entry 做减法](/articles/022-agent-entry-from-intent-to-direct-research) · [五不原则](/articles/code-cheaper-systems-harder-to-evolve) |
| <span id="principle-7"></span> **7. 按变化原因划分边界，让能力独立演进、安全退出** | **换一部分，哪些不该跟着改？** | 模型、Harness、服务编排和业务规则分别演进；能力可以引入、替换和退役，历史成果仍要可读。 | [《当模型、Agent 框架和服务都在变化，业务如何持续演进？》](/articles/agent-independent-evolution-panorama) · [代码与架构演化](/articles/code-cheaper-systems-harder-to-evolve) · [Extension Host](/articles/020-agent-extension-host-smartphone) |
| <span id="principle-8"></span> **8. 系统内部成功不等于用户任务成功** | **用户任务是否真正完成？** | 不仅要生成报告，还要确认用户能打开它、看懂比较结论并核对出处。 | [真实任务收敛](/articles/032-ai-development-from-bug-loop-to-task-convergence) · [HTML 交付](/articles/agent-html-evolution-challenges) · [全景中的结果与恢复](/articles/017-prompt-to-answer-six-layer-panorama-v3) |
| <span id="principle-9"></span> **9. 用对照测评归因，用真实任务验收整体收益** | **哪项改动有效，整体真的变好了吗？** | 用相同任务和口径对照。搜索变快或单层测试通过，不等于报告更准确、交付更可靠；还要看端到端的质量、时延、成本与风险。 | [《当模型、Agent 框架和服务都在变化，业务如何持续演进？》](/articles/agent-independent-evolution-panorama) · [局部改善与整体进步](/articles/local-improvement-is-not-system-progress) |

**为什么保留第八和第九条？** 第八条界定成功是否真正到达用户任务；第九条进一步核对一次改动是否产生可比较的端到端净收益，明确质量、成本、延迟与风险的取舍。不要把局部绿灯当作整体进步。

**不轻易加第十条：** 只有新认知真正改变一类问题的判断、可以跨多个模块使用、而且无法自然归入已有原则时，才考虑晋升。Budget 收尾、Memory 世代锁、特定 Schema parity 等属于值得查阅的实现经验，不必占据核心层。

### 第七、第九条怎样一起用

![模型、Harness、服务编排和业务的变化原因各不相同；治理与测评贯穿四层。](./visuals/agent-independent-evolution-panorama/03-layer-map.svg)

**先分清为什么改。** 模型负责理解与生成；Harness（执行引擎）负责推进和恢复运行；服务编排决定何时触发、怎样送达；业务定义研究口径、数据截止点和什么算合格。邮件换成 Lark，不需要重跑报告；早报提前，如果关键数据尚未发布，服务就必须把新的可用数据时间边界交给业务判断，而不是让一个定时器暗中改了研究口径。四层是变化边界，不要求部署四套服务。

**测评从设计时就准备。** 同时换模型和 Harness 时，比较「都不换、只换模型、只换 Harness、一起换」四组。能做受控对照时，固定题目、资料、工具权限和评分口径；最后看用户能否按时拿到准确、可核对的报告，以及花了多少时间和钱。组合不支持必要能力时，就如实标不兼容，不靠暗中换模型填满对照表。

[《当模型、Agent 框架和服务都在变化，业务如何持续演进？》](/articles/agent-independent-evolution-panorama)用同一个投研实例展开这两个判断。四层图用来判断改动归属，[六层调用全景](/articles/017-prompt-to-answer-six-layer-panorama-v3)用来追踪一次请求如何流转。

## 第二层 · 七组外围系统方法

| 遇到的场景 | 按需使用的方法 | 已有正文 |
| --- | --- | --- |
| <span id="method-1"></span> **1. 新功能取舍** | 例如给报告加可选图表：没有选择图表的用户，是否也被迫等待渲染、承担额外输入成本？新功能未来能否安全撤掉？ | [五不与系统演化](/articles/code-cheaper-systems-harder-to-evolve) |
| <span id="method-2"></span> **2. 职责设计与拒绝评审** | 上传资料失败、引用失效或保存失败时，先查是谁记录了事实、谁有权拒绝、拒绝应该影响哪一部分，不额外设置万能审批者。 | [Model/Runtime/Skill 分工](/articles/agent-model-runtime-mcp-skill-boundaries) · [否决权复盘](/articles/agent-veto-authority-and-run-termination) · [Subagent 重构事件复盘](/articles/agent-refactor-with-stable-contracts#一个-subagent-改动-为什么拖住了我们整整一天) |
| <span id="method-3"></span> **3. 证据传递与投影** | 报告引用一页资料时，确认那页确实被读取，引用对应原文，而不是只因为摘要里出现了一个链接就算有依据。 | [金融 Agent 证据链](/articles/financial-agent-trustworthy-evidence-chain) · [模型能力呈现与工具表面](/articles/agent-model-capability-presentation-tool-surface) |
| <span id="method-4"></span> **4. 完整设计与分期交付** | 可以考虑完整方案，但实施先沿**首份用户可取得的结果**排序必要依赖；外围能力不自动提前，阶段完成和整个产品完成分开。 | [任务收敛与周报三期交付复盘](/articles/032-ai-development-from-bug-loop-to-task-convergence#做了一整晚-周报还停在外围-我们为什么把一个大-spec-拆成三期) · [Spec 与 Evidence](/articles/026-agent-spec-evidence-workflow) |
| <span id="method-5"></span> **5. 验证与故障归因** | 确定性不变量用工程判断和边界回归；模型行为及用户效果按风险选择实际对照；诊断必须先定位真正失败的 Owner。 | [假绿测试](/articles/honest-agent-evaluation) · [失败归因](/articles/agent-failure-is-a-boundary-problem) · [Spec 研发流程](/articles/026-agent-spec-evidence-workflow) |
| <span id="method-6"></span> **6. 机制退出与工程知识** | 旧方案不仅存在于代码，也可能留在 Spec、Skill、Prompt 与测试中；现行约束有唯一维护处，历史原样保留，知识按任务加载。 | [工程知识的加载、记忆与退役](/articles/027-agent-context-document-history) · [五不与删除成本](/articles/code-cheaper-systems-harder-to-evolve) |
| <span id="method-7"></span> **7. 按 Interface 区分稳定性与演进方式** | “报告已保存”这类对外承诺要稳定；摘要写法、检索方法可以继续试验。按具体使用者和后果决定测试强度，而不是把整个模块一律锁死。对于可编辑实体，先区分不可变身份、可变配置与历史证据，再判断更新还是重建。 | [差异化演进契约：稳定什么，改变什么](/articles/agent-differentiated-evolution-contracts) · [产生这一思考的 Runtime 重构](/articles/agent-refactor-with-stable-contracts#一个-subagent-改动-为什么拖住了我们整整一天) · [盯盘任务为何需要重建](/articles/editing-recurring-task-identity) |
