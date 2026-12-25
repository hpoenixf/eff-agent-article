<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { openSourceExample, openSourceSnapshot } from './article-context.mjs'

const { page, lang } = useData()
const repo = 'https://github.com/hpoenixf/fundlix'
const example = computed(() => openSourceExample(page.value.relativePath))
const visible = computed(() => Boolean(example.value))
const english = computed(() => lang.value.startsWith('en'))
</script>

<template>
  <aside v-if="visible" class="open-source-bridge" :aria-label="english ? 'Runnable companion project' : '可运行的配套开源项目'">
    <div class="open-source-bridge__copy">
      <strong>{{ english ? 'Runnable code: Fundlix (MIT)' : '可运行源码：Fundlix（MIT）' }}</strong>
      <p>{{ english
        ? 'Explore the current public Fundlix source, including offline exercises and scoped readback. A current source link is not historical test evidence, nor proof of production readiness or investment quality.'
        : '查看当前 Fundlix 公开源码、离线练习与有边界的结果回读。当前源码链接不等于旧版实测证据，也不代表生产就绪或投资判断正确。' }}</p>
    </div>
    <div class="open-source-bridge__links">
      <a :href="repo" target="_blank" rel="noopener noreferrer">{{ english ? 'Source and quickstart ↗' : '查看源码与运行说明 ↗' }}</a>
      <a v-if="example" :href="repo + '/blob/' + openSourceSnapshot + '/' + example" target="_blank" rel="noopener noreferrer">
        {{ english ? 'Related source (fixed reviewed snapshot):' : '相关源码（固定审阅截面）：' }} <code>{{ example }}</code> ↗
      </a>
    </div>
  </aside>
</template>
