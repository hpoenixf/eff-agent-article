<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { englishArticlePath } from '../../book.en.mjs'
import { data as descriptionData } from './article-descriptions.data'
import { descriptionForArticle } from '../../article-description.mjs'

type DateEvent = { timestamp: string; date: string }
type Entry = { slug: string; title: string; categoryId: string; categoryTitle: string; created: DateEvent | null; updated: DateEvent | null }
withDefaults(defineProps<{ entries: Entry[]; label: string; idPrefix?: string }>(), { idPrefix: 'catalog-description-' })
const { lang } = useData()
const isEnglish = computed(() => lang.value.startsWith('en'))
const pathFor = (slug: string) => isEnglish.value ? englishArticlePath(slug) : '/articles/' + slug
const categoryFor = (id: string) => (isEnglish.value ? '/en/' : '/') + id
</script>

<template>
  <ol class="catalog-article-list" :aria-label="label">
    <li v-for="entry in entries" :key="entry.slug" :data-article="entry.slug">
      <a class="catalog-date-title" :href="withBase(pathFor(entry.slug))" :aria-describedby="idPrefix + entry.slug">{{ entry.title }} <span v-if="isEnglish && !pathFor(entry.slug).startsWith('/en/')" class="article-original-label">(Chinese original)</span><span aria-hidden="true">↗</span></a>
      <p :id="idPrefix + entry.slug" class="article-list-description" :data-description-for="pathFor(entry.slug)" :title="descriptionForArticle(descriptionData.articles, pathFor(entry.slug))">{{ descriptionForArticle(descriptionData.articles, pathFor(entry.slug)) }}</p>
      <div class="catalog-entry-meta">
      <a class="catalog-date-category" :href="withBase(categoryFor(entry.categoryId))">{{ entry.categoryTitle }}</a>
      <dl class="catalog-dates">
        <div><dt>{{ isEnglish ? 'Site created' : '本站创建' }}</dt><dd><time v-if="entry.created" :datetime="entry.created.timestamp">{{ entry.created.date }}</time><span v-else>{{ isEnglish ? 'Unknown' : '未知' }}</span></dd></div>
        <div><dt>{{ isEnglish ? 'Updated' : '更新' }}</dt><dd><time v-if="entry.updated" :datetime="entry.updated.timestamp">{{ entry.updated.date }}</time><span v-else>{{ isEnglish ? 'Unknown' : '未知' }}</span></dd></div>
      </dl>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.catalog-article-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; list-style: none; margin: 0; padding: 0; }
.catalog-article-list > li { min-width: 0; display: flex; flex-direction: column; gap: 12px; padding: 14px 16px; border: 1px solid var(--vp-c-divider); border-radius: 10px; background: var(--vp-c-bg); }
.catalog-date-title { display: flex; align-items: flex-start; gap: 8px; min-height: 44px; font-size: 16px; line-height: 1.5; font-weight: 600; color: var(--vp-c-text-1); overflow-wrap: anywhere; }
.catalog-date-title:hover { color: var(--vp-c-brand-1); }
.catalog-date-title > span:last-child { margin-left: auto; flex-shrink: 0; color: var(--vp-c-brand-1); }
.catalog-entry-meta { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 6px 12px; margin-top: auto; }
.catalog-date-category { display: inline-flex; align-items: center; min-height: 24px; font-size: 12px; color: var(--vp-c-brand-1); }
.catalog-dates { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 4px 6px; margin: 0 0 0 auto; font-size: 12px; line-height: 1.6; color: var(--vp-c-text-2); font-variant-numeric: tabular-nums; }
.catalog-dates > div { display: inline-flex; gap: 4px; white-space: nowrap; }
.catalog-dates > div + div::before { content: '·'; margin-right: 2px; }
.catalog-dates dt, .catalog-dates dd { display: inline; margin: 0; }
@media (min-width: 960px) { .catalog-article-list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .catalog-date-category { min-height: 44px; }
  .catalog-article-list > li { padding: 12px; }
}
</style>
