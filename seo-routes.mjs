import { mergedArticles, historicalEditions } from './book.mjs'
import { englishArticleSlugs } from './book.en.mjs'
import { availableEnglishPages } from './language-routing.mjs'
import { ARTICLE_SITE_URL } from './publication-profile.mjs'

// English editions target the language, not a US-only regional audience.
export const READER_LANGUAGES = Object.freeze({ zh: 'zh-CN', en: 'en' })

export const SITE_URL = ARTICLE_SITE_URL

// These routes are preserved for existing inbound links, but only their targets
// should appear in search results. The reading tree in book.mjs remains canonical.
const legacySlugs = new Set([
  ...Object.keys(mergedArticles),
  ...Object.keys(historicalEditions)
])

function routePath(value) {
  const pathname = new URL(value, SITE_URL).pathname
  return pathname
    .replace(/^\/(?:article|fundlix-article)\//, '/')
    .replace(/^\/+/, '')
    .replace(/\.(?:html|md)$/, '')
    .replace(/\/$/, '')
}

export function isLegacyArticleRoute(value) {
  if (['roadmap', 'en/roadmap', 'architecture', 'en/architecture', 'open-etf-agent', 'en/open-etf-agent'].includes(routePath(value))) return true
  const article = /^(?:en\/)?articles\/([a-z0-9-]+)$/.exec(routePath(value))
  return Boolean(article && legacySlugs.has(article[1]))
}

// Public contributor documentation remains accessible, but is not reader content.
export function isNonReaderRoute(value) {
  const route = routePath(value)
  return /^(?:(?:en|public)\/)?test-output(?:\/|$)/.test(route) || /^(?:en\/)?(?:README|MAINTENANCE|HOME-READING-ROUTES|OPEN-MODULE-MAP-MAINTENANCE)$/.test(route)
}

export function canonicalUrl(relativePath) {
  let path = relativePath.replace(/\.md$/, '')
  if (path === 'index') path = ''
  if (path === 'en/index') path = 'en/'
  if (path === 'open-etf-agent') path = 'fundlix'
  if (path === 'en/open-etf-agent') path = 'en/fundlix'
  if (path === 'roadmap') path = 'catalog'
  if (path === 'en/roadmap') path = 'en/catalog'
  if (path === 'architecture') path = 'articles/017-prompt-to-answer-six-layer-panorama-v3'
  if (path === 'en/architecture') path = 'en/articles/017-prompt-to-answer-six-layer-panorama-v3'

  const article = /^(en\/)?articles\/([^/]+)$/.exec(path)
  if (article) {
    const target = mergedArticles[article[2]] ?? historicalEditions[article[2]]
    if (target) path = (article[1] || '') + 'articles/' + target
  }
  return SITE_URL + path
}

export function filterSitemapItems(items) {
  return items.filter(({ url }) => !isLegacyArticleRoute(url) && !isNonReaderRoute(url))
}

// Use accepted translations, not speculative English URLs. Check both sources.
export function languageAlternates(relativePath, sourceExists) {
  if (isLegacyArticleRoute(relativePath) || isNonReaderRoute(relativePath)) return []
  const path = relativePath.replace(/^en\//, '')
  const route = path.replace(/\.md$/, '')
  const article = /^articles\/([a-z0-9-]+)$/.exec(route)
  const accepted = article
    ? englishArticleSlugs.includes(article[1])
    : [...availableEnglishPages, 'glossary'].includes(route)
  if (!accepted || !sourceExists(path) || !sourceExists('en/' + path)) return []
  return [
    ['link', { rel: 'alternate', hreflang: READER_LANGUAGES.zh, href: canonicalUrl(path) }],
    ['link', { rel: 'alternate', hreflang: READER_LANGUAGES.en, href: canonicalUrl('en/' + path) }]
  ]
}

