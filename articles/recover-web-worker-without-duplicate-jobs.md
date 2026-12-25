---
title: "Web 挂了，为什么要让 Worker 继续跑？（已合并）"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/articles/agent-app-durable-job-queue") + (window.location.hash || "#web-挂了-为什么要让-worker-继续跑"))
})
</script>

# Web 挂了，为什么要让 Worker 继续跑？（已合并）

本文已并入现行主文；旧书签仍可到达对应章节。禁用自动跳转时，也可从下面直接阅读。

[继续读主文](agent-app-durable-job-queue.md)

<span id="web-挂了-为什么要让-worker-继续跑"></span>

[Web 挂了，为什么要让 Worker 继续跑？](agent-app-durable-job-queue.md#web-挂了-为什么要让-worker-继续跑)

<span id="先把「没在运行」分成三种"></span>

[先把「没在运行」分成三种](agent-app-durable-job-queue.md#先把「没在运行」分成三种)

<span id="web-恢复了-先看谁没动"></span>

[Web 恢复了，先看谁没动](agent-app-durable-job-queue.md#web-恢复了-先看谁没动)

<span id="一个进程、一把锁、一条记录"></span>

[一个进程、一把锁、一条记录](agent-app-durable-job-queue.md#一个进程、一把锁、一条记录)

<span id="两个地方都写着-已领取"></span>

[两个地方都写着“已领取”](agent-app-durable-job-queue.md#两个地方都写着-已领取)

<span id="最容易误读的那一秒"></span>

[最容易误读的那一秒](agent-app-durable-job-queue.md#最容易误读的那一秒)

<span id="换版时断线-先找哪条记录"></span>

[换版时断线，先找哪条记录？](agent-app-durable-job-queue.md#换版时断线-先找哪条记录)

<span id="我会怎样演练"></span>

[我会怎样演练](agent-app-durable-job-queue.md#我会怎样演练)

[固定原始历史全文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/recover-web-worker-without-duplicate-jobs.md)
