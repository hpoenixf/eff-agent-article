---
title: "让 Agent 持续研究半小时：从普通研究到可靠交付的设计（已合并）"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/articles/agent-long-horizon-research-panorama") + (window.location.hash || "#让-agent-持续研究半小时-从普通研究到可靠交付的设计"))
})
</script>

# 让 Agent 持续研究半小时：从普通研究到可靠交付的设计（已合并）

本文已并入现行主文；旧书签仍可到达对应章节。禁用自动跳转时，也可从下面直接阅读。

[继续读主文](agent-long-horizon-research-panorama.md)

<span id="让-agent-持续研究半小时-从普通研究到可靠交付的设计"></span>

[让 Agent 持续研究半小时：从普通研究到可靠交付的设计](agent-long-horizon-research-panorama.md#让-agent-持续研究半小时-从普通研究到可靠交付的设计)

<span id="一、超长研究与普通研究-区别在哪里"></span>

[一、超长研究与普通研究，区别在哪里？](agent-long-horizon-research-panorama.md#一、超长研究与普通研究-区别在哪里)

<span id="二、先确定交付物-再搭建整体架构"></span>

[二、先确定交付物，再搭建整体架构](agent-long-horizon-research-panorama.md#二、先确定交付物-再搭建整体架构)

<span id="实施时-先找到三个已有接缝"></span>

[实施时，先找到三个已有接缝](agent-long-horizon-research-panorama.md#实施时-先找到三个已有接缝)

<span id="三、研究循环怎样持续推进-又怎样发现该收尾"></span>

[三、研究循环怎样持续推进，又怎样发现该收尾？](agent-long-horizon-research-panorama.md#三、研究循环怎样持续推进-又怎样发现该收尾)

<span id="把下一步写成可修订的研究问题"></span>

[把下一步写成可修订的研究问题](agent-long-horizon-research-panorama.md#把下一步写成可修订的研究问题)

<span id="新要求到来时-怎样交接正在执行的请求"></span>

[新要求到来时，怎样交接正在执行的请求？](agent-long-horizon-research-panorama.md#新要求到来时-怎样交接正在执行的请求)

<span id="子代理用于独立问题-主模型保留综合职责"></span>

[子代理用于独立问题，主模型保留综合职责](agent-long-horizon-research-panorama.md#子代理用于独立问题-主模型保留综合职责)

<span id="四、用明确预算和收尾预留保护交付机会"></span>

[四、用明确预算和收尾预留保护交付机会](agent-long-horizon-research-panorama.md#四、用明确预算和收尾预留保护交付机会)

<span id="实施顺序-先接资源账-再验证收尾"></span>

[实施顺序：先接资源账，再验证收尾](agent-long-horizon-research-panorama.md#实施顺序-先接资源账-再验证收尾)

<span id="五、管理材料与过程-让长研究保持任务方向"></span>

[五、管理材料与过程，让长研究保持任务方向](agent-long-horizon-research-panorama.md#五、管理材料与过程-让长研究保持任务方向)

<span id="材料外置-保留可以工作的桌面"></span>

[材料外置，保留可以工作的桌面](agent-long-horizon-research-panorama.md#材料外置-保留可以工作的桌面)

<span id="工作摘要压缩过程-原记录保留事实"></span>

[工作摘要压缩过程，原记录保留事实](agent-long-horizon-research-panorama.md#工作摘要压缩过程-原记录保留事实)

<span id="六、中断后保住已有工作-避免从头再来"></span>

[六、中断后保住已有工作，避免从头再来](agent-long-horizon-research-panorama.md#六、中断后保住已有工作-避免从头再来)

<span id="把保存位置和中断出口分别接清楚"></span>

[把保存位置和中断出口分别接清楚](agent-long-horizon-research-panorama.md#把保存位置和中断出口分别接清楚)

<span id="同时控制历史处理成本"></span>

[同时控制历史处理成本](agent-long-horizon-research-panorama.md#同时控制历史处理成本)

<span id="七、把进度、报告和异常收尾设计成一条交付路径"></span>

[七、把进度、报告和异常收尾设计成一条交付路径](agent-long-horizon-research-panorama.md#七、把进度、报告和异常收尾设计成一条交付路径)

<span id="实施时-给模型看当前正文-再按身份更新"></span>

[实施时，给模型看当前正文，再按身份更新](agent-long-horizon-research-panorama.md#实施时-给模型看当前正文-再按身份更新)

<span id="把可选观测从正文提交的等待链中移开"></span>

[把可选观测从正文提交的等待链中移开](agent-long-horizon-research-panorama.md#把可选观测从正文提交的等待链中移开)

<span id="出问题时-系统具体保护什么"></span>

[出问题时，系统具体保护什么？](agent-long-horizon-research-panorama.md#出问题时-系统具体保护什么)

<span id="八、落地顺序-先跑通回答-再扩大持续研究能力"></span>

[八、落地顺序：先跑通回答，再扩大持续研究能力](agent-long-horizon-research-panorama.md#八、落地顺序-先跑通回答-再扩大持续研究能力)

<span id="用版本修订检查研究判断-别只检查数字"></span>

[用版本修订检查研究判断，别只检查数字](agent-long-horizon-research-panorama.md#用版本修订检查研究判断-别只检查数字)

<span id="让-agent-持续研究半小时-从执行预算到完整报告的工程实践"></span>

[让 agent 持续研究半小时 从执行预算到完整报告的工程实践](agent-long-horizon-research-panorama.md#让-agent-持续研究半小时-从执行预算到完整报告的工程实践)

<span id="一、先给研究空间-也给它留下结束的机会"></span>

[一、先给研究空间 也给它留下结束的机会](agent-long-horizon-research-panorama.md#一、先给研究空间-也给它留下结束的机会)

<span id="探索额度不能吃掉成稿机会"></span>

[探索额度不能吃掉成稿机会](agent-long-horizon-research-panorama.md#探索额度不能吃掉成稿机会)

<span id="批准升档之后-正在运行的循环也得用上它"></span>

[批准升档之后 正在运行的循环也得用上它](agent-long-horizon-research-panorama.md#批准升档之后-正在运行的循环也得用上它)

<span id="三、把结果搬出上下文以后-仍要留够工作的桌面"></span>

[三、把结果搬出上下文以后 仍要留够工作的桌面](agent-long-horizon-research-panorama.md#三、把结果搬出上下文以后-仍要留够工作的桌面)

<span id="一次压得太小的尝试"></span>

[一次压得太小的尝试](agent-long-horizon-research-panorama.md#一次压得太小的尝试)

<span id="四、摘要要真正接到后续工作中"></span>

[四、摘要要真正接到后续工作中](agent-long-horizon-research-panorama.md#四、摘要要真正接到后续工作中)

<span id="给摘要机会-再检查真实收益"></span>

[给摘要机会 再检查真实收益](agent-long-horizon-research-panorama.md#给摘要机会-再检查真实收益)

<span id="怎样确认它真的起作用"></span>

[怎样确认它真的起作用](agent-long-horizon-research-panorama.md#怎样确认它真的起作用)

<span id="五、让长任务继续围绕同一个问题工作"></span>

[五、让长任务继续围绕同一个问题工作](agent-long-horizon-research-panorama.md#五、让长任务继续围绕同一个问题工作)

<span id="二、研究越长-服务自身的计算也会累积"></span>

[二、研究越长 服务自身的计算也会累积](agent-long-horizon-research-panorama.md#二、研究越长-服务自身的计算也会累积)

<span id="六、研究能持续了-报告还需要收敛"></span>

[六、研究能持续了 报告还需要收敛](agent-long-horizon-research-panorama.md#六、研究能持续了-报告还需要收敛)

<span id="更正要回到原章节"></span>

[更正要回到原章节](agent-long-horizon-research-panorama.md#更正要回到原章节)

<span id="临近边界时-结束也属于研究工作"></span>

[临近边界时 结束也属于研究工作](agent-long-horizon-research-panorama.md#临近边界时-结束也属于研究工作)

<span id="七、给自己的-agent-增加长研究能力-先观察什么"></span>

[七、给自己的 agent 增加长研究能力 先观察什么](agent-long-horizon-research-panorama.md#七、给自己的-agent-增加长研究能力-先观察什么)

[固定原始历史全文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/agent-half-hour-research-engineering-practice.md)
