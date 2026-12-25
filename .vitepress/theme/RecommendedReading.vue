<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { recommendedReading } from '../../recommended-reading.mjs'

const { lang } = useData()
const english = computed(() => lang.value.startsWith('en'))
const groups = computed(() => recommendedReading(english.value ? 'en' : 'zh'))
const count = computed(() => groups.value.reduce((sum, group) => sum + group.articles.length, 0))
</script>

<template>
  <div class="recommended-reader">
    <header class="recommended-header">
      <p class="recommended-kicker">{{ english ? 'EDITOR’S READING LIST' : '编辑精选 · 阅读路线' }}</p>
      <h1>{{ english ? 'Recommended reading' : '必读推荐' }}</h1>
      <p class="recommended-intro">{{ english
        ? 'If you only have time for a handful of articles, start here. These selections connect the core engineering questions behind a reliable research agent: how it works, continues, produces evidence, and improves.'
        : '如果只能读少量文章，建议从这里开始。这份精选串起值得反复思考的工程问题：Agent 怎样运行、接续工作、形成可信结论，以及怎样证明它真的变好了。' }}</p>
      <div class="recommended-summary">
        <span>{{ count }} {{ english ? 'selected articles' : '篇精选' }} · {{ groups.length }} {{ english ? 'reading themes' : '个阅读主题' }}</span>
        <a :href="withBase(english ? '/en/catalog' : '/catalog')">{{ english ? 'Browse all articles' : '查看全部文章' }} <span aria-hidden="true">→</span></a>
      </div>
    </header>
    <nav class="recommended-jump" :aria-label="english ? 'Reading themes' : '阅读主题'">
      <a v-for="(group, index) in groups" :key="group.id" :href="'#' + group.id"><span aria-hidden="true">0{{ index + 1 }}</span>{{ group.title }}</a>
    </nav>
    <p class="recommended-hint">{{ english ? 'Follow the sequence for a complete path, or choose the theme relevant to your current work.' : '可按顺序阅读，也可以直接选择当前最关心的主题。' }}</p>
    <section v-for="group in groups" :key="group.id" :id="group.id" class="recommended-group" :aria-labelledby="group.id + '-heading'">
      <div class="recommended-group-heading">
        <h2 :id="group.id + '-heading'">{{ group.title }}</h2>
        <p>{{ group.description }}</p>
      </div>
      <ol class="recommended-articles" :start="group.articles[0].position">
        <li v-for="article in group.articles" :key="article.slug">
          <a class="recommended-card" :href="withBase(article.href)">
            <span class="recommended-position" aria-hidden="true">{{ String(article.position).padStart(2, '0') }}</span>
            <span class="recommended-copy">
              <strong>{{ article.title }}</strong>
              <span>{{ article.reason }}</span>
            </span>
            <span class="recommended-arrow" aria-hidden="true">→</span>
          </a>
        </li>
      </ol>
    </section>
    <footer class="recommended-footer">
      <p>{{ english ? 'The full library also includes module deep dives, development practices, and deployment and operations.' : '完整文库还保留模块机制、研发工程与部署运维等专题，适合按具体问题深入阅读。' }}</p>
      <a :href="withBase(english ? '/en/catalog' : '/catalog')">{{ english ? 'Explore the full library' : '探索完整文库' }} <span aria-hidden="true">→</span></a>
    </footer>
  </div>
</template>

<style scoped>
.recommended-reader { max-width: 960px; margin: 0 auto; padding: clamp(28px, 5vw, 64px) clamp(20px, 4vw, 40px) 64px; color: var(--vp-c-text-1); }
.recommended-header { padding-bottom: 24px; border-bottom: 1px solid var(--vp-c-divider); }
.recommended-kicker { color: var(--vp-c-brand-1); font-size: 12px; font-weight: 700; letter-spacing: .08em; }
.recommended-header h1 { margin: 10px 0 16px; font-size: clamp(34px, 5vw, 48px); font-weight: 700; letter-spacing: -.025em; line-height: 1.2; }
.recommended-intro { max-width: 780px; font-size: 17px; line-height: 1.8; color: var(--vp-c-text-2); margin-bottom: 20px; }
.recommended-summary { display: flex; flex-wrap: wrap; gap: 12px 22px; align-items: center; color: var(--vp-c-text-2); font-size: 14px; }
.recommended-summary > a, .recommended-footer > a { color: var(--vp-c-brand-1); font-weight: 650; display: inline-flex; gap: 8px; align-items: center; min-height: 44px; }
.recommended-jump { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 10px; margin: 24px 0 10px; }
.recommended-jump a { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 10px 14px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg-soft); font-size: 14px; font-weight: 600; }
.recommended-jump a span { color: var(--vp-c-brand-1); font-variant-numeric: tabular-nums; }
.recommended-jump a:hover, .recommended-card:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.recommended-reader a:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.recommended-hint { margin: 12px 0 34px; color: var(--vp-c-text-2); font-size: 14px; }
.recommended-group { margin: 0 0 38px; scroll-margin-top: calc(var(--vp-nav-height) + 24px); }
.recommended-group-heading h2 { font-size: clamp(21px, 3vw, 25px); line-height: 1.4; font-weight: 680; margin: 0 0 8px; }
.recommended-group-heading p { margin: 0 0 18px; font-size: 15px; line-height: 1.75; color: var(--vp-c-text-2); }
.recommended-articles { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.recommended-card { display: grid; grid-template-columns: 36px minmax(0,1fr) 24px; gap: 14px; align-items: center; border: 1px solid var(--vp-c-divider); border-radius: 10px; padding: 18px; min-height: 84px; text-decoration: none; background: var(--vp-c-bg); }
.recommended-position { align-self: start; color: var(--vp-c-brand-1); font-size: 14px; font-weight: 700; font-variant-numeric: tabular-nums; }
.recommended-copy { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.recommended-copy strong { font-weight: 650; font-size: 16px; line-height: 1.55; overflow-wrap: anywhere; }
.recommended-copy > span { color: var(--vp-c-text-2); font-size: 14px; line-height: 1.65; overflow-wrap: anywhere; }
.recommended-arrow { justify-self: end; color: var(--vp-c-brand-1); font-size: 19px; }
.recommended-footer { padding-top: 18px; border-top: 1px solid var(--vp-c-divider); color: var(--vp-c-text-2); font-size: 14px; line-height: 1.7; }
@media(max-width: 639px) { .recommended-jump { grid-template-columns: 1fr; } .recommended-card { grid-template-columns: 25px minmax(0,1fr) 18px; gap: 10px; padding: 14px; } .recommended-intro { font-size: 16px; } }
</style>
