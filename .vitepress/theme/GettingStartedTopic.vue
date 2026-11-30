<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import CatalogArticleCards from './CatalogArticleCards.vue'
import { data } from './article-tags.data'
import { data as chronologyData } from './article-chronology.data'
import { primaryCatalogEntries } from './catalog-view.mjs'
import { learningPathSlugs, collections } from '../../book.mjs'
import { englishCollections, englishArticlePath } from '../../book.en.mjs'

const { lang } = useData()
const english = computed(() => lang.value.startsWith('en'))
const entries = computed(() => {
  const bySlug = new Map(primaryCatalogEntries(english.value ? englishCollections : collections, {
    chronology: chronologyData.articles,
    sourcePath: (slug: string) => (english.value ? englishArticlePath(slug) : '/articles/' + slug).slice(1) + '.md'
  }).map(entry => [entry.slug, entry]))
  return learningPathSlugs.flatMap(slug => {
    const entry = bySlug.get(slug)
    return entry && data.articles[slug]?.some(tag => tag.id === 'intro') ? [entry] : []
  })
})
</script>

<template>
  <section class="getting-started-topic" aria-labelledby="getting-started-title">
    <h1 id="getting-started-title">{{ english ? 'Getting started' : '新人入门' }}</h1>
    <div class="intro-summary"><slot /></div>
    <header class="intro-list-heading">
      <div>
        <h2>{{ english ? 'Reading order' : '阅读顺序' }}</h2>
        <p>{{ english ? `${entries.length} articles · Dates in UTC+8` : `共 ${entries.length} 篇 · 日期为北京时间` }}</p>
      </div>
      <a :href="withBase(english ? '/en/catalog' : '/catalog')">{{ english ? 'All articles →' : '全部文章 →' }}</a>
    </header>
    <CatalogArticleCards :entries="entries" :label="english ? 'Introductory articles in reading order' : '按学习顺序排列的入门文章'" id-prefix="intro-description-" />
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
</style>
