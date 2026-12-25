---
title: "一个 Subagent 改动，为什么拖住了我们整整一天？（已合并）"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/articles/agent-refactor-with-stable-contracts") + (window.location.hash || "#一个-subagent-改动-为什么拖住了我们整整一天"))
})
</script>

# 一个 Subagent 改动，为什么拖住了我们整整一天？（已合并）

本文已并入现行主文；旧书签仍可到达对应章节。禁用自动跳转时，也可从下面直接阅读。

[继续读主文](agent-refactor-with-stable-contracts.md)

<span id="一个-subagent-改动-为什么拖住了我们整整一天"></span>

[一个 Subagent 改动，为什么拖住了我们整整一天？](agent-refactor-with-stable-contracts.md#一个-subagent-改动-为什么拖住了我们整整一天)

<span id="一条规则-为什么会散落在多个模块"></span>

[一条规则，为什么会散落在多个模块？](agent-refactor-with-stable-contracts.md#一条规则-为什么会散落在多个模块)

<span id="共享状态让文件边界失效"></span>

[共享状态让文件边界失效](agent-refactor-with-stable-contracts.md#共享状态让文件边界失效)

<span id="旧兼容承诺会悄悄变成永久负担"></span>

[旧兼容承诺会悄悄变成永久负担](agent-refactor-with-stable-contracts.md#旧兼容承诺会悄悄变成永久负担)

<span id="测试也会继承已经过期的契约"></span>

[测试也会继承已经过期的契约](agent-refactor-with-stable-contracts.md#测试也会继承已经过期的契约)

<span id="并行能力取决于边界-而不只是人数"></span>

[并行能力取决于边界，而不只是人数](agent-refactor-with-stable-contracts.md#并行能力取决于边界-而不只是人数)

<span id="把问题留在该由谁解决的地方"></span>

[把问题留在该由谁解决的地方](agent-refactor-with-stable-contracts.md#把问题留在该由谁解决的地方)

<span id="延伸阅读"></span>

[延伸阅读](agent-refactor-with-stable-contracts.md#延伸阅读)

[固定原始历史全文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/agent-runtime-refactor-one-day-blocked.md)
