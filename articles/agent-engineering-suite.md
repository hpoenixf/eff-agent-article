---
description: "两份工具都自报 0.4.0，读完整日志也都通过。删掉最后一组回执，才看出哪一份会误报成功。用 Agent Engineering Suite 复验记录、交付包和用户行为。"
readingBrief:
  takeaways:
    - "验收记录可以格式正确、文件存在，却指向另一个包。先从需求确定目标，再独立核对文件。"
    - "要沿用一次验收的结论，先把用户取到的文件与受测样本对上。即使字节相同，结论也只覆盖当时测过的行为。"
    - "保留一份正常输入，再只拿掉一个必要条件。正确的软件应当改变判断，并说明缺了什么。"
    - "发布记录、主机交接和用户实际取得结果各有观察入口。缺哪一步，就去那一步复查。"
  appliesTo:
    - "接手另一个 Agent 的开发任务，或负责把 CI 测过的软件交到用户手里的维护者。"
  notFor:
    - "需要完整供应链安全审计、线上部署证明或模型质量评估的读者。"
---

# 验收记录全部通过，为什么交付的仍可能不是正确的软件？

我把同一份发布日志交给两份命令行工具。它们都报版本 `0.4.0`，都说发布流程走完了。日志里有发布检查、生产预检、主机交接，三步都成功。到这里，两份工具都答对了。

然后我把最后四条记录删掉。剩下八条，前两步依然成功，可我们再也看不出主机有没有接到任务。

一份工具说「缺少交接回执」，以状态码 1 退出。另一份仍然说「完成」，返回 0。**如果你只拿一份成功日志验收，就会把这两份程序都交给用户。**

这是一次本地对照实验。我从 npm 安装了 `@fundlix/suite@0.4.0`，复制出一份，在副本里故意让最终判断只看前两步。公开包给出了正确答案。日志是随包提供的虚构样例，没有发生真实部署。文末可以用同一组输入检查你手里的版本。

这个错误有两种查法。拿副本和验过的原件比，会发现文件变了。拿缺少回执的日志去试，会发现程序误报成功。如果错误在验包之前就存在，哪怕交付时一个字节也没变，第二种查法仍然管用。

| 接手时要问 | 去哪里查 | 最容易漏掉的情况 |
| --- | --- | --- |
| 这次通过记在谁名下？ | 对照任务、命令、版本和实际结果 | 记录写得完整，却引用了别的文件 |
| 用户拿到了哪一份？ | 从用户渠道取件，和受测归档的摘要比对 | 名字、版本相同，内容已经变了 |
| 它兑现了哪条承诺？ | 从安装后的入口，分别试应该通过和应该拒绝的输入 | 文件完全相同，验收却从来没试过失败分支 |

## 三个步骤都成功，等于生产在线吗？

用 Node.js 26.15.1 和 npm，在空的练习目录中运行。首次安装[固定版本包](https://www.npmjs.com/package/@fundlix/suite/v/0.5.1)需要联网，并在此写入包清单和依赖；练习本身只读取合成示例，结果打印到终端，不需要密钥、数据库或模型调用。

```sh
npm init -y
npm install --save-exact --ignore-scripts --no-audit --no-fund @fundlix/suite@0.5.1
./node_modules/.bin/agent-engineering-suite ops production node_modules/@fundlix/suite/skills/aes-ops/production.json --issue 42
```

找到 release-check、preflight、handoff 三项，再比较 complete: true 和 liveVerified: false。完整的是事件记录，而不是这次练习部署了生产。 这是单独练习，不是下文历史运行的重放。

## 一份确实存在的文件，怎么会指错包？

先看一个比改代码更小的实验。任务只有一句话，确认目标包是 `vite@7.2.0`。验收记录里写着检查已经通过，附了一份 `package.json`。你点开文件，里面的 JSON 完好无损。

如果你习惯在仓库根目录找这份文件，下面两次检查会给你不同的答案。

[Agent Engineering Suite 的一次公开实验](https://github.com/hpoenixf/agent-engineering-suite/pull/49)选了两种项目布局。Fastify 把要找的包放在仓库根目录。Vite 在一个仓库里维护多个包，根目录也有一份很像答案的文件。我们固定了两个项目的提交，核对三份文件的 Git 对象编号，再用发布版 Suite 0.4.0 复跑。

| 预先指定的目标 | 验收记录指向的文件 | 从文件读出的身份 | 记录检查 | 身份检查 |
| --- | --- | --- | --- | --- |
| `fastify@5.6.2` | `package.json` | `fastify@5.6.2` | 0 | 0 |
| `vite@7.2.0` | `packages/vite/package.json` | `vite@7.2.0` | 0 | 0 |
| `vite@7.2.0` | `package.json` | `@vitejs/vite-monorepo`，无版本号 | 0 | 1 |

0 表示通过，1 表示拒绝。后两行用的是同一份 Vite 源码。先验对，再只改记录里的文件路径，保留原先的「通过」。第三行指向的文件也真实存在，只不过它描述的是整个工作区。

这正是最容易被忽略的一步。让 Agent 打开它自己挑的文件，读出名字和版本，再把这两个值当成预期，选错文件也能自圆其说。**预期要从验收任务里取，实际值才从文件里读。** 两者必须能彼此反驳。

这里检查到的是包清单。没有构建 Fastify 或 Vite，没有测试它们的功能，也没有证据表明两家项目采用了 Suite。这个实验给维护者的建议很小。通用检查继续负责找出缺失记录和失效路径，知道项目布局的人补上包名和版本检查。把「一律取根目录」写进通用工具，反而会把第一行的经验变成第三行的错误。

## 绿色勾选究竟从哪里来

在 Agent Engineering Suite 里，负责读这份记录的是 Spec Flow。它沿用了早期 OpenSpec Evidence Kit 的工具。拿刚才的只读检查为例，任务已经勾选完成，工具会找任务编号相符的 `CHECK` 记录，检查结果是否按约定写为通过、来源是否标成实际观察、路径是否能解析到项目内的文件。

在随包样例里删掉被引用的 `check.txt`，检查就会失败。可在刚才的 Vite 实验里，把路径换成另一份真实文件，检查返回的却是下面的结果。

```json
{
  "change": "manifest-proof",
  "stage": "apply",
  "issues": [],
  "structuralOnly": true,
  "semanticQuality": "unverified"
}
```

最后两行划出了这次检查的范围。工具读了别人写下的结果，没有再执行表格里的命令。让一个读文档的工具自动执行文档里的任意命令，还会把读权限扩大成执行权限。需要重跑时，由项目把获准的测试放进独立步骤，输入和输出都容易核对。

随包的格式样例也保留了这个区别。读取 `status` 会看到 `recorded-complete`，同时还有 `rerun: false`、`release: not-claimed`。前人确实留下过完成判断。今天换一个 Agent 打开这份记录，今天的测试次数仍然是零。

### 先看全景，再决定从哪里接手

能从现有 Issue、测试和发布记录里找回目标、版本、结果和负责人的团队，继续用它们就好。Suite 最有用的时刻，是下一个人接手时遇到了这样的问题：

> 昨天验证了「服务重启后继续生成报告」。今天改了取消逻辑。昨天的通过还能用吗？

[![Agent Engineering Suite 全景：九个模块围绕决定、实现、证据与演进协作](/diagrams/agent-engineering-suite/01-landscape-zh.svg)](/diagrams/agent-engineering-suite/01-landscape-zh.svg)

*图 1　原版九个模块的分工。需求追问和 Spec 明确约定，架构与审查定位实现，Workflow 提供交接模板。History、文档、成熟度和路线图各自保存后续工作需要的信息。后文用到的 Ops 是后来加入的第十个模块。*

上一个人或许只看到了「重启成功」。接手的人要先找回当时用的版本、重启发生在哪一步、最后读到哪一份报告。找回这些信息，才知道哪些观察可以继续用，哪些问题当时根本没问过。

[![从重复猜测到可接续工作：决定、证据和下一步需要跨会话保留](/diagrams/agent-engineering-suite/02-failure-loop-zh.svg)](/diagrams/agent-engineering-suite/02-failure-loop-zh.svg)

*图 2　交接时保留决定、观察和下一步。只要输入和问题都没变，重复读同一份结论不会增加证据。*

## 后台报告已经取消，旧执行者又带着文件回来了

沿用一个教学案例。用户提交报告，关掉页面去开会。回来发现选错了日期，于是点了取消。此时后台有个早就领到任务的进程，恰好把文件写完了。

工程师可以把取消做成隐藏列表项。这样改得少，用户也很快看不到进度条。如果产品还承诺「取消后不能再下载这次生成的内容」，只隐藏一行就不够了。旧链接、重试和恢复进程都可能绕过列表。

这时值得先用需求追问（Grilling）确定一件事。**取消和发布，哪一个先被系统确认？** 本例选择保留已经交付的报告，也允许关闭页面后继续计算。对尚未发布的任务，取消一旦生效，旧进程即使写完文件，也不得把任务改回成功。这个选择让用户不至于误删旧报告，代价是服务端必须在发布前再核对一次任务状态。

[![后台报告合成案例：从关键决定到实现、验收和用户取得结果](/diagrams/agent-engineering-suite/03-task-journey-zh.svg)](/diagrams/agent-engineering-suite/03-task-journey-zh.svg)

*图 3　后台报告的教学路径。先确定任务身份和读取方式，再加入取消、恢复和重复投递。*

### 代码该改在哪儿，验收就看哪儿吗？

架构上可以让任务状态的维护者决定这一次发布能否生效。文件存储负责读写，访问控制根据当前权限决定谁能下载。这样，页面回调和重启后的进程都经过同一个判断。代价是发布时需要把「仍允许发布」和「登记成功」放在同一次有条件的更新里。先查询、再无条件写入，中间仍可能插进一次取消。

代码审查可以沿这两条调用路径找遗漏。验收还得再走一步，到用户实际访问的位置看结果。只盯数据库里那一列 `cancelled`，就可能漏掉一个仍可用的直链。

给这个例子安排一次复验，我会留着先前成功的下载测试，再把完成和取消的顺序调过来。

| 在同一个任务上安排的先后顺序 | 要从用户入口读到什么 |
| --- | --- |
| 报告先发布，用户随后取消，读取权限仍在 | 已交付的那一份仍可读 |
| 暂停在发布前，确认取消成功，再放行旧进程 | 任务仍显示已取消，原用户也取不到这份迟到的报告 |
| 写完文件、尚未登记时中断，再恢复并重复投递 | 沿用原任务，最终只有一份可见交付。撤销读取权限后再访问应被拒绝 |

第二行有一个容易省掉的动作。**先确认旧进程确实返回了，再检查下载。** 否则你可能刚好赶在它写回之前访问，得到一次很有说服力、也毫无区分力的失败。还要用第一行排除「下载服务从来就没通」的可能。

这些是给教学应用设计的验收条件。Suite 提供[交接模板](https://github.com/hpoenixf/agent-engineering-suite/blob/3b515de2f30e25b1e0757243f3ce4d1be19b00b0/skills/aes-workflow/references/handoff.md)，不会替项目实现取消，更不会替它访问真实模型或替用户下载报告。

[![各类材料的责任边界：合同、实现、观察、解释、评估和行动不可互相冒充](/diagrams/agent-engineering-suite/04-evidence-ownership-zh.svg)](/diagrams/agent-engineering-suite/04-evidence-ownership-zh.svg)

*图 4　把要求、实现、观察和判断分开。任务表写要做什么，`evidence.md` 记录观察，Verify 整理视图，`completion.json` 保存已经作出的决定。*

## 两个 Agent 各领了一张工单，为什么还会撞车？

甲改取消，乙改重启。两份计划都提到 `src/store.mts`。最省心的安排是让乙等甲合并，代价是乙连独立的重启测试也得等。完全放开并行又可能让两人各写一套「谁有权发布」的判断。

在这个教学例子里，甲先改共享的写入条件，乙先准备可暂停的旧进程。等甲给出提交号，乙把用例接到新版本上。交接单里最值得留的那句话就是「取消确认后，放行旧进程，原用户还能下载吗？」

共享文件值得提醒，是否需要排队得看具体修改。Suite 的[五组公开记录回放](https://github.com/hpoenixf/agent-engineering-suite/pull/46)里，有两组给出了相同的 `overlap`，处理办法却不同。

- Suite 的 #43 和 #44 都改了 `CONTRIBUTING.md`。一处还要求手工认领，另一处介绍了自动认领。即使 Git 容得下两段话，读者也不知道该听谁的。后来 #43 去掉了多余的手工限定。
- Fundlix Data 的 #52 和 #54 都改了两份 README。一处改顶部导航，另一处在后面追加说明。两份修改可以共存。拿文件重叠直接阻塞合并，会让人白等。

再看 Data #42。当时没有指派人，公开认领和关联 PR 却已经存在。只看指派栏，另一个 Agent 就可能接走正在做的工作。回放固定了各自的观察时点，还放入两组对照，一组修改不同文件，一组在当时没有可见认领。五组记录足以解释这些判断的差异，算不出日常误报率。

### 下一轮究竟要留下什么

我会在 History 留下「为什么取消不能删掉已交付的报告」，在用户文档写清「什么时候还能下载」。前一句防止维护者把保留旧文件当成残留数据清掉，后一句让用户决定要不要点取消。

[History 工具](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.4.0/skills/aes-history/scripts/cli.mjs)允许先把这个决定写进候选区，再按时间、日期和主题整理。合成目录里跑过的 `init → candidate → validate` 可以得到 `written` 和 `valid`。这说明记录写入成功、格式可读。是否值得长期保留，仍要看它会不会改变下一次决定。正式整理前，先用快照保护人工维护的段落。

[![成熟度与路线图的反馈：评估提供观察，行动需要独立判断和验收](/diagrams/agent-engineering-suite/05-maturity-roadmap-zh.svg)](/diagrams/agent-engineering-suite/05-maturity-roadmap-zh.svg)

*图 5　成熟度评分帮助发现缺口，Roadmap 安排要补的工作。分数不能替一条具体任务签收。*

例如，恢复测试通过后，[项目评分](https://github.com/hpoenixf/agent-engineering-suite/blob/3b515de2f30e25b1e0757243f3ce4d1be19b00b0/skills/aes-maturity/references/rubric.json)可以提高，[路线图](https://github.com/hpoenixf/agent-engineering-suite/blob/3b515de2f30e25b1e0757243f3ce4d1be19b00b0/skills/aes-roadmap/references/item.json)上的「取消后拒绝迟到结果」仍然可以保持候选状态。没有验证过的权限分支应当标为未知。把它记成零分，会让人以为已经观察到失败。把它记成完成，又会让下一位维护者跳过它。

## 装到用户手里的，到底是哪一份？

同一个模块在源码里只维护一套，用户却有好几种拿到它的办法。只需要 History 的人可以单独接入，使用 Codex 的团队可以安装插件。有人则只想在终端里查一份昨晚的发布日志，装一个 npm 命令就够了。

[![一份核心源生成四类交付：单独与整套 Skill、单独与整套插件](/diagrams/agent-engineering-suite/06-source-packaging-zh.svg)](/diagrams/agent-engineering-suite/06-source-packaging-zh.svg)

*图 6　原版的两种选择可以组合。单模块或整套决定采用范围，独立 Skill 或插件决定接入方式。*

分发方式越多，越值得从安装之后开始测。2026 年 10 月 28 日的[安装回执](https://github.com/hpoenixf/agent-engineering-suite/blob/b18b0c14b70bc3e9f2b6f9304205bc325bd12ea9/docs/verification/native-remote-install.json)保留了一个很具体的答案。在 Linux、Codex CLI 0.163.0 上，从固定的 Git 提交分别安装 History 插件和当时的整套插件，列出、逐文件比对、再移除。单插件 11 个文件，整套 68 个文件，内容均与当时的构建相符。

这样做比检查源码目录多花一次安装和清理的工夫，却能发现打包漏文件、装到了旧缓存之类的问题。那次检查没有运行模型。今天换成 npm 包，也得从 npm 的入口另验。实际使用时，同一模块选一种安装方式，避免单独安装和整套安装互相遮盖。

### npm 已经收下包，为什么 Actions 还是红的？

2026 年 12 月 21 日，Suite 0.3.0 的同一次发布遇到过两种失败。两次都可以点「重跑」，但该重跑的步骤不同。

第一次卡在上传。验包通过，`publish` 报 `ENEEDAUTH`。维护者登录 npm，把这个包的发布权限绑定到指定仓库、`publish.yml` 和 `npm-production` 环境，再沿原标签重跑。这回日志里出现了 `+ @fundlix/suite@0.3.0`。

接着红的是 `consumer`。它能读到版本信息和来源证明，下载压缩包却得到 `404`。如果只保留一个「发版失败」，下一位 Agent 很可能再传一次。可上传已有回执，用户缺的是可下载的包。等公开地址能取到文件后，维护者只重跑了失败的消费端作业。

这次工作流有一个值得借用的做法。验包时记录归档摘要，上传作业按产物编号取回那一包，消费端再从公开地址下载，重新计算摘要。三个作业对上了同一个 SHA-256，缩写为 `9c68fb7a…2caad625`。空目录安装后，Ops 也读懂了包内样例。

**摘要要和哪一份记录比，跟计算摘要一样重要。** 如果期望值也在下载后临时从同一个文件算出来，换错包照样能通过。保存受测归档及其独立验收记录要占存储，也得管理保留期限。换来的好处是，下一次排查时能先回答「交出去的文件有没有变」，再决定要不要重新构建。

### 拿到原件，为什么仍然可能有问题？

2026 年 12 月 22 日，Python 客户端 PyMilvus 3.0.6 的公开事件给出了另一条边界。项目仓库的[安全报告](https://github.com/milvus-io/pymilvus/issues/4037)记录，带有恶意初始化代码的 wheel 和源码分发包通过项目自己的发布流程进入 PyPI。按报告时间线，UTC 07:24:24 上传，07:25:43 源码已回退。此时用户从包索引取得的文件并没有随仓库一起回退。维护者随后确认移除了相应版本，并增加了指定维护者审批。

假如把下载文件和这一次被污染的发布产物核对，字节完全一致也可以得到一个坏包。**比对能发现批准之后的替换，发现不了批准时就已经接受的错误。** 这也是为什么还要审查候选变更、限制谁能批准发布，并在出问题时分别检查源码、分发渠道和已安装环境。

这里还有一处需要克制。报告团队在隔离环境里用假凭据和模拟发送接口测试了原样代码，120 次没有观察到发送调用。包中存在恶意代码有公开依据。仅凭这份实验，无法判断每个安装环境实际发生了什么。下面的复验只用 Suite 自带的合成日志，不需要下载或运行涉事版本。

## 最小复验：拿掉最后一组回执

回到开头。现在你拿到的是一份用于检查发布记录的工具。它应该能区别两句话，「前两步通过了」和「三步都有成功回执」。我们不需要一台生产服务器就能试出差别。

在 Linux 的空目录里，用 Node.js 24 和 npm 运行。安装需要联网，后面的检查只读写本地样例。脚本会在当前目录创建并覆盖 `trial.json`。

```sh
npm init -y >/dev/null
npm install --save-exact --ignore-scripts --no-audit --no-fund @fundlix/suite@0.4.0
```

下面直接调用安装出来的命令。先喂完整的 12 条事件，再拿掉属于 `handoff` 的 4 条。两次都查同一张虚构工单 42。

```sh
node <<'JS'
const {readFileSync, writeFileSync} = require('node:fs')
const {spawnSync} = require('node:child_process')
const assert = require('node:assert/strict')
const pkg = './node_modules/@fundlix/suite'
const rows = JSON.parse(readFileSync(pkg + '/skills/aes-ops/production.json'))
const short = rows.filter(e => e.operation !== 'handoff')
assert.deepEqual([rows.length, short.length], [12, 8])

function check(events, expected) {
  writeFileSync('trial.json', JSON.stringify(events))
  const run = spawnSync('./node_modules/.bin/agent-engineering-suite',
    ['ops', 'production', 'trial.json', '--issue', '42'], {encoding: 'utf8'})
  if (run.error) throw run.error
  const out = JSON.parse(run.stdout)
  const got = [run.status, out.complete, out.firstUnconfirmed, out.liveVerified]
  console.log(got)
  assert.deepEqual(got, expected)
}
check(rows,  [0, true,  null,      false])
check(short, [1, false, 'handoff', false])
JS
```

输出从左向右依次是退出码、记录是否齐全且成功、第一个尚未确认成功的步骤、是否核实了线上状态。

| 输入 | 公开包 0.4.0 的实测输出 | 故意改错的本地副本 |
| --- | --- | --- |
| 三步都有成功回执 | `[0, true, null, false]` | `[0, true, null, false]` |
| 只保留前两步 | `[1, false, 'handoff', false]` | `[0, true, null, false]` |

要复现右栏，只在另一个临时目录的安装副本里，把 `node_modules/@fundlix/suite/skills/aes-ops/scripts/ops.mjs` 中寻找首个未完成步骤的 `phases.find(...)` 改为 `phases.slice(0, 2).find(...)`，其余不动。再跑同一段脚本，第二个断言会失败。这个改动模拟漏查最后一步，实验结束即可丢弃副本。

第二个用例同时检查退出码和具体原因。路径写错、程序崩溃也会导致非零退出，但这些错误说不出缺的是 `handoff`。反过来，只要工具一律报「缺交接」，第二行就能过，第一行会把它拦下来。**两次检查相互约束，才让这份很短的复验有用。**

两行输出的最后一项都是 `false`。即使三步记录完整，工具也没有连上主机。`ops plan deploy production v1.2.3` 只拟出工单标题，返回 `submitted: false`。`ops production` 只读保存的事件，也不会授权重试。要判断用户此刻访问哪一版，仍得查实际运行的制品和入口。若要判断那份后台报告能不能下载，就继续用原用户的身份去取。

## 交给下一位 Agent 的一句话

不用给每个任务加六张表。对开头这件事，交接时留下这样一段话就有用：

> 用 npm 安装 Suite 0.4.0，锁文件随测试保留。工单 42 的完整样例通过。只去掉主机交接事件，命令退出 1，指出缺少 `handoff`。本次只验证离线判断，线上版本尚未核对。

如果下一位接手的是后台报告，把最后的问题换成「确认取消后，旧进程确实交回了文件，原用户还能下载吗？」就够具体了。

交接前，值得再问一句。**哪一种错误交付也能通过现有检查？** 找到它，改动一个条件，看看结果会不会跟着变。开头那份工具只少查了一步，就把「预检通过」说成了「主机已接手」。让它读一次没有交接回执的日志，这个差别就藏不住了。

## 来源与复验入口

1. [Suite #49 的实验记录与完整复跑命令](https://github.com/hpoenixf/agent-engineering-suite/blob/29a6213946f610c90502ee32ccde2186f1f2da3a/docs/portability-public-manifests.md) · [Fastify 根清单](https://github.com/fastify/fastify/blob/f15d4eaba03d86786bec2de7aed1236718c813f9/package.json) · [Vite 目标包](https://github.com/vitejs/vite/blob/8293de0e17af8a876d49761ed6651bd38b709174/packages/vite/package.json) · [Vite 工作区](https://github.com/vitejs/vite/blob/8293de0e17af8a876d49761ed6651bd38b709174/package.json)。
2. [Spec Flow 的检查实现](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.4.0/skills/aes-spec-flow/toolkit/src/evidence.mjs) · [CLI 测试](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.4.0/skills/aes-spec-flow/toolkit/test/cli.test.mjs) · [格式样例](https://github.com/hpoenixf/agent-engineering-suite/tree/npm-v0.4.0/skills/aes-spec-flow/toolkit/examples/changes/example) · [早期工具迁移记录](https://github.com/hpoenixf/agent-engineering-suite/tree/3b515de2f30e25b1e0757243f3ce4d1be19b00b0/docs/legacy)。
3. [Suite #46 的冻结输入、回放脚本和各次修改链接](https://github.com/hpoenixf/agent-engineering-suite/tree/bfc9fa78e8ef97c50692e9d72671e65f4cc2ac33/examples/public-maintainer-replay) · [文件范围测试](https://github.com/hpoenixf/agent-engineering-suite/blob/bfc9fa78e8ef97c50692e9d72671e65f4cc2ac33/examples/work-overlap/compare.test.mjs) · [认领状态测试](https://github.com/hpoenixf/agent-engineering-suite/blob/bfc9fa78e8ef97c50692e9d72671e65f4cc2ac33/examples/contribution-availability/availability.test.mjs)。
4. [原版九个模块和安装入口](https://github.com/hpoenixf/agent-engineering-suite/tree/3b515de2f30e25b1e0757243f3ce4d1be19b00b0) · [插件安装与移除说明](https://github.com/hpoenixf/agent-engineering-suite/blob/b18b0c14b70bc3e9f2b6f9304205bc325bd12ea9/docs/installation.md) · [原稿中的发布故障与安装实验](https://github.com/hpoenixf/fundlix-article/blob/0cf58acf6a569040c7ca6f61dc8e96073addcad4/articles/agent-engineering-suite.md)。
5. [Suite 0.3.0 发布运行](https://github.com/hpoenixf/agent-engineering-suite/actions/runs/50750988407) · [发布工作流](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.3.0/.github/workflows/publish.yml) · [归档与公开下载比对代码](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.3.0/scripts/npm-release.mjs)。
6. [PyMilvus #4037 时间线与两种分发文件的摘要](https://github.com/milvus-io/pymilvus/issues/4037) · [维护者确认下架](https://github.com/milvus-io/pymilvus/issues/4037#issuecomment-7942447802) · [报告团队的隔离测试及限制](https://github.com/milvus-io/pymilvus/issues/4037#issuecomment-7943235910) · [维护者确认轮换凭据并增加审批](https://github.com/milvus-io/pymilvus/issues/4037#issuecomment-7944853594)。
7. [Suite 0.4.0 发布包](https://www.npmjs.com/package/@fundlix/suite/v/0.4.0) · [Ops 样例](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.4.0/skills/aes-ops/production.json) · [三步判断](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.4.0/skills/aes-ops/scripts/ops.mjs) · [Ops 测试](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.4.0/tests/ops.test.mjs) · [安装后测试](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.4.0/packaging/npm/installed.test.mjs)。

延伸阅读：[Agent 研发中的证据链与可信验收](/articles/026-agent-spec-evidence-workflow) · [工程知识维护](/articles/027-agent-context-document-history) · [发版前测过的，是用户下载的那一份吗？](/articles/test-the-artifact-you-ship) · [主机有没有接到任务？](/articles/fundlix-operations-panorama#用-github-issue-启动服务-怎么知道服务器真的执行了)
