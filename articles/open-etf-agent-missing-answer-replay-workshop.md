---
title: Agent 回答不见了，先别点重跑
description: 从一份已经生成的报告入手，区分运行中断、已交付内容和产物缺失，再拿同一份记录做一次离线坏件演练，找出到底坏在哪一环。
readingBrief:
  takeaways:
    - "重开页面、恢复同一个任务和重新提交是三种不同操作。"
    - "已提交的段落可以读回；一次请求结果未知时，不能当作没发过。"
    - "离线回放适合排查正文或证据丢失，不给模型回答质量打分。"
  appliesTo:
    - "已经做完第一个 Agent 练习，想知道结果为什么在刷新后不见了的读者。"
  notFor:
    - "模型选型、事实准确率排名或线上恢复演练。"
---

# Agent 回答不见了，先别点重跑

你让 Agent 比较两个文档，说清楚新旧版本增加了什么。它先写出一段，还给了两个出处。等你回来，页面只剩一个错误。最顺手的反应是再问一遍。这样也许会看到答案，**却无法解释上一份是没写出来、写了没保存，还是保存了但页面没读到**。

这一课把三项能力串起来：分段交付决定什么已经交给用户，运行记录决定原任务还能不能继续，离线回放则检查已经保存的东西有没有坏。用同一份样本，而不是开个新任务碰运气。

## 先弄清你想做的是哪一件事

| 眼前看到什么 | 先做什么 | 为什么不是重问 |
| --- | --- | --- |
| 页面刷新后没有文字 | 按原任务打开已保存正文 | 交付可能已经成功，只是当前界面没读到 |
| 第一段还在，后续工作中断 | 走原任务的恢复入口，保留已提交段落和原预算 | 新任务不继承原来的交付和处理进度 |
| 已发出的模型请求没有完整回执 | 保留「结果未知」，先核对那一次处理记录 | 供应商可能已执行，超时不证明请求没到 |
| 运行记录是完成，报告文件却缺了 | 拿原报告和证据做读回检查 | 再生成一篇只会换掉现场，不能修复旧产物 |

分段也不是把流式输出切成几块。边生成边显示的字，可能还没成为可恢复的结果；可靠的分段先保存正文，再绑定这段实际用到的证据与已生成的图，之后才让页面显示。本练习使用已发布 Open 代码：[可恢复交付](https://github.com/hpoenixf/open-etf-agent/blob/v1.0.25/docs/research-recovery.md)需要按项目启用；[模型回退说明](https://github.com/hpoenixf/open-etf-agent/blob/v1.0.25/docs/provider-failover-design.md)区分明确拒绝和未知，不能当成通用的重试开关。

## 做一个小实验：只弄坏一份报告副本

从 [v1.0.25](https://github.com/hpoenixf/open-etf-agent/releases/tag/v1.0.25) 仓库根目录执行，先安装锁定依赖并使用 Node 26。命令生成一组公开合成样本。先回放原件，再复制产物并隐藏 T1 的报告文件；不会碰真实会话。

```bash
mkdir -p runs
d=$(mktemp -d "$(pwd)/runs/intro-replay.XXXXXXXX")
npm run -s demo -- --case document-compare --output "$d/artifacts" > "$d/run.json"
npm run -s eval -- replay "$d/run.json" > "$d/baseline.json"

cp -a "$d/artifacts" "$d/broken"
first=$(node -e 'const p=require("node:path");const f=require(process.argv[1]);process.stdout.write(p.basename(f.cases[0].directory));' "$d/run.json")
mv "$d/broken/$first/report.md" "$d/broken/$first/report.hidden"
npm run -s eval -- replay "$d/run.json" --artifact-root "$d/broken" > "$d/candidate.json"
npm run -s eval -- compare-replay "$d/baseline.json" "$d/candidate.json"
```

比较命令应以状态码 1 退出，这是练习期望的退化信号。找到 T1：原结果可读，副本正文缺失，另外三题未受破坏。回放和比较没有再调用模型。这个实验故意让“原来跑完了”和“现在能读到”给出不同答案。若日常排查时只问「任务成功了吗」，就会漏掉真正影响读者的那一项。[离线回放命令与字段](https://github.com/hpoenixf/open-etf-agent/blob/v1.0.25/docs/evaluation-cli.md)

## 知道什么时候该看日志，什么时候该看原件

[OpenTelemetry 的 trace](https://opentelemetry.io/docs/concepts/signals/traces/)能帮你串起请求经过的环节，适合查哪里等得最久、哪个服务先报错。它和产物回放并不互相替代：有执行轨迹，不代表用户现在能从保存位置读出报告；报告能读，也不代表结论正确。回放只给前一个问题可重复的证据。要检验财务准确性或比较模型，应另设题目和判定标准，不把本课的四个合成任务当成绩榜。

实际遇到事故时，可以记一句话：**保存原件，先读回；需要继续时恢复原任务；要证明改动，拿同一组样本做比较。** 重问可以是用户最后的选择，但别把它当第一步排查。
