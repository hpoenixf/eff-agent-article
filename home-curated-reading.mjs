// Editorial curation only: article identity, prose and history remain canonical in book.mjs and the article files.
const selections = [
  ['agent-in-15-minutes', ['入门','十五分钟入门 Agent','亲手理解模型、工具与执行循环。'], ['Start here','Agents in 15 minutes','Work through the model, tools, and execution loop.']],
  ['agent-model-runtime-mcp-skill-boundaries', ['架构','模型、Runtime、MCP、Skill 究竟怎么分工？','理解什么该由模型决定，什么应该确定执行。'], ['Architecture','Who owns what: model, runtime, MCP, and skill?','Separate model decisions from deterministic execution.']],
  ['agent-checkpoint-ownership-and-recovery', ['可靠性','Agent 保存什么，又凭什么继续？','搞清中断恢复与可重放执行的边界。'], ['Reliability','What should an agent checkpoint save?','Understand interruption recovery and replay boundaries.']],
  ['fundlix-eval-score-is-not-verdict', ['评测','题目拿了满分，为什么还没通过？','辨别任务得分、关键红线与真实验收。'], ['Evaluation','Full marks. Still blocked.','Distinguish task scores, critical constraints, and release acceptance.']],
  ['fundlix-data-source-to-report-panorama', ['数据','4.31% 的来路','从数据原始发布记录追到研究报告里的数字。'], ['Data','Where did 4.31% come from?','Trace an observation from its source to the report.']],
  ['github-issue-start-service-receipt', ['交付','点了一次部署，怎么确认服务器真执行了？','区分提交、执行和可核验的运行回执。'], ['Delivery','Did the server act on my GitHub issue?','Distinguish a request, its execution, and a verifiable receipt.']]
]
export function featuredReading(locale = 'zh') {
  return selections.map(([slug, zh, en]) => {
    const [label,title,description] = locale === 'en' ? en : zh
    return { slug,label,title,description,href: `${locale === 'en' ? '/en' : ''}/articles/${slug}` }
  })
}
