<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'
import { englishArticleSlugs, historicalEnglishArticleSlugs } from '../../book.en.mjs'
import { englishSuggestion } from '../../language-routing.mjs'

const route = useRoute()
const href = ref('')
const translations = [...englishArticleSlugs, ...historicalEnglishArticleSlugs]
function update() {
  let dismissed = false
  try { dismissed = sessionStorage.getItem('fundlix:keep-chinese') === '1' } catch {}
  const path = window.location.pathname.slice(withBase('/').length)
  const target = englishSuggestion(path, navigator.language, window.location.search, translations)
  href.value = !dismissed && target ? withBase(target) : ''
}
function dismiss() {
  href.value = ''
  try { sessionStorage.setItem('fundlix:keep-chinese', '1') } catch {}
}
onMounted(update)
watch(() => route.path, update, { flush: 'post' })
</script>

<template>
  <aside v-if="href" class="edition" lang="en" aria-label="Reading language">
    <a :href="href" hreflang="en">Read this article in English →</a>
    <button type="button" @click="dismiss">Keep Chinese</button>
  </aside>
</template>

<style scoped>
.edition { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:4px 16px; padding:8px 16px; margin-bottom:16px; background:var(--vp-c-brand-soft); border-radius:8px }
.edition a { font-weight:600; color:var(--vp-c-brand-1); text-decoration:underline; text-underline-offset:3px }
.edition button { color:var(--vp-c-text-2); font-size:14px; min-height:36px }
</style>
