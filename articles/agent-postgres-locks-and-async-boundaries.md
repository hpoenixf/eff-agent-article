---
title: "一个数据库锁，为什么能卡住整个 Agent？"
description: "从两个一起转圈的浏览器标签页出发，拆清 Node.js 主线程、PostgreSQL 连接和任务写入顺序，并解释为什么 CI 通过后，生产打开旧对话仍可能报 500。"
readingBrief:
  takeaways:
    - "判断异步改造有没有用，要在锁还没释放时，看另一条请求能不能先返回。"
    - "异步不增加数据库连接名额；健康检查通过，也不代表旧会话能读。"
    - "不同任务应该互不拖累；同一个任务的续租、取消和发布仍需要守住写入顺序。"
    - "数据库写入确认丢失时，先只读核对原结果，不把超时当成重新执行的理由。"
  appliesTo:
    - "想从前端现象排查 Node.js 后端卡顿、发版故障或后台任务竞态的开发者。"
  notFor:
    - "不把单次隔离测试当成生产延迟承诺，也不把局部异步化当成全链路迁移。"
date: 2026-12-10
---

<script setup>
import { withBase } from "vitepress";
</script>

# 一个数据库锁，为什么能卡住整个 Agent？

想象你开着两个浏览器标签页。左边是一份还在生成的研究报告，你点了「停止」；右边只是想打开昨天的对话。左边慢一点还能理解，右边为什么也一直转圈？

作为前端，你可能先查 loading 状态有没有串、浏览器是不是取消了请求。这些都值得看，但这里有一个更有区分度的问题：**发起停止请求后，另一条毫不相干的请求能不能先返回？** 我们在 Open ETF Agent 做 PostgreSQL 改造的这一周，顺着这个问题查出了三件常被混在一起的事：锁挡住了谁、连接够不够用、谁还有权写入同一个任务。

## 一、数据库只挡了一条写入，为什么两个标签页都转圈？

`await fetch()` 不会让浏览器停止响应点击；一个长时间占住主线程的同步循环却会。Node.js 也一样：不是看代码有没有另起线程，而是看**主线程在等待期间还能不能接别的活**。[Node.js 的事件循环说明](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)

旧代码原本用本地 SQLite，保存函数返回时写入已经结束。后来接 PostgreSQL，为了少改上层，同步接口没变：数据库查询在线程里执行，Node.js 主线程却在 `Atomics.wait` 上原地等结果。遇到两笔事务争抢同一行，后面的写入等前一笔结束，是数据库正常保护数据；把这份等待扩散到无关 HTTP 请求的，是服务端自己的同步等待。[旧实现](https://github.com/hpoenixf/open-etf-agent/blob/848c5640d444ceebe4a9282ae5cc883a50969915/src/postgres-rows.mjs#L45-L68) · [PostgreSQL 行锁说明](https://www.postgresql.org/docs/17/explicit-locking.html#LOCKING-ROWS)

<figure>
  <a :href="withBase('/visuals/agent-postgres-locks-and-async-boundaries/lock-order.svg')"><img :src="withBase('/visuals/agent-postgres-locks-and-async-boundaries/lock-order.svg')" alt="改造前，取消等待数据库锁时，旧对话请求也在等；改造后，取消仍在等待，但旧对话先返回，随后才解锁。" loading="lazy" /></a>
  <figcaption>图 1｜时序示意，不按实际耗时绘制。点击放大。</figcaption>
</figure>

改法不是把同步函数外面包一层 `async`。如果函数内部还是原地阻塞，外层改名也没用。要让请求一路等真正的异步数据库操作，同时保留「提交成功才确认写入」的原有语义。

我们在真实 PostgreSQL 里扣住锁，等服务端的写入确实被挡住，再从**同一个 Web 进程**读取另一条会话。锁还没放，那条历史已经返回：一次验收记录为 **85 毫秒**。数据库和锁是真的，模型是模拟的。真正重要的不是 85 这个数字，而是**先读回、后解锁**；如果先解锁再发第二个请求，即使两条都成功，也看不出整个进程曾不曾被卡住。[v1.1.2 并发验收](https://github.com/hpoenixf/open-etf-agent/pull/127)

## 二、主线程已经不卡了，为什么生产还是报 500？

上线时，健康检查已经通过，但打开旧对话返回了 500。这里换了一个问题：数据库不只会锁数据，也限制能同时接入多少条连接。异步让 Node.js 不必原地等，**不会增加数据库的连接名额**。

隔离复查发现，历史读取路径已经有一条可用连接，预先核对归属和容量时却又尝试新开一条。在连接已满时，这一步会被拒绝，请求还没走到正文读取就失败。旧回答不是被删掉了；请求是被挡在读取之前。

<figure>
  <a :href="withBase('/visuals/agent-postgres-locks-and-async-boundaries/connection-budget.svg')"><img :src="withBase('/visuals/agent-postgres-locks-and-async-boundaries/connection-budget.svg')" alt="连接已满时，已有连接上的请求若再开连接，只读检查会失败；改用当前连接做只读检查，写入和派发保护保持不变。" loading="lazy" /></a>
  <figcaption>图 2｜是多借了一条连接，不是多锁了一行。点击放大。</figcaption>
</figure>

修复只让适用的**只读检查**复用已拿到的连接，不提高配额，也不删掉最终写入、派发时的检查。这不是「所有查询都挤进同一条连接」的建议：这里恰好已经有一条符合读取要求的连接，所以不必为同一请求再开一条。修完后，同一批抽查的旧正文与升级前一致。[连接复用修复](https://github.com/hpoenixf/open-etf-agent/pull/128)

对前端同学来说，我会把发布烟测写成两个动作：先看服务能不能响应，再打开**同一条升级前就存在的历史记录**。这条检查和新开一个对话不重复。后者能证明新入口能跑，前者才会真正经过旧数据的读回路径。

## 三、不同任务可以各走各的，同一个任务不能谁先回来谁说了算

想象你点了「保存」又点了「取消」。旧保存请求晚回来，前端不能看到成功回包就把界面改回「已保存」。Agent 的后台任务也有类似的竞态，只不过刷新页面后，数据库里的结果仍然有效，不能靠前端丢掉一次过期回包来补救。

日报进程领到任务会定期续租，也就是告诉系统「这份工作我还在做」。模型返回时会保存进度，最后才能发布。**只把续租改成异步不够**：如果续租正在等锁，此时模型恰好返回，后面的旧同步保存也能把进程卡住。改造因此沿同一次任务覆盖续租、进度保存、取消和发布；不会把模型运行、网络读取也锁进长事务。最终写入时还要确认当前执行者有权推进状态，避免迟到结果覆盖已经提交的取消。

<figure>
  <a :href="withBase('/visuals/agent-postgres-locks-and-async-boundaries/task-order.svg')"><img :src="withBase('/visuals/agent-postgres-locks-and-async-boundaries/task-order.svg')" alt="模型返回时任务续租可能还在等锁；状态写入仍要检查执行权。成功提交的取消不会被迟到结果覆盖；其他会话的读取不排这条任务的队。" loading="lazy" /></a>
  <figcaption>图 3｜要有序的是同一任务的状态写入，不是所有请求。点击放大。</figcaption>
</figure>

后续的调度专项不是再跑一遍网页测速。它把「模型在锁还没放时返回」和「等待期间取消」变成测试条件，直接从另一会话作用域读取绑定，并在读完后再次确认写入仍被锁挡住。释放锁后，再验正确的终态：该完成的发布，该取消的不发布；再次装载同一任务仍是同一个运行标识，不会重复派发。这个用例不证明真实邮件投递去重。该调度改动已在预发接入，但不等于正式环境所有取消入口都已覆盖。[调度专项验证](https://github.com/hpoenixf/open-etf-agent/actions/runs/48327046760)

还有一种隔离发生在发版时：**重启 Web，不应一起重启独立日报进程**。这是 [v1.1.1 的进程拆分](https://github.com/hpoenixf/open-etf-agent/pull/124) 解决的问题，和同一进程内能否继续处理请求是两道不同的检查。最近的主干维护又保留了面向取消、历史读回和新请求的 PostgreSQL 并发门禁，不再让它们只跟着一次迁移分支运行。[门禁改动](https://github.com/hpoenixf/open-etf-agent/pull/132)

### 写进去了，但没收到回执，要不要重试？

想象报告的最后一次保存已经提交，数据库刚写好终态，连接却在返回确认之前断了。执行进程收到错误，浏览器还没看到「已完成」。**报错只能说明执行进程没收到确认，不代表数据库没写进去。** 如果把这两件事当成一件事，就可能重跑研究，甚至为同一次任务调用两次模型。

| 发生到哪一步 | 先做什么 | 不做什么 |
| --- | --- | --- |
| 已收到终态写入确认 | 按原结果结束 | 不再发一次释放操作 |
| 写入确认丢失 | 开一个新的只读事务，核对原任务的终态检查点与已发布正文 | 不再提交一次写入 |
| 仍然无法确认 | 保留未知，不提前清掉原租约 | 不把未知写成成功，不自动重跑 |

这就是 [v1.1.9 的终态回读](https://github.com/hpoenixf/open-etf-agent/blob/v1.1.9/docs/handoffs/v1.1.9-run-finalization.md)。当时它先覆盖已启用异步检查点的 Runner；[v1.1.13](https://github.com/hpoenixf/open-etf-agent/releases/tag/v1.1.13) 把默认 Owner 运行的发布、补问、取消和回读接上原生异步 PostgreSQL，但旧桥还在。到 [v1.1.17](https://github.com/hpoenixf/open-etf-agent/releases/tag/v1.1.17) 才移除核心的阻塞桥。**「关键路径已绕开」和「旧实现可以删除」不是同一个验收结论。** 退出前除了验证锁不拖累别的会话，还要重启进程，读回原回答、回执和用量记录，确认没有为读历史再发模型请求。这是公开源码的迁移结果，不等于托管环境当时已切换。

## 下次两个标签页一起转圈，怎么排查？

先找一个**可控制的慢点**，譬如在隔离测试库让某个写入等锁。当慢点仍在时发出第二条无关请求：如果它也等到放锁才返回，先查共享进程是不是被堵住。如果主线程能处理其他请求，但单条接口仍报错，再看连接是否借得到、是否重复借了。最后，选一条会跨重启或会取消的任务，把完成和取消故意交错，检查数据库实际留下哪个结果。

前两步检查的是**不相关的请求有没有被连坐**，最后一步检查的是**同一任务有没有丢掉顺序**。两边都成立，才说明改造把等待留在了该等的地方。

延伸阅读：[Agent 为什么还在等：从用户交付目标到关键路径](./agent-delivery-critical-path.md)。如果这篇排查对你有用，欢迎给 [Open ETF Agent](https://github.com/hpoenixf/open-etf-agent) 点个 Star。

项目的应用接入方向另见[公开路线图](https://github.com/hpoenixf/open-etf-agent/blob/v1.1.5/docs/plan/application-integration-roadmap.md)，其中的规划不是本文的上线结论。
