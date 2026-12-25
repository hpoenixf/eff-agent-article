---
description: "一份报告背后的请求数、Token 与积分为什么对不上？沿真实发送、SDK 重试和缺失用量，解释只观察不拦截的 Shadow Credits 怎样保留已知与未知，并区分交付物关联、成本分摊和供应商账单。"
readingBrief:
  takeaways:
    - "请求预算管还能发起多少请求；实际发送、Token 和积分要分别记录。"
    - "积分只计已确认发送和已报告用量；重试无法拆分或用量缺失时，保留未知而非记零。"
    - "Shadow 只观察用量，不拦截研究；关联到报告的请求费用也不等于报告总成本。"
  appliesTo:
    - "为 Agent 增加用户用量视图，处理重试和缺失用量。"
  notFor:
    - "实现付款、硬额度扣减，或与供应商发票对账的完整计费系统。"
---
# Agent 究竟花了多少资源：为什么请求数、Token 和 Credits 不是一回事

用户看到研究 Agent 生成了一份报告，后台却可能经历多轮模型调用、工具执行、某次请求重试，以及一次没有返回完整用量的中断。页面显示“请求成功”之后，系统能回答这份报告到底消耗了多少资源吗？

在实际系统里，至少存在三本容易被误认为同一本的账：**Run 预算**约束还能做多少工作，**模型物理尝试**记录真实发起的请求及可观察 Token，**个人 Credits**按约定规则分配与展示已知用量。这三者有关联，却不能拿其中一项填补另一项的缺口。

旧私有研究 Agent 在 2026 年 10 月曾加入 P0 **Shadow（影子）Credits** 用量视图，用于理解非干扰记账；这不是当前公开 Fundlix 的账户收费功能。它观察而不拦截现有研究，目标先是把身份、未知和可复核口径做对，而不是推出支付、计费或新额度门。

## 一、三种数字回答不同的问题

| 概念 | 真实含义 | 容易发生的误读 |
| --- | --- | --- |
| Run request budget | 对特定 Run 允许多少次准入及阶段消耗 | 把请求准入次数当成 Token |
| Physical model attempt | 一次实际发往模型的物理 dispatch，以及对应的可观察 SDK 用量 | 把逻辑请求或 Langfuse span 当成唯一真实发送 |
| Personal Credits | 当前用户月份下，按冻结费率规则计算的已知内部用量 | 把内部积分当作供应商发票或真实货币 |

一条逻辑模型请求可能因 SDK 重试产生多个物理尝试。一次已保存的 SDK 聚合用量也未必能唯一拆分到这些尝试。若只根据最终返回值填账，既可能漏掉失败调用，也可能把重试合并成一笔不可靠的“精确费用”。

因此，原 Run 预算仍由自己的 Resource/Recovery owner 决定，个人 Credits 只被动观察其已确认的请求/尝试身份。个人页面上出现余额数字，并不授予额外研究权；Shadow 也不会因为用量超出计划额度就拒绝本次请求。

## 二、先知道是谁、哪次尝试，再谈价格

一次记账要能沿可信账户、原 Run、原 request debit 和物理 dispatch receipt 找回。这里最重要的区别是：**请求预留与一次实际发送，不是同一个身份。**

```mermaid
graph TD
AuthenticatedAccount["已认证账户"] --> OriginalRun["原运行"]
OriginalRun --> RequestAdmission["请求准入"]
RequestAdmission --> PhysicalDispatch["实际派发"]
PhysicalDispatch --> AttemptReceipt["尝试回执"]
AttemptReceipt --> UsageObservation["用量观察"]
UsageObservation --> FrozenTariff["固定计价规则"]
FrozenTariff --> KnownCredits["已知额度"]
UsageObservation --> UnknownCoverage["覆盖范围未知"]
KnownCredits --> PersonalUsageView["个人用量视图"]
UnknownCoverage --> PersonalUsageView
```

模型 Gateway 的实际物理发送回调才可以产生对应 receipt。恢复读取旧调用、查询历史或展开观测结果，不会因为“重新看到一次数据”就造一个新的物理发送。一个原请求出现多个可证实的重试，则需要多条各自具有身份的尝试记录；无法证明物理重试身份的路径，宁可保持未覆盖也不分配虚构的序号。

账户身份同样不能从浏览器传入的 `userId` 直接信任。实际 self-view 读取已验证 session 对应的 owner scope，拒绝外部 owner filter；断开登录、账号禁用、session 变更或其他用户请求都不能继续展示前一个人的用量。

## 三、已知用量和 unknown 都是结果

Shadow 账本采用有版本的内部 tariff：收到 SDK 正式报告的输入与输出 Token 后，按当时冻结规则计算 Credits。不同调用的实际供应商价格、缓存折扣、未报告的隐藏用量，都不能靠产品 UI 猜出来。

下面是**合成记账示例**，不是实际账单，也不代表供应商费率：

```json
{
  "period": "2026-10",
  "accountScope": "current-authenticated-user",
  "mode": "shadow",
  "knownCredits": "4.000",
  "observedAttempts": 1,
  "coverage": "partial",
  "unknownReasons": ["unreported-retry"],
  "wouldDeny": false
}
```

`knownCredits` 只能表示已知和已归因部分；`coverage=partial` 告诉读者还有未覆盖路径。金额采用十进制字符串，避免浏览器浮点四舍五入扭曲用量。如果诊断存储不可用，界面应写 unavailable，而不是展示 0 费用。

最容易误算的分支有三种：网络已经尝试发送但没有完整 usage；一段 SDK 聚合 usage 跨越多个物理重试，无法安全拆账；进程崩溃发生在发送之后、被动观察落库之前。它们都不能自动记为免费，也不能因未知费用就阻止原研究交付。

## 四、Shadow 和强制额度是刻意不同的阶段

在这个阶段，管理员通过受控本地操作为已有、已验证用户配置月份 allowance revision；重复相同操作意图返回原版本，参数冲突拒绝。用户可在原设置区查看自己的月份、已知 Credits、Token 和未覆盖情况。它没有公开充值、订阅、后台管理或者支付入口。

已知用量超过当前配置允许值时，系统可以计算一个 **wouldDeny** 模拟信号，但它不会改变 Run 资源管理的预算、Provider 容量准入、原模型调用、定时 Task 的预算或正文发布的实际决定。观察数据库失败也不会变成新的研究拦截门。这种非干扰性是 Shadow 的核心用途：先观察真实接缝，而不先押注一套并未证实完整的强制限额规则。

若将来增加真正拒绝发送的 Credits 准入，就必须独立设计原子预留、未知尝试隔离、恢复对账及所有适用路由，且证明失败不会扩大影响范围。不能把现在的 `wouldDeny` 切换成“硬拒绝”便宣称完成了金融级计费。

## 五、交付物已经能关联原请求，完整归因仍是下一步

用户真正可能想知道“这一份周报花了多少”，而不只是“这个月账户用了多少”。截至 2026 年 10 月 31 日，交付成本读取已能在原发布模块确认当前已结算版本后，关联其原 Main 请求及已观察物理尝试；文件则沿原产物身份和导出回执读取。它不依赖页面临时名称，也不按时间相近猜测归属。

这推进了请求与交付物之间的关联，却没有完成独占成本分摊。同一请求可能服务多个输出，视图明确不可相加，共享费用仍未分配；完整报告成本与供应商发票继续未知。它也不证明 Child 的发现被最终报告实际采用。这段为 2026 年 10 月旧私有系统观察，不是当前公开接口。

已有受控读取还验证了成本观察失败时，已保存交付仍可独立读取。此处进展属于交付成本模块，不扩大个人 Shadow Credits 的验证范围，也不产生支付或硬额度能力。关联、分摊和对账的区别，见[Agent 生成一份报告，到底应该怎么算成本](#agent-生成一份报告-到底应该怎么算成本)。

<span id="agent-生成一份报告-到底应该怎么算成本"></span>
<span id="一、先分清我们在算哪本账"></span>
<span id="二、一次研究-两份产物-为什么不能各收一遍钱"></span>
<span id="三、我们先实现的是关联-不是替用户决定分摊"></span>
<span id="四、未知不是零-供应商报告零也不是总成本为零"></span>
<span id="五、成本系统坏了-不应把已经交付的报告一起弄坏"></span>
<span id="六、什么时候才能真正比较-这份报告更便宜"></span>
<span id="七、留下了调用证据-为什么还是不能直接算出报告总成本"></span>
<span id="结语-先把身份和口径做对-再争取一个总数"></span>
<span id="七、e04-留下了调用证据-为什么还是不能直接算出报告总成本"></span>
<span id="七e04-留下了调用证据为什么还是不能直接算出报告总成本"></span>

## 报告与图表共用一次请求，不会各自产生一笔新费用

用合成例子看清四本账：Run 预算决定还可做多少，物理尝试说明实际发了什么，账户内部 Credits 是管理口径，报告归因回答哪些成本属于该交付。设尝试 A 的已知估算为 0.01 美元、B 为 0.04，另一次 C 费用未知。A/B 同时服务一份报告和一张图；两个关联视图各显示 0.05 并不产生 0.10 美元实际支出。无事先分摊规则时应显示共享部分未分配，完整报告独占费用未知。历史私有 `viewsAreAdditive=false` 与 `sharedCostAllocation=unallocated` 是解释这个原则的设计，不能声称是现行公开接口。

正式 v2.2.2 的公开 [task-cost](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/evaluation/task-cost.mts) 是离线核对一条 Run 物理尝试的模块：相同 ordinal 同内容只计一次，冲突拒绝；供应商实付回执优先于价目估算；没有足够用量、缓存数据或未知/超时结算，费用保持 unknown。已知币种分别汇总 `billedMicros` 和 `estimatedMicros`，缓存命中仅是输入的子集。价目计算每次请求只在末尾精确取整；不同币种不能直接加。固定[测试](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/task-cost.test.mjs)区分真实账单与估算，成对比较要求同候选、同题目/规则摘要、同分母，不能只用较便宜的成功样本证明降本。

过去受控的报告观察失败仍可独立读原交付，是可取设计；但不能使用成本辅助视图泄露无权访问的报告。最终发票、内部积分与完整报告因果归因，仍是彼此独立的能力。[固定历史原文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/agent-report-cost-attribution.md)保留共享归因图、旧字段与限界。

<span id="当前实现与验证限制"></span>

## 历史 Shadow 实现与验证限制

在当时的私有系统中，截至 **2026 年 10 月 24 日**，个人月份 allowance、Shadow 物理尝试观察、自用 API 和原设置页已经进入主干。两用户的认证浏览器路径已有独立验收记录；选定的请求/网关及账号接缝也有针对性工程验证。原 Task/Scheduler 的实际 PostgreSQL 非干扰性和整项 formal close 仍未完成，不把前述通过升级为完整计费资格。

这个阶段没有付款、自动扣款、真实供应商发票，也没有完整覆盖所有模型及嵌入/语义 Memory 等路线。本文不宣称节省 Token、降低成本或提供可对账的生产账单。

我们选择先让 unknown 有自己的位置，是因为**可恢复的用量事实比一个看似完整的零账单更有价值**。只有区分“允许做多少”“真正发出过什么”和“能够可靠计入多少”，长期运行的 Agent 才有机会在不牺牲原交付的前提下逐步建立可信的资源视图。

## 延伸阅读

[Run 预算与约束治理](https://hpoenixf.com/fundlix-article/articles/agent-runtime-constraint-governance-v2)解释研究额度与收尾保护；[Langfuse 观测](https://hpoenixf.com/fundlix-article/articles/025-agent-langfuse-from-trace-to-trustworthy-observability)说明物理尝试与真实追踪的区别。本文借历史 Shadow 账本和现行公开 task-cost 区分记账层次，不与这两篇重复解释运行阶段。

更多案例见 [Fundlix Engineering Notes](https://github.com/hpoenixf/fundlix-article)。欢迎为技术文集点一个 Star。
