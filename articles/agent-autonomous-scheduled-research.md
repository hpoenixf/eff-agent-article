---
description: "以每周回顾和条件触发为例，拆开用户确认、日历机会、任务准入、研究与通知，说明后台任务怎样在重启和重试中保留原身份；公开示例分别展示独立 Worker 和一次确认的到期机会，不等同完整日程产品。"
readingBrief:
  takeaways:
    - "保存用户确认的时间、资料范围和预算，到期后再检查能否启动研究，不必让模型一直等待。"
    - "行情过期或读取失败应记为“未知”，不能当作“条件不满足”，否则可能重复触发研究。"
    - "个别来源确实读不到时，只交付剩余证据能支持的结论；核心依据缺失，就收窄结论。"
    - "重启后先查原任务和提交记录；通知已确定失败时，只处理通知，不重做研究。"
  appliesTo:
    - "为 Agent 增加定时或条件触发任务，并处理重复触发、重启和通知失败。"
  notFor:
    - "需要开箱即用的无人值守日程服务：公开示例仍需显式执行，未验证实时行情监控和长期运行效果。"
---
# Agent 不必一直在线思考：我们怎样让研究在对话结束后按时继续？

> **Fundlix v2.2.2 公开模块 · Schedule：** Schedule 维护具体任务与执行机会，Worker 独立启动并凭原身份领取；竞争唤醒不得重新生成同一任务，未结算的模型调用保持未知。源码、时间触发与实际邮件送达是三件事。 [固定源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/schedule/tasks.mts) · [对应测试](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/scheduled-tasks-fresh.test.mjs)。此处为源码与测试定位，不是新一轮实测或生产验收。


“每周三晚上帮我检查一次持仓，发现重要变化再提醒我。”

对话里的 Agent 很容易回答“好的”。困难在于：等浏览器关闭、服务器重启、下一次时间到来时，这句话究竟由谁记住、谁有权启动研究、又如何保证不会把同一份报告生成两次？

最初，我们只需要处理用户当前这一轮请求。后来，ETF Agent 开始支持不依赖聊天连接的研究任务：用户确认一次，后台在约定的机会启动有界研究，报告进入独立历史，通知失败也不重新跑模型。

我们最终没有把模型循环改造成一个永不结束的后台进程，也没有通过外部 cron 不断模拟用户发消息。**持久的是用户确认的任务定义，不是一次永远运行的 Agent；每次到期只获得一次候选执行机会，真正是否启动研究仍由原有授权与资源规则决定。**

## 一、为什么“定时调用 Agent”不是定时研究

假设每周调用一次聊天接口，把相同的提示词交给模型。这当然可以启动新请求，但很难回答几个必要的问题：

- 用户确认过哪一版任务？后来改了数据范围，是立即生效还是需要重新确认？
- 同一个时刻被两个 Worker 扫到，能不能只创建一个研究任务？
- 上周的研究尚未结束，本周又到点，是并行执行、补发还是跳过？
- 研究已经提交报告，通知服务却失败，重试应当重新研究还是只补发通知？
- 用户暂停的是未来的日程，还是要取消正在执行的任务？

这些并非提示词的理解问题，而是长期执行的身份、授权、状态和资源问题。模型可以帮助解释“我想每周回顾什么”，却不能凭一句“明白了”创造无限期后台执行权。

成熟的工作流系统同样重视持久时间与执行状态，例如 [Temporal 的 Schedule 与 Workflow 机制](https://docs.temporal.io/workflow-execution)。我们借鉴的是“时间触发、耐久执行和业务效果分开”的思路，而不是宣称自己采用了 Temporal，或者重新实现一套通用工作流平台。

## 二、先把一条自然语言约定变成可确认的定义

我们把用户想要的长期安排拆成两步：**Agent 提议，用户确认**。

提议阶段可以补全触发时间、时区、研究说明、资料范围、交付位置和资源限制；但只有用户在认证入口确认了版本化的有效定义，系统才允许未来无人值守地发起任务。

一条教学示例可以这样展示，不代表实际 API JSON：

| 项目 | 确认后的约定 |
| --- | --- |
| 触发 | 每周三 20:00，按指定 IANA 时区解释 |
| 工作 | 核对已授权的组合快照与基金资料，输出本期回顾 |
| 研究上限 | 每次有限的模型请求、工具尝试、截止时间与共享额度 |
| 交付 | 独立 Task History 中保留报告，App 通知指向已提交结果 |
| 生效 | 只有当前经用户确认的定义修订可以生成后续任务 |

这样做还有一个非常实际的好处：修改描述不必总是推翻整个历史，而改变来源、条件、权限或执行限制时，必须重新看清并确认有效范围。旧任务保留自己原先的定义版本，不能因为新编辑而被悄悄“升级”。

系统保留原来的 `once`、`weekly` 语义与哈希，同时增加明确版本的新时刻与间隔定义。对不支持的类型或版本，直接拒绝激活，不猜测一个最接近的调度方式。

## 三、日历给出执行机会，不保证每个机会都有一份报告

定时并不只剩“每周一次”。

当前调度定义可以表达四类时间安排：原来的 `once`、`weekly`，以及后来增加的指定时刻 `at`、带 UTC 起点的 `interval`。间隔有最小支持精度和明确终止条件，包括取消前有效、截至某一时刻或累计固定数量的日历机会。

这里存在一个不易察觉的区别：**三个日历机会，不等于三份成功报告。** 某个机会因为服务停机、仍有任务在执行或超过允许的补偿窗口而跳过，不会为了“凑够三次成功”在后面无限追加。

按间隔计算的触发点锚定 UTC 已流逝时长；按周安排则遵循指定时区的民用时间。遇到夏令时不存在的时刻会跳过，重复出现的时刻按既定规则只触发一次。把两者混成“上次执行完成后再延迟多久”，既会导致时间漂移，也会改变用户原本确认的约定。

两个后台实例同时发现同一个时间槽时，由稳定的 occurrence 身份与数据库准入竞争决定结果，而不是每个进程都各自启动研究。错过多个槽位时，只考虑宽限期内最新一个合法机会，不形成补发风暴。

## 四、条件监控不能让模型每隔一分钟猜一次

指定时间还不是全部需求。用户可能想要：“当某项指标首次满足阈值，再做一次研究。”这意味着先观察外部事实，再判断是否值得创建研究任务。

我们没有选择“每次读取行情都调用模型，让模型判断是否达到条件”。当前实现把条件表示为有版本的只读来源、带单位的数值比较和有限组合谓词。比较由代码完成，模型只有在研究任务正式获准后才参与分析。

一条简化规则是：

> 指定标的、币种与价格单位；当经过时效验证的观察值小于等于 5,000 时，申请一次研究。

为什么必须记录标的、单位、币种、`asOf` 与观察身份？因为一份过期的价格、另一币种的数字、来源读取超时，都不应该自动被解释为“没有达到阈值”。

因此条件结果是三值，而不是布尔值：

| 观测结果 | 含义 | 能否凭此发起研究 |
| --- | --- | --- |
| `true` | 有效且同口径的观察满足条件 | 还要经过 Task 准入 |
| `false` | 有效观察明确不满足条件 | 不发起，可作为以后重新满足的前置状态 |
| `unknown` | 数据过期、读取失败或口径不匹配等 | 不发起，也不伪造一次由真变假的边沿 |

接下来还有两种不同的触发模式。

`firstMatch` 只在条件匹配**并且原 Task 真正创建成功后**锁存。如果数据满足条件但因权限或额度没有获准创建 Task，不能谎称已经触发成功；一旦正式创建，之后研究失败或通知重试都不允许自动再触发一次。

`everyEdge` 则观察首次满足或明确的“假→真”变化，受冷却期、重叠和额度限制。冷却期内的边沿被记录为压制，并不偷偷排队到冷却结束后补发；持续为真也不会每次轮询都重跑研究。`unknown` 更不能用来重新武装边沿。

当前条件链已使用真实 PostgreSQL、正常应用装配和**合成 `mockQuote`**输入验证；实际行情供应商的接入与运行资格仍待办理。

## 五、从触发到报告：六个事实不能合成一个成功状态

我们复用现有 Schedule、Task、Run、Control、Publication、History 和 Notice 的权威记录，而没有增加第二个调度数据库或一个新的“长期在线 Agent Runtime”。

```mermaid
graph TD
UserRequest["用户请求"] --> ModelProposal["模型提议"]
ModelProposal --> AuthenticatedReview["已认证评审"]
AuthenticatedReview --> ConfirmedSchedule["已确认的计划"]
ConfirmedSchedule --> TimeOrObservation["时间或观察记录"]
TimeOrObservation --> TriggerDecision["触发判断"]
TriggerDecision --> SuppressedOrUnknown["未展示或未知"]
TriggerDecision --> TaskAdmission["任务准入"]
TaskAdmission --> FiniteResearchRun["有限研究运行"]
FiniteResearchRun --> CommittedPublication["已提交发布内容"]
FiniteResearchRun --> FailedOrPartialTask["失败或部分完成的任务"]
FailedOrPartialTask --> TaskHistory["任务历史"]
CommittedPublication --> TaskHistory
CommittedPublication --> AppNotice["应用提醒"]
```

图中的 `TriggerDecision` 不意味着每个触发条件都能走向 `TaskAdmission`。只有版本、权限、资源、冷却和重叠限制全部满足，才走准入；其他状态记录拒绝、跳过或未知，不启动模型。研究中若失败，也保留已发生的 Task 与合法成果，而不是逆向删除触发事实。

核心的六种事实是：定义已确认、时间或条件已到达、Task 已获准、Run 已执行、报告已提交、通知已投递。它们分别由原 Owner 负责。

Task 可以根据明确的持久续接意图创建后继 Root Run，但所有 Root 仍在同一个 Task 截止时间和预算范围内；一次 Run 失败、自然语言说“继续”或 SSE 断连，都不自动获得新 Run 的权限。

### 一个来源读不到，报告还该不该发？

有次早报准时启动，却在读取一个链接时停住了：对方的重定向不符合读取规则，一条来源失败，整份正文没能生成，也没有进入邮件发送。这不是调度没跑，也不是邮件丢了。问题出在生成阶段：来源不可用，被当成了整份报告不可交付。

更有用的判断是：**拿掉这条证据，哪些结论仍然站得住？** 如果读不到的是背景资料，已经核实的结论可以照常交付；如果那是支撑核心结论的唯一出处，就删掉或收窄那条结论，别用昨天的说法补齐。取证失败的技术细节留在运行记录里；正文只在影响读者判断时说明证据边界。

[修复的对照用例](https://github.com/hpoenixf/open-etf-agent/pull/114)只验证了一种明确结果：第二条来源在跟随重定向之前就被拒绝，原版中断，修复后仍能发布由第一条已核实来源支撑的正文和引用。网址检查不变，也没有重跑原先失败的那次早报或发送邮件。若请求已经发出却没有回执，仍然要先查原请求，不能把它当作已确定失败。

历史报告也不写回当初确认日程的那段聊天。每个 occurrence 对应独立的 Task History 记录，用户稍后阅读或明确发起追问，是另一条经认证的读取或对话入口。

## 六、进程重启和丢失 COMMIT 回执，才是调度真正难的部分

最危险的时刻，不是正常的每分钟扫描，而是一个 Worker 已经向数据库提交准入事实，进程却没收到成功响应。第二个 Worker 如果把“我没看到回执”当成“上次没有执行”，就可能重新创建任务或重复调用模型。

我们因此把观察读取与短事务分离：慢速来源 I/O 在数据库锁外发生，回来时携带原 revision、fence、lease 与观察 identity；事务内重新核对仍生效的确认、授权和资源限制，再把观察回执、条件状态与原 Task/Control 意图一起提交。

如果数据库实际提交了，但测试包装器丢掉提交后的 ACK，恢复只能按原 receipt 判断，不得以新的身份重来。取消或重新确认定义以后，迟到的旧观察也不能穿越原 fence 影响新版本。

**条件观察本身另有预算。** 一次轮询即使返回未知也占用了真实的读机会，不能因为“没查到”就退款；同时，这一笔轮询预算不能冒充已经消耗的模型研究预算。提高日程定义的未来上限也不自动给当前扣费周期充值。

最终通知同样有自己的 outbox、投递身份和重试。通知失败可以重试那份已提交报告的引用，不能借此再次运行研究。这是我们最想避免的一类“重试表面成功，后台多做了一轮工作”的隐患。

### 先把独立执行缩到一个可运行的例子

如果只想理解“提交进程退出以后，谁继续执行原来的工作”，不必先部署整套日程系统。[Fundlix v0.9 的固定实现](https://github.com/hpoenixf/open-etf-agent/tree/dad9c6e64f32c3d7579aea96613776b40917ec6d)只提炼这一层：提交一个明确身份的 Run，另一进程拿到原 Session 的执行租约，再进入同一个 Runtime。本文前面的日历、条件触发、Task History 和通知仍是原 ETF Agent 的完整能力，不因这个小切片而一并成为公开版功能。

使用 Node 26（README 声明的支持区间）在新目录中取代码后，可以运行下面的合成示例；[本次核对的稳定 main README](https://github.com/hpoenixf/open-etf-agent/blob/e888ee911ca784d6488f33def31abf225293719a/README.md)提供使用入口。

```bash
git clone https://github.com/hpoenixf/open-etf-agent.git
cd open-etf-agent
git switch --detach dad9c6e64f32c3d7579aea96613776b40917ec6d
npm ci --ignore-scripts --no-audit --no-fund
npm run build
node dist/src/session-cli.mjs submit --session runs/worker-example --run original-example --case durable-publication
node dist/src/session-cli.mjs work --session runs/worker-example --run original-example
node dist/src/session-cli.mjs publication --session runs/worker-example --run original-example
```

`submit` 写下请求、绑定、额度和截止时间后就退出，不调用模型或工具。`work` 是另一个进程：它读取两份合成资料、保存报告并提交正文；最后一条命令只读原正文与回执，不重新研究。示例的模型动作由脚本给出，SQLite 提交、文件和进程交接则实际执行。原来的 30 秒截止时间从提交时开始，等到执行进程启动才重新计时会改变任务本身。

这里最容易混淆的是停止原因：Worker 收到 SIGTERM，并不等于用户取消研究。已封存的动作可以留给下一进程；但模型请求已经发出、结果又没有可靠落盘时，恢复不会猜测“应该没成功”而再发一次。这个区别可以沿[薄 Worker 入口](https://github.com/hpoenixf/open-etf-agent/blob/dad9c6e64f32c3d7579aea96613776b40917ec6d/src/worker.mjs)进入原 Runtime，并在[实际进程中断用例](https://github.com/hpoenixf/open-etf-agent/blob/dad9c6e64f32c3d7579aea96613776b40917ec6d/test/worker-process.test.mjs)中观察。它守住的是原身份与已发生效果，不是给不确定请求加一个自动重试按钮。

<!-- open-etf-case:worker@e1b8e4edde724548fab16d8ca4b205379bfa7f30 -->
### 让提交进程退出后再执行原 Run

固定公开快照的[Worker CLI 用例](https://github.com/hpoenixf/open-etf-agent/blob/e1b8e4edde724548fab16d8ca4b205379bfa7f30/test/worker-cli.test.mjs)把“提交已落盘”和“实际开始执行”拆成两个进程，直接检查它们是否仍指向原来的工作。

在所链固定快照按 README 安装依赖后，运行：

```bash
node --test --test-concurrency=1 --test-name-pattern='^9\.1 submit exits before a separate work process drives and reads the original Run$' test/worker-cli.test.mjs
```

`submit` 返回时 Run 是 `ready`、没有 owner，模型与工具用量均为零；随后独立 `work` 进程完成同一个 Run，Publication 修订为 1。再次 `work` 只回读终态，不新增用量或正文修订。

这条测试不设置日历触发、不创建 Task 队列，也不验证通知或多 Worker 并发；它只检查独立执行、原身份和终态回读。
<!-- /open-etf-case -->

### 再向前一步：一次确认，只关联一个原 Run

Worker 解决了“谁继续执行”，还没有解决“这次时间机会到底获准创建哪一个 Run”。[v0.18 无模型验证使用的固定源码](https://github.com/hpoenixf/open-etf-agent/tree/b1d2431a6b86bd0120f2fe5acb531ef928e92de2)补的是这一小步，不是整套日历产品：可信调用者确认一个 UTC 时刻、IANA 时区和允许迟到的窗口，再显式调用 `schedule-wake`。

确认记录保留原问题、资料、工具权限和预算。时间到了，原 Session 在同一个短事务里插入原 Run 和本次机会的关联；两个进程重复唤醒，仍得到同一个身份。关联完成只表示任务已落盘，不表示研究成功。真正执行继续交给原 Worker，完成后的正文与附件仍从原 Publication 和 Reader 读取。

这也让失败有了具体含义：早到不创建 Run；超过迟到窗口记为错过，不补发新任务；确认回执丢失后按原确认身份查询，不续期、不刷新预算。取消先发生就不创建 Run；如果已创建，则沿原取消入口处理，保留已发生的用量和已经提交的报告。

在该固定提交的新目录中按 README 安装依赖，可以运行[跨进程交付场景](https://github.com/hpoenixf/open-etf-agent/blob/b1d2431a6b86bd0120f2fe5acb531ef928e92de2/test/schedule.test.mjs)：

```sh
node --test --test-concurrency=1 --test-name-pattern='^18 different-PID Worker completion, readonly Publication and original Reader exact bytes$' test/schedule.test.mjs
```

这条合成场景让另一个进程执行原 Worker，再只读正文和报告字节，不需要模型账户。手动接口可从[CLI](https://github.com/hpoenixf/open-etf-agent/blob/b1d2431a6b86bd0120f2fe5acb531ef928e92de2/src/session-cli.mjs)中的 `schedule-confirm`、`schedule-wake`、`schedule-inspect` 和 `schedule-publication` 进入；完整范围见[同版设计](https://github.com/hpoenixf/open-etf-agent/blob/b1d2431a6b86bd0120f2fe5acb531ef928e92de2/openspec/changes/v18-schedule-occurrence/design.md)。

这个切片使用显式选择的 schema5 新库，不迁移旧库，也不装后台服务。机器重启后仍需要调用者再次执行 wake；周期计划、行情条件、通知和上文完整 Task History 不在其中。单个合成闭环不能替代独立真实调用与发布核验，也不意味着电脑会自行在约定时间醒来。


更直接的操作方式见[同版手册](https://github.com/hpoenixf/open-etf-agent/blob/b1d2431a6b86bd0120f2fe5acb531ef928e92de2/docs/schedule-occurrence.md)。在独立目录选择一个未来时刻并确认：

```sh
INSTANT="$(node -e 'console.log(new Date(Date.now()+60000).toISOString())')"
node src/session-cli.mjs schedule-confirm --session runs/schedule-demo --schedule one-shot --revision 1 --instant "$INSTANT" --zone Asia/Shanghai --lateness 60000
```

保存返回的 `reference.confirmationHash`。确认只保存身份，不会启动后台等待；到选定时刻，在允许迟到窗口内将下面的 `CONFIRMATION_HASH` 替换为该值再执行：

```sh
node src/session-cli.mjs schedule-wake --session runs/schedule-demo --schedule one-shot --hash CONFIRMATION_HASH
node src/session-cli.mjs schedule-inspect --session runs/schedule-demo --schedule one-shot --hash CONFIRMATION_HASH
node src/session-cli.mjs schedule-publication --session runs/schedule-demo --schedule one-shot --hash CONFIRMATION_HASH
```

过早调用不会替你等待，错过首次物化窗口也不会自动挪到下一次。已提交后重复 `schedule-wake` 仍沿原 occurrence 和原 Run 读取，不另开研究、不刷新预算。报告与 Reader 的原字节回读、同 Run 终态重放保留在[无模型 CLI 资格回执](https://github.com/hpoenixf/open-etf-agent/blob/b1d2431a6b86bd0120f2fe5acb531ef928e92de2/docs/verification/v018-schedule.safe.json)中。

真实模型路径则从[原 Schedule API](https://github.com/hpoenixf/open-etf-agent/blob/b1d2431a6b86bd0120f2fe5acb531ef928e92de2/src/schedule.mjs)进入：[本轮固定真实任务记录](https://github.com/hpoenixf/open-etf-agent/blob/b1d2431a6b86bd0120f2fe5acb531ef928e92de2/docs/verification/v018-real-ten.safe.json)先确认时间，确认与到期前检查都不派发；实际到期后显式唤醒一次，由原 Worker 和 Admission 继续同一个 Run，再沿 Publication 交付并由只读 Session Reader 冷读原报告。这回答的是“获准的时间机会能否接上原任务”，不是“后台是否会替用户准时启动”。

[较早的真实调用记录](https://github.com/hpoenixf/open-etf-agent/blob/b1d2431a6b86bd0120f2fe5acb531ef928e92de2/docs/verification/v018-release.safe.json)仍独立保留。上面的 CLI 演示是无模型验证，不能把 API 的真实调用记录移作 CLI 真实模型验收，也不能把冷读的零调用扩大为整个任务零调用。这些路径不证明后台自动唤醒、周期调度、金融质量或通用断电恢复。

公开版后续的 [v0.25 一次性 Scheduled Task](https://github.com/hpoenixf/open-etf-agent/blob/99485ed3e7d45d462f9908e53ff5653a8c0791c1/docs/scheduled-tasks.md)，把另一个容易漏掉的竞态说得更清楚：调用者 A 在原 Session 事务中创建了 Run，却在交给 Worker 前中断；调用者 B 再扫到同一任务时，**查到已有 Run 不等于 B 可以接管它**。新宿主只有在本次事务确实新建 Run、取得新建观察时才启动 Worker；否则保留原身份、预留与可能未知的效果，等待检查后通过原 `run work` 显式恢复。[同版并发回归](https://github.com/hpoenixf/open-etf-agent/blob/99485ed3e7d45d462f9908e53ff5653a8c0791c1/test/scheduled-tasks-fresh.test.mjs)检验的正是这一差别：避免重复创建，并不自动授权重复派发。

这仍不是无人值守的日程服务：v0.25 的 `run-due` 需要显式调用，只做有限扫描，不含 Cron、常驻守护进程、周期任务或未知工作的自动恢复。[同版验证记录](https://github.com/hpoenixf/open-etf-agent/blob/99485ed3e7d45d462f9908e53ff5653a8c0791c1/docs/verification/v025-release.md)也把 Runtime 完成与模型正文质量分开。上面 v0.18 的 `schedule-wake` 和这里 v0.25 的 `run-due` 是不同版本的入口，不应混用命令。

## 七、我们究竟验证到了哪里

这次能力不是只有一份 Spec。

原生时间调度的受控验证中，正常应用确认后自主经过三个 120 秒的 interval 槽位，保存三份独立完成报告，并验证重启后没有多出第四份补偿任务。条件调度的另一组合成运行验证了 `firstMatch` 一次、`everyEdge` 两次的实际报告与通知交接。两组属于不同源版本与验证窗口，不能拼成同一次运行。

受控 PostgreSQL 运行验证了并发竞争、确认／取消边界、提交后丢失 ACK 的恢复，以及轮询次数耗尽后不会自动追加额度；实际长期运行效果仍须在具体部署与通知链路中观察。

这些结果足以说明：**在指定应用装配与合成输入范围内，Schedule 能在会话之外启动有限任务，保留结果，并在重试中遵守原身份。**

上述工程证据对应定时任务的调度基础；用户日程部署、外部行情接入及付费模型的长期可靠性还需各自验证。“重要变化”通知、论点多期修订和用户更正属于 Weekly Review 产品验收。

## 结语：长期运行的应是约定，不是推理循环

如果从零开始，我会先问“这项工作何时获得用户授权、何时生成稳定任务身份、失败后怎样恢复”，再决定用哪种定时器。

我们没有让 Agent 永久在线等待下一个时间点，而是让**被确认的长期约定**维持状态，让每个独立、有限、可恢复的 Run 完成具体研究。

这条区分也解释了为什么定时能力可以先于完整周报产品成熟：前者保证约定何时、如何、在什么权限下产生研究机会；后者还必须证明每一份报告真的帮助用户判断持有逻辑是否发生变化。

---

<!-- agent-article-sync:guidance:start -->
## 延伸阅读与交流

[在个人博客阅读本篇](https://hpoenixf.com/blog/agent-autonomous-scheduled-research) · [公开工程文章文集](https://github.com/hpoenixf/fundlix-article)（欢迎 Star）。
<!-- agent-article-sync:guidance:end -->

