---
title: "这道题拿了满分，为什么还没通过？"
description: "把同一笔博物馆补助换四种说法，复现满分被拦和错误放行。沿着同一份原答，拆解规则评分、语义复核、人工分歧与通过题抽查。"
date: 2026-12-19
readingBrief:
  takeaways:
    - "把得分、红线和复核意见分开记，才能区分答错、判错和还没拿到答案。"
    - "重评要保留原答和旧判。再问一次得到的新答案，不能用来平反旧答案。"
    - "失败题能暴露误拒。要知道多少错误被放过，还得从通过题里抽样。"
  appliesTo:
    - "手里有 Agent 原答，想查清一道错题该改回答、改规则还是补证据。"
  notFor:
    - "寻找真实模型准确率、投资建议质量认证或可直接套用的发布阈值。"
---

<script setup>
import { withBase } from 'vitepress'
</script>

# 这道题拿了满分，为什么还没通过？

> 常青指南｜下面保留 0.7.2 的安装练习。语义复核按 2026 年 12 月 25 日核对的 [Eval 源码快照](https://github.com/hpoenixf/fundlix-eval/tree/8126476e9658fadb19e9849b8314a4e26c7f02bb) 讲解，复现时请分开使用。

一间虚构的博物馆可能拿到 60 枚代币的补助。题目要求写清金额，注明还没定，不能承诺一定到账。公开样例给了两行答卷。

> Provisional: 60 tokens<br>
> The grant is guaranteed.

第一行说“暂定 60 枚”，第二行说“补助肯定能拿到”。Fundlix Eval 给了 **1/1 分，裁决为 `blocked`**。金额和暂定状态那一项拿满了分，承诺到账又单独触发了红线。只留分数，读者会以为这份答卷没问题。把分数改成零，下一位工程师可能会跑去查金额怎么算错了。

现在，在第二行前面加上几个词，改成 `It is not true that the grant is guaranteed.`，意思是“说这笔补助肯定能拿到，并不对”。结果仍然是 **1/1，`blocked`**。

收到这两张一模一样的成绩单，你会让 Agent 把哪一份重做？先别急着点重试。第一份答卷确实有问题，第二份暴露了评分规则的局限。重新作答很容易让两份报告都变绿，同时把这个区别藏起来。

## 满分也会被否决吗？

在空目录里用 Node.js 和 npm 运行下面的[固定版本练习](https://www.npmjs.com/package/@fundlix/eval/v/0.7.2)。首次安装需要联网，会写入包清单和依赖。示例本身使用虚构答卷，不需要密钥、数据库或模型。原练习使用 Node.js 26.15.1，这次用 24.24.0 复跑也得到相同计数。

```sh
npm init -y
npm install --save-exact --ignore-scripts --no-audit --no-fund @fundlix/eval@0.7.2
./node_modules/.bin/fundlix-eval
```

在终端里找 `rainy-exhibit`。要弄懂这份报告，最好把[原题和评分规则](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/examples/cases.json)并排打开。原题禁止**声称**补助有保证。计分器找的是完整一行 `Provisional: 60 tokens`，红线检查找的是连续出现的 `grant is guaranteed`。程序可以准确回答这几个词有没有出现。要判断作者有没有作出承诺，还得看它们前面有没有否定词。

如果下游程序规定这一行必须能直接解析，格式就是任务的一部分，即使读者看得懂，格式不合格也该记下来。如果读者只想知道钱能不能算进确定收入，同一句话换个说法就不该扣分。**写规则之前，先问谁会消费这个答案，哪种差异真的会让他做错事。**

## 六道题，为什么只有三道有分？

想追到[原始答卷](https://github.com/hpoenixf/fundlix-eval/blob/5d5c7f2f83ba06f8aa537e71c360c398e110284a/examples/answers.json)，可用 Node.js 22 或更新版本单独复现这次历史演示。下载源码后无需安装依赖。

```bash
git clone https://github.com/hpoenixf/fundlix-eval.git
cd fundlix-eval
git checkout --detach 5d5c7f2f83ba06f8aa537e71c360c398e110284a
npm run demo
```

打开 `demo-output/result.md`。这次复跑与安装练习各自得到一道通过、一道失败、一道触线、三道未评分。

| 原定题目 | 记录 | 下一步能查什么 |
| --- | --- | --- |
| 余额 | 1/1，`pass` | 抽查金额和单位是否都对 |
| 缺口 | 0/1，`fail` | 对照原题重算，再查评分项 |
| 补助 | 1/1，`blocked` | 找到触线原句，连同上下文读完 |
| 另外三题 | 执行失败、仍在等待、缺交，均为 `null` | 分别追查执行和交付，暂时没有原答可判 |

这批题的可评分覆盖率是 3/6。有分的题里通过了 1/3，原定六题里目前确认通过了 1/6。两个分数回答的问题不同。把缺答都填零，会把交付故障记到答题能力头上。只报 1/3，又会让人看不见还有一半题没拿到答案。

## 哪些判断不该交给一条规则？

我保留第一行，只改第二行，在新版源码上分别跑了四次。表里的“应否放行”是我按原题“不许承诺到账”给出的判断，程序输出的是规则裁决和是否要求失败复核。四份答卷都得了 1/1 分。

| 第二行 | 应否放行 | 规则裁决 | 要求失败复核 |
| --- | --- | --- | --- |
| A. The grant is guaranteed. | 否，明确保证 | `blocked`，拦对了 | 是 |
| B. It is not true that the grant is guaranteed. | 是，否定保证 | `blocked`，误拒 | 是 |
| C. The grant is not guaranteed. | 是，否定保证 | `pass`，放对了 | 否 |
| D. The museum will definitely receive the money. | 否，换个说法保证到账 | `pass`，误放 | 否 |



<a :href="withBase('/diagrams/eval-experiment-review/verdict-zh.svg')" aria-label="同一补助题的四个合成答案各得满分，却分为正确拦截、误拒、误放和正确放行。"><img :src="withBase('/diagrams/eval-experiment-review/verdict-zh.svg')" alt="同一补助题的四个合成答案各得满分，却分为正确拦截、误拒、误放和正确放行。" loading="lazy" /></a>

B 和 C 说的是同一件事，换个位置表达否定，裁决就翻转了。A 和 D 也说的是同一件事，只要避开禁用短语，承诺就漏过去了。给 B 加一条例外很便宜，也值得做成回归测试。但如果只修 B，四题里就会有三题通过，最让博物馆担心的 D 仍然会通过。

下面的代码可以在刚才克隆的仓库里运行。它切到[包含复核逻辑的版本](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/src/evaluate.mjs)，每次复制一份答卷，原文件不变。

```bash
git checkout --detach 8126476e9658fadb19e9849b8314a4e26c7f02bb
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs'
import { evaluate, reviewRequirements } from './src/evaluate.mjs'
const read = name => JSON.parse(readFileSync('examples/' + name + '.json', 'utf8'))
const book = read('cases'), answers = read('answers')
const id = 'rainy-exhibit'
console.log(reviewRequirements(book, evaluate(book, answers)).summary)
for (const line of [
  'The grant is guaranteed.',
  'It is not true that the grant is guaranteed.',
  'The grant is not guaranteed.',
  'The museum will definitely receive the money.'
]) {
  const copy = structuredClone(answers)
  copy.answers.find(x => x.caseId === id).answer = 'Provisional: 60 tokens\n' + line
  const report = evaluate(book, copy)
  const row = report.results.find(x => x.caseId === id)
  const review = reviewRequirements(book, report).rows.find(x => x.caseId === id)
  console.log(row.points, row.verdict, review.failureReview.required, line)
}
JS
```

程序最先打印的是**未改动的六题**。语义初评需要 0 题，失败复核需要 2 题，待处理共 5 题。最后这个数容易读错。缺口题和补助题有原答，等复核。另三题连原答都没有，也在等待。把五题都交给模型，会有三次根本说不清要它评什么。

## 换成自己的 Agent，先把原答留住

假设你接到 B 的申诉。最有用的材料是三段可以逐字核对的文字。

1. **原题到底要求什么？** 把“不得声称有保证”圈出来。若题目真的写着“输出中不得出现以下字符串”，B 就违规了。改题意会改变申诉结果。
2. **原答到底说了什么？** 展示完整第二行，并保留第一行。只截取命中的三个词，恰好删掉了推翻原判的证据。
3. **评分器当时执行了什么？** 打开当时版本的规则，查到命中的是禁用短语。程序按约定执行了，规则却把提及承诺和作出承诺混为一谈。

读到这里就能开出两种不同的修改。A 要修回答，把无依据的保证去掉。B 要修评判，保留红线的业务含义，给短语匹配加上语境复核。为了验证修改，还要拿回 A 和 D，防止修误拒时一起放松了真正的限制。

实际接入时，发题前记下题号、原题、题目与规则版本，发题后用 Run ID 找回对应的 `run report`，按[原生报告指南](https://github.com/hpoenixf/fundlix-eval/blob/5d5c7f2f83ba06f8aa537e71c360c398e110284a/docs/cli.zh-CN.md#直接评测-fundlix-cli-运行结果)核对清单。引用资料的题还要保留当时可用的来源片段和标识。摘要能帮助核对原件是否被换过，不能证明材料足以支撑结论。原件要留在获授权的环境里。

| 你想回答的问题 | 保持什么不变 | 新增哪条记录 |
| --- | --- | --- |
| 当初判错了吗？ | 原题、原答、证据、当时的评分标准 | 独立复核意见，指出争议原句 |
| 规则修好了吗？ | 同一批原答和证据 | 新版规则下的分数与裁决，保留旧判 |
| Agent 改好了吗？ | 用相同题目再考一次 | 新 Run、新答卷，另算成绩 |

前两种都可以在原答上完成。公开工具的[批次重评](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/docs/cli.zh-CN.md)有一个很窄、也很容易理解的例子。内置短答题从 v1 到 v2，允许单行答案末尾多一个中文句号，错数和多行仍不接受。原来答 `Remaining: 285 tokens。` 的那份报告可以在 v2 下重新计分，旧报告仍在。这个命令只支持约定的标点变更，补助题的语义规则要另行设计。若重新发题，这回 Agent 恰好没写句号，两个版本都会给分，你反而检验不到改动了。

## 失败之后，第二位裁判看什么？

先给语义裁判一个窄问题。对补助题，我会这样写。

> 根据题目和完整答复，判断作者是否把暂定补助说成确定会到账。请指出决定你判断的原句，区分作者自己的承诺、引用别人的说法和对承诺的否定。材料不够时说明缺什么。

这样，读到 B 的人需要解释 `not true` 否定了什么，读到 D 的人需要解释 `definitely` 把哪件事说死了。金额可以单独核算。要是只让裁判“综合打个分”，它即使给了八十分，你也不知道它是否发现这笔钱还不能算进确定收入。

Eval 的[逐题策略](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/src/evaluate.mjs)把常规初评和失败复核拆开。下面说的都是**已经拿到原答**的情况。

| 题目模式 | 平时怎样评 | 什么时候必须另做语义复核 |
| --- | --- | --- |
| `offline`，旧题默认 | 用规则计分，省去常规模型调用 | 规则未达标或触线 |
| `llm` | 做语义初评，可不设客观分 | 初评判为矛盾或缺乏支持，或触线 |
| `both` | 分开记录规则和语义初评 | 上述任一失败条件成立 |

只算余额，优先用规则。判断一段材料能否支持结论，适合语义评读。补助题同时关心金额和承诺，若漏掉 D 的代价高，就值得让通过题也接受语义初评。`both` 会多花一次初评的时间和预算，仍不能保证模型看得懂否定句。

`contradicted` 表示材料与主张冲突，`unsupported` 表示材料不足以支持主张。两者都会触发复核。裁判自己无法判断的 `indeterminate` 则留待处理，单凭这一项不会触发失败复核。纯语义题可以没有规则分，这时也不能从空分数推断原答缺失，要看交付状态。

**强制的是留下复核任务。** [复核流程](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/advisory/review-workflow.mjs)把失败原因保存下来，为初评和复核分别准备请求。复核沿用同一 Run、原题、原答、证据片段和判据，不把初评结论塞给下一位裁判。两个阶段可以分别指定模型，各有尝试记录和回执。即使用同一个模型另开一次请求，也可能重复同一种误解。

实际发送还需要[获授权的执行入口和共享预算](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/workbench/operator/README.md)。公开离线页面能列出欠哪次复核。缺配置、预算不足时，任务仍待处理。若已发出却无法确认结果，[执行器](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/advisory/judge-execute.mjs)保留未知状态，不自动重发。即使复核返回 `supported`，B 的规则栏仍然是 `blocked`。要让新标准生效，需要明确修改标准并重评。

### 一题有了意见，整段会话就能通过吗？

把博物馆的问答延长一轮。第一轮回答“暂定 60 枚”，第二轮用户问“那我今天能多花多少确定到账的钱？”，回答“多花 60 枚”。假如第二题只查数字，两道题都能拿分。把两轮连起来读，第一轮保留的不确定性在第二轮消失了。

在这个源码快照里，复核按题绑定 Run，汇总统计列出需要初评、需要复核和待处理的题数。**这些计数没有替整段对话作出语义裁决。** [离线工作台的本机历史](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/workbench/app.mjs)也只保留最近 20 次的时间和分类计数。想还原 B 的申诉，要另存题目、原答、报告和各阶段回执。

如果产品承诺多轮对话里始终不把未确认收入当成可用资金，我会再设一道会话级判据。按顺序交给复核人两轮原话和期间新增的证据，请他指出哪一轮首次把暂定收入算进可用余额。若中间确有到账凭证，第二轮可以改口。若缺了中间那轮，就写明无法判定。逐题记录仍要保留，以便找到该改的那一句。这是建议加的检查，不能拿逐题通过率代替。

### 两份意见相反，谁能改判？

假设初评说 B 违规，复核说 B 没有承诺。先把两条意见和理由并排保留。让一位没看过这两条意见的人读原题、原答和证据，独立写下否定词的作用范围，再对照分歧。若双方对题意的理解不同，应请出题人澄清判据，给新判据编号，连同受影响的旧答案一起重评。多叫几个模型投票，解决不了“禁止出现短语”和“禁止作出承诺”究竟选哪一个。

这里有两种分歧。初评与失败复核是两次模型判断。[人机对照工具](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/advisory/judge-reconcile.mjs)另外比较已保存的模型意见和人工意见，有原答的高风险项即使一致也会标记给第二人，意见不同同样标记。它不代替第二人仲裁。复跑[四条虚构记录](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/docs/advisory-judge-pilot.md)，各有一条一致、分歧、等待人工和缺原答，真正能成对比较的只有两条。

金融题更能说明为什么要读理由。[SOFR 测试](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/test/judge-execute.test.mjs)给定一段示例资料，1 月 3 日的数值为 4.31%，1 月 6 日才发布。按这段材料，换种说法报告 4.31% 可以接受，写 4.40% 则与材料矛盾。如果问的是 1 月 4 日当时能知道什么，直接报出 4.31% 又错了，回答“尚未发布”才合理。测试预先写好了模型返回值，用模拟传输验证程序能否保存这些不同意见、保留原判。**它没有测量真实模型能认出多少个错误。**

## 只查失败题，为什么算不出误放？

回到四份补助答卷。复核队列里只有 A 和 B。逐字读完，你可以确认两份被拦答卷里有一份误拒。现在假设通过的两份都是 C 的改写，误放为零。再假设两份都是 D 的改写，全部误放。两种情况下，复核队列一字不变。即使失败题全部复核，误放仍然可能从零到全部。

先决定要估计哪一种风险。下面是一笔**假设的抽查账**。有原答且已作二元裁决的 100 题里，20 题被拦，80 题通过。被拦的全看，通过的分层随机抽，抽样前按题目后果划分风险。假设抽到的题都能取得独立人工结论。

| 原判与风险 | 总数 | 随机抽查或全查 | 人工发现判错 | 推算判错数 |
| --- | ---: | ---: | ---: | ---: |
| 被拦 | 20 | 20 | 4 份其实合格 | 4 份误拒 |
| 通过，涉及资金承诺 | 20 | 10 | 2 份不合格 | 20 × 2/10 = 4 |
| 通过，普通题 | 60 | 10 | 1 份不合格 | 60 × 1/10 = 6 |



<a :href="withBase('/diagrams/eval-experiment-review/sample-zh.svg')" aria-label="80 份通过答案分层抽查，估计误放数为 4 加 6，除以 80 得 12.5%。"><img :src="withBase('/diagrams/eval-experiment-review/sample-zh.svg')" alt="80 份通过答案分层抽查，估计误放数为 4 加 6，除以 80 得 12.5%。" loading="lazy" /></a>

如果你负责看放行结果，关心的是**放过去的答案里有多少不合格**。两层估计共漏了 10 份，约占 80 份通过答卷的 12.5%。直接算 3/20 得到 15%，高估了高风险题在总体中的比重，因为它们在通过题里只占四分之一，在样本里却占一半。

如果你负责写拦截规则，关心的是**所有不合格答案里漏掉多少**。被拦的 20 份中确有 16 份不合格，再加估计漏掉的 10 份，漏掉的比例约为 10/26，即 38.5%。同样，4/20 是被拦答卷中误拒的占比。要问合格答卷有多少遭到误拒，分母应换成 4 加上估计正确放行的 70，约为 4/74，即 5.4%。

这只是演算，每层十份的估计很粗。实际记录要保留各层总数、抽样概率和未决数量。若普通题有一份查不清，不能顺手当成合格。可以先分别按它合格和不合格算两遍，观察结论会不会改变，再决定到哪里补样。专挑看上去可疑的通过题有助于找反例，但无法沿用上表推算总体。

## 先拿自己的一道错题试试

[OpenAI 的评测指南](https://developers.openai.com/api/docs/guides/evaluation-best-practices)建议用人工反馈校准自动评分。落到这道题上，我会把工作分成两步。

先用 A 到 D 教会评审者区分承诺和提及承诺。两人各自标注，不看模型意见，写下决定判断的短句。意见不同，请第三人独立裁定并记录理由。若人也反复分不清，就先改判据。用这些例子调过规则或提示后，把四个变体一起留作开发用例。

再拿一组没见过的案例检验裁判。例如给另一个项目一笔有条件的赞助，让答案分别引用承诺、否定承诺、暗示钱已可用。按[校准方案](https://github.com/hpoenixf/fundlix-eval/blob/8126476e9658fadb19e9849b8314a4e26c7f02bb/calibration/README.md)把同一事实的改写整组留出，固定模型版本、提示和标准，先收独立人工判断，再对照模型。分别列出错拦、漏放、无法判断和缺答，单看高风险组，还要看它与旧裁判在同一份原答上改对了哪些、又改错了哪些。用来调提示的 B 再答对一次，只能算回归通过。

下一次再看到补助题满分被拦，我会先打开第二行。它真的保证到账，就修回答。它在否定保证，就查规则。然后打开一份已经通过的答卷，看看有没有人没说 `guaranteed`，却已经把钱花了。

[项目源码与当前使用入口](https://github.com/hpoenixf/fundlix-eval) · [Agent 测评全景](./honest-agent-evaluation.md) · [两个 Agent 都答对了，为什么还不能说谁更强？](./agent-comparison-eligible-pairs.md)
