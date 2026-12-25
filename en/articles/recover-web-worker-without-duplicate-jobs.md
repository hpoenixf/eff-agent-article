---
title: "When the Web App Fails, Why Keep the Worker Running? (consolidated)"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/en/articles/agent-app-durable-job-queue") + (window.location.hash || "#when-the-web-app-fails-why-keep-the-worker-running"))
})
</script>

# When the Web App Fails, Why Keep the Worker Running? (consolidated)

This article was consolidated into one current primary reading. Old bookmarks open the matching section; if automatic forwarding is disabled, use the links below.

[Read the receiving article](agent-app-durable-job-queue.md)

<span id="when-the-web-app-fails-why-keep-the-worker-running"></span>

[When the Web App Fails, Why Keep the Worker Running?](agent-app-durable-job-queue.md#when-the-web-app-fails-why-keep-the-worker-running)

<span id="three-reasons-a-service-may-be-down"></span>

[Three reasons a service may be down](agent-app-durable-job-queue.md#three-reasons-a-service-may-be-down)

<span id="after-recovery-check-what-stayed-put"></span>

[After recovery, check what stayed put](agent-app-durable-job-queue.md#after-recovery-check-what-stayed-put)

<span id="one-process-one-lock-one-record"></span>

[One process, one lock, one record](agent-app-durable-job-queue.md#one-process-one-lock-one-record)

<span id="two-different-claims"></span>

[Two different claims](agent-app-durable-job-queue.md#two-different-claims)

<span id="the-easiest-second-to-misread"></span>

[The easiest second to misread](agent-app-durable-job-queue.md#the-easiest-second-to-misread)

<span id="a-lost-response-during-an-upgrade"></span>

[A lost response during an upgrade](agent-app-durable-job-queue.md#a-lost-response-during-an-upgrade)

<span id="the-drill-i-would-run"></span>

[The drill I would run](agent-app-durable-job-queue.md#the-drill-i-would-run)

[Fixed historical full text](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/recover-web-worker-without-duplicate-jobs.md)
