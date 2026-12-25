---
title: "Can GitHub Actions Exit While a Live Evaluation Is Running? (consolidated)"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'

onMounted(() => {
  window.location.replace(withBase('/en/articles/github-actions-release-costs') + (window.location.hash || '#can-github-actions-exit-while-a-live-evaluation-is-running'))
})
</script>

# Can GitHub Actions Exit While a Live Evaluation Is Running? (consolidated)

This essay has been consolidated into the main guide. Old bookmarks go to the relevant section; use these links if redirection is unavailable.

[I Ran Out of GitHub Actions Minutes and Rethought the Release Pipeline](github-actions-release-costs.md)

<span id="can-github-actions-exit-while-a-live-evaluation-is-running"></span>

[Can GitHub Actions Exit While a Live Evaluation Is Running?](github-actions-release-costs.md#can-github-actions-exit-while-a-live-evaluation-is-running)

<span id="put-three-clocks-on-one-scale"></span>

[Put three clocks on one scale](github-actions-release-costs.md#put-three-clocks-on-one-scale)

<span id="leave-the-second-job-something-it-can-verify"></span>

[Leave the second job something it can verify](github-actions-release-costs.md#leave-the-second-job-something-it-can-verify)

<span id="what-can-we-retry-after-losing-the-connection"></span>

[What can we retry after losing the connection?](github-actions-release-costs.md#what-can-we-retry-after-losing-the-connection)

<span id="could-the-server-wake-the-next-job"></span>

[Could the server wake the next job?](github-actions-release-costs.md#could-the-server-wake-the-next-job)

[Full earlier edition](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/en/articles/async-eval-without-idle-runners.md)
