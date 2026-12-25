---
title: "把 Agent 拆成三个进程，究竟换来了什么？从单体 Runtime 到独立宿主（已合并）"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/articles/fundlix-operations-panorama") + (window.location.hash || "#把-agent-拆成三个进程-究竟换来了什么-从单体-runtime-到独立宿主"))
})
</script>

# 把 Agent 拆成三个进程，究竟换来了什么？从单体 Runtime 到独立宿主（已合并）

本文已并入现行主文；旧书签仍可到达对应章节。禁用自动跳转时，也可从下面直接阅读。

[继续读主文](fundlix-operations-panorama.md)

<span id="把-agent-拆成三个进程-究竟换来了什么-从单体-runtime-到独立宿主"></span>

[把 Agent 拆成三个进程，究竟换来了什么？从单体 Runtime 到独立宿主](fundlix-operations-panorama.md#把-agent-拆成三个进程-究竟换来了什么-从单体-runtime-到独立宿主)

<span id="一、先算清收益-不是更快-而是可以分别停、分别继续"></span>

[一、先算清收益：不是更快，而是可以分别停、分别继续](fundlix-operations-panorama.md#一、先算清收益-不是更快-而是可以分别停、分别继续)

<span id="产品服务维护时-已确认的后台研究仍能完成"></span>

[产品服务维护时，已确认的后台研究仍能完成](fundlix-operations-panorama.md#产品服务维护时-已确认的后台研究仍能完成)

<span id="product-出现故障时-普通研究和已保存成果可以保持独立"></span>

[Product 出现故障时，普通研究和已保存成果可以保持独立](fundlix-operations-panorama.md#product-出现故障时-普通研究和已保存成果可以保持独立)

<span id="交互优先级变得可定义-也可验证"></span>

[交互优先级变得可定义，也可验证](fundlix-operations-panorama.md#交互优先级变得可定义-也可验证)

<span id="二、为什么恰好三个-而不是把每个模块都做成服务"></span>

[二、为什么恰好三个，而不是把每个模块都做成服务？](fundlix-operations-panorama.md#二、为什么恰好三个-而不是把每个模块都做成服务)

<span id="三、沿一次定时研究-看它怎样完整跨过三个宿主"></span>

[三、沿一次定时研究，看它怎样完整跨过三个宿主](fundlix-operations-panorama.md#三、沿一次定时研究-看它怎样完整跨过三个宿主)

<span id="四、第一道架构关-前台排队-为什么后台-run-仍然能先创建"></span>

[四、第一道架构关：前台排队，为什么后台 Run 仍然能先创建？](fundlix-operations-panorama.md#四、第一道架构关-前台排队-为什么后台-run-仍然能先创建)

<span id="五、第二道架构关-旧-worker-掉线后-新-worker-凭什么接管"></span>

[五、第二道架构关：旧 Worker 掉线后，新 Worker 凭什么接管？](fundlix-operations-panorama.md#五、第二道架构关-旧-worker-掉线后-新-worker-凭什么接管)

<span id="六、第三道架构关-product-端口还在-为什么请求可能发错进程"></span>

[六、第三道架构关：Product 端口还在，为什么请求可能发错进程？](fundlix-operations-panorama.md#六、第三道架构关-product-端口还在-为什么请求可能发错进程)

<span id="七、成本、边界和采用条件-什么情况下不该拆"></span>

[七、成本、边界和采用条件：什么情况下不该拆？](fundlix-operations-panorama.md#七、成本、边界和采用条件-什么情况下不该拆)

<span id="结语-真正拆开的-是运行生命周期"></span>

[结语：真正拆开的，是运行生命周期](fundlix-operations-panorama.md#结语-真正拆开的-是运行生命周期)

<span id="延伸阅读"></span>

[延伸阅读](fundlix-operations-panorama.md#延伸阅读)

[固定原始历史全文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/agent-three-host-lifecycle-architecture.md)
