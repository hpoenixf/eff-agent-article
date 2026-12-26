<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'
import { englishArticleSlugs, historicalEnglishArticleSlugs } from '../../book.en.mjs'
import { isEnglishSitePath, localizedSitePath, sharedEnglishCatalogPath } from '../../language-routing.mjs'

type Language = 'zh' | 'en'
const route = useRoute()
const selected = ref<Language>('zh')
const unavailable = ref(false)
const sharedCatalog = ref<string | null>(null)
const englishButton = ref<HTMLButtonElement | null>(null)
const storageKey = 'etf-agent:language'

function relativePath() {
  const base = withBase('/')
  const raw = decodeURI(window.location.pathname)
  const clean = raw.startsWith(base) ? raw.slice(base.length) : raw.replace(/^\//, '')
  return clean.replace(/\/$/, '').replace(/\.html$/, '')
}
function urlFor(lang: Language): string | null {
  const path = localizedSitePath(relativePath(), lang, [...englishArticleSlugs, ...historicalEnglishArticleSlugs])
  if (!path) return null
  // Shareable catalogue state and Fundlix guide bookmarks retain the non-language
  // query during a language choice or a legacy/saved-language redirect.
  const params = new URLSearchParams(window.location.search)
  params.delete('lang')
  const search = /\/(?:catalog|fundlix)$/.test(path) && params.size ? '?' + params.toString() : ''
  return withBase(path) + search + window.location.hash
}
function save(value: Language) {
  selected.value = value
  try { window.localStorage.setItem(storageKey, value) } catch { /* Storage may be disabled. */ }
}
function savedLanguage(): Language | null {
  try {
    const value = window.localStorage.getItem(storageKey)
    return value === 'zh' || value === 'en' ? value : null
  } catch { return null }
}
function updateUnavailable(language: Language, target: string | null) {
  unavailable.value = language === 'en' && !target
  sharedCatalog.value = unavailable.value ? sharedEnglishCatalogPath(relativePath()) : null
}
function sync() {
  const params = new URLSearchParams(window.location.search)
  const explicit = params.get('lang')
  const queryLanguage = explicit === 'en' ? 'en' : explicit === 'zh' || explicit === 'zh-CN' ? 'zh' : null
  const path = relativePath()
  // Explicitly published English paths, including sibling downloads, win over an old saved preference.
  const englishPath = isEnglishSitePath(path)
  const language: Language = queryLanguage || (englishPath ? 'en' : savedLanguage() || 'zh')
  save(language)
  const target = urlFor(language)
  updateUnavailable(language, target)
  const differentPath = target && window.location.pathname !== new URL(target, window.location.href).pathname
  if (target && differentPath && (queryLanguage || (language === 'en' && !englishPath))) {
    window.location.replace(target)
    return
  }
  if (queryLanguage) {
    params.delete('lang')
    const rest = params.toString()
    const clean = window.location.pathname + (rest ? '?' + rest : '') + window.location.hash
    window.history.replaceState(window.history.state, '', clean)
  }
}
function choose(value: Language) {
  save(value)
  const target = urlFor(value)
  updateUnavailable(value, target)
  if (target) window.location.assign(target)
}
function dismissSharedCatalog() {
  if (!sharedCatalog.value) return
  sharedCatalog.value = null
  unavailable.value = false
  englishButton.value?.focus({ preventScroll: true })
}
function dismissOnEscape(event: KeyboardEvent) {
  if (!sharedCatalog.value) return
  event.preventDefault()
  event.stopPropagation()
  dismissSharedCatalog()
}
onMounted(sync)
watch(() => route.path, () => { if (typeof window !== 'undefined') sync() })
</script>

<template>
  <div class="language-pref" aria-label="Reading language" @keydown.esc="dismissOnEscape">
    <button type="button" :class="{ active: selected === 'zh' }" @click="choose('zh')" :aria-pressed="selected === 'zh'">中文</button>
    <span aria-hidden="true">/</span>
    <button ref="englishButton" type="button" :class="{ active: selected === 'en' }" @click="choose('en')" :aria-pressed="selected === 'en'" :aria-describedby="sharedCatalog ? 'language-shared-status' : undefined">EN</button>
    <div v-if="sharedCatalog" class="language-shared-fallback">
      <span id="language-shared-status" role="status" lang="en">No separate English page.</span>
      <a :href="withBase(sharedCatalog)" lang="en">English catalog →</a>
      <button type="button" class="language-shared-dismiss" aria-label="Dismiss English page notice" @click="dismissSharedCatalog">×</button>
    </div>
    <span v-else-if="unavailable" class="language-unavailable" role="status" title="Full English translation not published; showing the Chinese original">Chinese original</span>
  </div>
</template>
