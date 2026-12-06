---
title: "模型回答正确，也可能不该写入：AI 应用的版本化写回"
description: "用研究笔记的合成例子解释长模型调用与人工编辑竞争，设计基于输入快照、条件写回和复核状态的写入合同。"
readingBrief:
  takeaways:
    - "模型输出正确性和采用资格是不同的判断。"
    - "调用前固定输入与预期版本，提交事务中重新核对。"
    - "冲突时保留人工修改，不能把旧模型结果自动套到新版本。"
  appliesTo:
    - "让模型生成研究摘要、翻译、标签或其他可写入业务数据的应用开发者。"
  notFor:
    - "模型准确率评测或现有 Open ETF Agent 自动写入功能认证。"
---

# 模型回答正确，也可能不该写入：AI 应用的版本化写回

设想个人研究站里有一篇英文基金研究笔记，我让模型基于 v3 生成一份中文摘要。模型等待的几十秒内，我手动将笔记改成 v4，补充了新的风险说明。模型返回的内容对 v3 完全正确，但如果现在写进 v4，反而丢掉了最新信息。

这是教学模拟，不是已经发生的个人项目事故。它提醒我：输出结构、语义正确性和当前采用资格应该由不同检查回答。

## 一次调用要绑定什么

| 调用前固定的信息 | 提交时验证 |
| --- | --- |
| 源笔记身份及 revision | 源是否仍为本次输入 |
| 目标语言和字段 | 目标是否仍允许修改 |
| 目标摘要的预期 revision | 人工是否已提交新版本 |
| 操作者与许可范围 | 当前授权是否有效 |

模型只生成候选。服务端验证目标字段、类型和长度；人工复核数字、关键风险和表达。结构正确不保证内容忠实，也不意味着可覆盖目标。

## 不要持有数据库锁等待模型

调用模型可以持续很久。先在短读操作中取得一致快照，再释放连接，调用外部服务。结果返回后开启短写事务。下面是概念伪代码，不是现有系统接口：

```js
const snapshot = await readAuthorizedSnapshot(noteId)
const candidate = await generateSummary(snapshot.source)
validateShape(candidate)
const result = await transaction(async tx => {
  const latest = await tx.lockNote(noteId)
  await tx.assertCanEdit(latest)
  if (latest.sourceRevision !== snapshot.sourceRevision ||
      latest.summaryRevision !== snapshot.summaryRevision ||
      latest.summaryStatus === 'approved') {
    return { state: 'conflict' }
  }
  return tx.saveDraftAndEvent(candidate, snapshot.sourceRevision)
})
```

读写双方必须共享同一并发合同，例如父记录锁加版本检查，或者能保证所有相关条件原子成立的 CAS。不能只锁 AI 路径而让人工编辑绕开它。保存摘要、增加版本和活动记录应在同一事务中提交；外部通知按既有持久投递路径处理。

## 哪些结果仍可以采用

源和目标版本没有变化时，候选可以进入待复核；若源更新、目标被人工修改、已批准或用户撤权，旧结果不应覆盖。多语言批次如果采用全批原子策略，任一语言冲突时都不写入；若选择逐语言提交，就要向用户明确展示部分结果，不假装整批成功。

一个独立验证可以使用暂停的模拟模型：先固定 v3，等待期间人工提交 v4，再放行返回。预期是 conflict，旧摘要和人工修改均保留。随后用未变更源验证正常写入，并模拟两次并发生成、权限撤销和过期草稿。

## 为什么这不只是翻译问题

长研究、人机协作、报告补充都可能让结果与当前业务状态分离。将生成视为候选、采用视为条件提交，是跨应用的设计原则。现有 [研究产物与版本](/articles/agent-artifact-version-access-sharing)讲如何管理已保存结果；本文关注候选何时有资格变成新结果。若未来在 Open ETF Agent 引入更多应用侧自动写入，应该沿现有报告身份和授权合同扩展，不增加平行存储。相关规划见[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)；本文没有宣称自动写入功能已经发布。
