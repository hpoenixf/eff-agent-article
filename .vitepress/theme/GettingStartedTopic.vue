<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import CatalogArticleCards from './CatalogArticleCards.vue'
import { data } from './article-tags.data'
import { data as chronologyData } from './article-chronology.data'
import { primaryCatalogEntries } from './catalog-view.mjs'
import { learningPathSlugs, introWorkshopSlugs, collections } from '../../book.mjs'
import { englishCollections, englishArticlePath } from '../../book.en.mjs'

const { lang } = useData()
const english = computed(() => lang.value.startsWith('en'))
const bySlug = computed(() => {
  return new Map(primaryCatalogEntries(english.value ? englishCollections : collections, {
    chronology: chronologyData.articles,
    sourcePath: (slug: string) => (english.value ? englishArticlePath(slug) : '/articles/' + slug).slice(1) + '.md'
  }).map(entry => [entry.slug, entry]))
})
const entriesFor = (slugs: string[]) => slugs.flatMap(slug => {
  const entry = bySlug.value.get(slug)
  return entry && data.articles[slug]?.some(tag => tag.id === 'intro') ? [entry] : []
})
const entries = computed(() => entriesFor(learningPathSlugs))
const workshops = computed(() => entriesFor(introWorkshopSlugs))

const exerciseDetails = {
  'agent-in-15-minutes': {
    version: 'v0.15.0',
    command: 'npm run demo -- --case T1',
    zh: ['先跑一次文档比较', '打开本次目录里的 report.md：B 版新增 Markdown，两版导出都需要联网；两条结论都能回到原文。'],
    en: ['Run a document comparison', 'Open report.md in the new run directory: B adds Markdown, both versions require a connection, and you can trace both claims to the source.'],
  },
  'prompt-context-rag-memory': {
    version: 'v0.26.0',
    command: 'npm run demo -- --case retrieve-reread --query "Markdown"',
    zh: ['看一份看似对、但证据不够的报告', '只命中 B 时，报告应说明覆盖范围。把查询改成 offline editing，再比较命中的原页，不要把“没搜到 A”当成“A 不支持”。'],
    en: ['Spot a gap in the evidence', 'When only B matches, the report should say so. Change the query to offline editing and compare the cited pages. No match for A does not mean A lacks support.'],
  },
  'agent-ten-modules': {
    version: 'v0.15.0',
    command: 'npm run demo -- --case skill-mcp',
    zh: ['看工具调用怎样留下原文', '打开这次独立运行生成的报告，找出一条能回到合成文档的来源。方法说明告诉 Agent 怎么比较，工具才负责读页。'],
    en: ['Trace a tool call to a source', 'Open the report from this separate run and trace one citation to a synthetic source. The method tells the Agent how to compare; the tool fetches the page.'],
  },
}
const exercises = computed(() => entries.value.flatMap(entry => {
  const exercise = exerciseDetails[entry.slug as keyof typeof exerciseDetails]
  if (!exercise) return []
  const [title, done] = english.value ? exercise.en : exercise.zh
  return [{ ...exercise, slug: entry.slug, title, done, href: english.value ? englishArticlePath(entry.slug) : '/articles/' + entry.slug }]
}))
</script>

<template>
  <section class="getting-started-topic" aria-labelledby="getting-started-title">
    <h1 id="getting-started-title">{{ english ? 'Getting started' : '新人入门' }}</h1>
    <div class="intro-summary"><slot /></div>
    <section class="intro-exercises" aria-labelledby="intro-exercises-title">
      <h2 id="intro-exercises-title">{{ english ? 'Try these three first' : '先动手做这三个练习' }}</h2>
      <p>{{ english ? 'Use the version shown for each exercise. The linked lesson has the setup steps; use a separate checkout for each version. The examples simulate model choices, so no model key or database is needed.' : '按每题标出的版本操作，安装步骤在对应文章里。不同版本请用不同目录。示例用脚本模拟模型决策，不需要模型密钥或数据库。' }}</p>
      <ol>
        <li v-for="exercise in exercises" :key="exercise.slug" :data-exercise="exercise.slug">
          <a :href="withBase(exercise.href)">{{ exercise.title }}</a> <span>({{ exercise.version }})</span>
          <code>{{ exercise.command }}</code>
          <p><strong>{{ english ? 'You are done when:' : '做完应该看到：' }}</strong> {{ exercise.done }}</p>
        </li>
      </ol>
      <a :href="withBase(english ? '/getting-started' : '/en/getting-started')">{{ english ? '阅读中文版' : 'Read in English' }}</a>
    </section>
    <section v-if="workshops.length" class="intro-workshops" aria-labelledby="intro-workshops-title">
      <header class="intro-list-heading">
        <div>
          <h2 id="intro-workshops-title">{{ english ? 'Hands-on workshops' : '入门练习' }}</h2>
          <p>{{ english ? 'Pick a question and try it with a local example.' : '挑一个手边的问题，用本地例子动手试。' }}</p>
        </div>
      </header>
      <CatalogArticleCards :entries="workshops" :label="english ? 'Hands-on workshops' : '入门练习文章'" id-prefix="workshop-description-" />
    </section>
    <header class="intro-list-heading">
      <div>
        <h2>{{ english ? 'Reading order' : '阅读顺序' }}</h2>
        <p>{{ english ? `${entries.length} articles · Dates in UTC+8` : `共 ${entries.length} 篇 · 日期为北京时间` }}</p>
      </div>
      <a :href="withBase(english ? '/en/catalog' : '/catalog')">{{ english ? 'All articles →' : '全部文章 →' }}</a>
    </header>
    <CatalogArticleCards class="intro-core-list" :entries="entries" :label="english ? 'Introductory articles in reading order' : '按学习顺序排列的入门文章'" id-prefix="intro-description-" />
  </section>
</template>

<style scoped>
.getting-started-topic { width: 100%; max-width: 1240px; margin: 0 auto; padding: 32px 24px 48px; }
.getting-started-topic h1 { margin: 0; font-size: clamp(29px, 4vw, 42px); line-height: 1.2; font-weight: 700; letter-spacing: -.02em; }
.intro-summary { max-width: 65ch; margin-top: 14px; line-height: 1.7; color: var(--vp-c-text-2); }
@media (max-width: 640px) { .getting-started-topic { padding: 24px 16px 40px; } }
.intro-list-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 4px 16px; margin: 20px 0 14px; }
.intro-list-heading h2 { margin: 0; border: 0; padding: 0; font-size: 20px; }
.intro-list-heading p { margin: 4px 0 0; font-size: 13px; color: var(--vp-c-text-2); }
.intro-list-heading a { display: inline-flex; align-items: center; min-height: 44px; font-size: 14px; }
.intro-exercises { max-width: 78ch; margin: 28px 0; line-height: 1.65; }
.intro-exercises h2 { font-size: 20px; }
.intro-exercises ol { padding-inline-start: 1.5em; }
.intro-exercises li { margin: 10px 0; }
.intro-exercises code { display: block; overflow-wrap: anywhere; margin: 4px 0; }
.intro-exercises a { color: var(--vp-c-brand-1); }
</style>
