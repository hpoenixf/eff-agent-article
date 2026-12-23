<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { featuredReading } from '../../home-curated-reading.mjs'

const { lang } = useData()
const english = computed(() => lang.value.startsWith('en'))
const articles = computed(() => featuredReading(english.value ? 'en' : 'zh'))
</script>

<template>
  <section class="curated-reading" aria-labelledby="curated-reading-heading">
    <div class="curated-heading">
      <div>
        <h2 id="curated-reading-heading">{{ english ? 'Start with these six' : '先读这六篇' }}</h2>
        <p>{{ english ? 'A focused route through agent fundamentals, recovery, evaluation, data, and delivery.' : '从入门到工程落地：六个问题，读懂 Agent 的能力、可靠性与真实交付。' }}</p>
      </div>
      <a :href="withBase(english ? '/en/catalog' : '/catalog')">{{ english ? 'Reference library →' : '完整参考文库 →' }}</a>
    </div>
    <ol class="curated-list">
      <li v-for="article in articles" :key="article.slug">
        <a class="curated-card" :href="withBase(article.href)">
          <span class="curated-label">{{ article.label }}</span>
          <strong>{{ article.title }}</strong>
          <span class="curated-description">{{ article.description }}</span>
        </a>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.curated-reading { margin: 0 0 28px; }
.curated-heading { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; flex-wrap: wrap; }
.curated-heading h2 { margin: 0; border: 0; padding: 0; }
.curated-heading p { margin: 6px 0 14px; color: var(--vp-c-text-2); font-size: 14px; }
.curated-heading > a { display: inline-flex; align-items: center; min-height: 44px; font-size: 14px; }
.curated-list { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 12px; list-style: none; padding: 0; margin: 0; }
.curated-list > li { margin: 0; min-width: 0; }
.curated-card { display: flex; flex-direction: column; gap: 8px; min-height: 132px; height: 100%; padding: 16px; border: 1px solid var(--vp-c-divider); border-radius: 10px; color: var(--vp-c-text-1); background: var(--vp-c-bg-soft); text-decoration: none; }
.curated-card:hover { border-color: var(--vp-c-brand-1); text-decoration: none; }
.curated-card:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.curated-label { color: var(--vp-c-brand-1); font-size: 12px; font-weight: 600; }
.curated-description { font-size: 13px; line-height: 1.55; color: var(--vp-c-text-2); }
@media (max-width: 860px) { .curated-list { grid-template-columns: repeat(2,minmax(0,1fr)); } }
@media (max-width: 540px) { .curated-list { grid-template-columns: minmax(0,1fr); } .curated-card { min-height: 88px; } }
</style>
