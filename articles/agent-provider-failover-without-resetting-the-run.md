---
title: "模型失败之后，Agent 怎么继续？一次故障域感知的安全切换设计（已合并）"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/articles/agent-provider-architecture-and-admission") + (window.location.hash || "#模型失败之后-agent-怎么继续-一次故障域感知的安全切换设计"))
})
</script>

# 模型失败之后，Agent 怎么继续？一次故障域感知的安全切换设计（已合并）

本文已并入现行主文；旧书签仍可到达对应章节。禁用自动跳转时，也可从下面直接阅读。

[继续读主文](agent-provider-architecture-and-admission.md)

<span id="模型失败之后-agent-怎么继续-一次故障域感知的安全切换设计"></span>

[模型失败之后，Agent 怎么继续？一次故障域感知的安全切换设计](agent-provider-architecture-and-admission.md#模型失败之后-agent-怎么继续-一次故障域感知的安全切换设计)

<span id="一、首先明确-我们想恢复的是哪一层"></span>

[一、首先明确：我们想恢复的是哪一层？](agent-provider-architecture-and-admission.md#一、首先明确-我们想恢复的是哪一层)

<span id="二、为什么三条路线-不是一条固定的三级重试链"></span>

[二、为什么三条路线，不是一条固定的三级重试链？](agent-provider-architecture-and-admission.md#二、为什么三条路线-不是一条固定的三级重试链)

<span id="为什么先采用静态顺序-而不是智能路由"></span>

[为什么先采用静态顺序，而不是智能路由？](agent-provider-architecture-and-admission.md#为什么先采用静态顺序-而不是智能路由)

<span id="三、什么样的失败事实-才足以改变路线"></span>

[三、什么样的失败事实，才足以改变路线？](agent-provider-architecture-and-admission.md#三、什么样的失败事实-才足以改变路线)

<span id="组状态只负责排除候选-不能直接授予容量"></span>

[组状态只负责排除候选，不能直接授予容量](agent-provider-architecture-and-admission.md#组状态只负责排除候选-不能直接授予容量)

<span id="四、为什么不把-fallback-写进-gateway"></span>

[四、为什么不把 fallback 写进 Gateway？](agent-provider-architecture-and-admission.md#四、为什么不把-fallback-写进-gateway)

<span id="五、换供应商之前-为什么必须重新检查整个请求"></span>

[五、换供应商之前，为什么必须重新检查整个请求？](agent-provider-architecture-and-admission.md#五、换供应商之前-为什么必须重新检查整个请求)

<span id="同意接收方-不等于覆盖本次-payload"></span>

[同意接收方，不等于覆盖本次 payload](agent-provider-architecture-and-admission.md#同意接收方-不等于覆盖本次-payload)

<span id="一个关键例子-前一轮模型生成的内容-还是需要授权的数据"></span>

[一个关键例子：前一轮模型生成的内容，还是需要授权的数据](agent-provider-architecture-and-admission.md#一个关键例子-前一轮模型生成的内容-还是需要授权的数据)

<span id="六、任务身份不变-为什么请求身份必须变化"></span>

[六、任务身份不变，为什么请求身份必须变化？](agent-provider-architecture-and-admission.md#六、任务身份不变-为什么请求身份必须变化)

<span id="恢复为什么不能直接使用-最新配置"></span>

[恢复为什么不能直接使用“最新配置”？](agent-provider-architecture-and-admission.md#恢复为什么不能直接使用-最新配置)

<span id="七、已有结果和部分输出-应该怎么保留"></span>

[七、已有结果和部分输出，应该怎么保留？](agent-provider-architecture-and-admission.md#七、已有结果和部分输出-应该怎么保留)

<span id="八、child-可以继承什么-哪些角色不应该自动继承"></span>

[八、Child 可以继承什么，哪些角色不应该自动继承？](agent-provider-architecture-and-admission.md#八、child-可以继承什么-哪些角色不应该自动继承)

<span id="九、三个故障场景-决定是否真正值得切换"></span>

[九、三个故障场景，决定是否真正值得切换](agent-provider-architecture-and-admission.md#九、三个故障场景-决定是否真正值得切换)

<span id="十、为什么不另建一个万能-router"></span>

[十、为什么不另建一个万能 Router？](agent-provider-architecture-and-admission.md#十、为什么不另建一个万能-router)

<span id="结语-备选模型可用-不等于这次研究可以切换"></span>

[结语：备选模型可用，不等于这次研究可以切换](agent-provider-architecture-and-admission.md#结语-备选模型可用-不等于这次研究可以切换)

<span id="当前实现与验证边界"></span>

[当前实现与验证边界](agent-provider-architecture-and-admission.md#当前实现与验证边界)

[固定原始历史全文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/agent-provider-failover-without-resetting-the-run.md)
