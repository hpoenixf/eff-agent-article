---
title: "AI 图片任务失败后，如何只补缺失的图：从视觉简报到多画幅交付（已合并）"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'

onMounted(() => {
  window.location.replace(withBase('/articles/agent-app-image-generation') + window.location.hash)
})
</script>

# AI 图片任务失败后，如何只补缺失的图：从视觉简报到多画幅交付（已合并）

本文已并入同主题主文。旧书签会跳到对应章节；如果没有自动跳转，可从下方继续。

[研究报告要配三张图，为什么不该让模型画三次？](agent-app-image-generation.md)

<span id="ai-图片任务失败后-如何只补缺失的图-从视觉简报到多画幅交付"></span>

[AI 图片任务失败后，如何只补缺失的图：从视觉简报到多画幅交付](agent-app-image-generation.md#ai-图片任务失败后-如何只补缺失的图-从视觉简报到多画幅交付)

<span id="先冻结视觉简报和交付输入"></span>

[先冻结视觉简报和交付输入](agent-app-image-generation.md#先冻结视觉简报和交付输入)

<span id="一份批次-多份可独立恢复的变体"></span>

[一份批次，多份可独立恢复的变体](agent-app-image-generation.md#一份批次-多份可独立恢复的变体)

<span id="超时在哪一段发生"></span>

[超时在哪一段发生](agent-app-image-generation.md#超时在哪一段发生)

<span id="最后才判断是否完成交付"></span>

[最后才判断是否完成交付](agent-app-image-generation.md#最后才判断是否完成交付)

[翻修前的完整原稿](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/articles/agent-app-image-partial-recovery.md)
