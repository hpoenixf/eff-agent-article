import { mergedArticles } from './book.mjs'

// Pure path routing: VitePress site base is applied separately via withBase().
// The translatedArticles argument includes full historical English editions, not only active catalogue entries.
export const availableEnglishPages = ['','index','getting-started','fundlix','catalog','recommended','modules','thinking','engineering','application','fintech','panorama','financial-research-backlog','gallery','glossary','architecture','principles','roadmap']
// Shared reader/contributor/download pages with no separate English route.
// Offer an explicit English catalogue choice, never claim an article translation.
export const sharedEnglishCatalogPages = Object.freeze([
  'about', 'HOME-READING-ROUTES', 'MAINTENANCE', 'OPEN-MODULE-MAP-MAINTENANCE', 'README',
  'public/downloads/agent-handbooks/CONTENTS',
  'public/downloads/agent-handbooks/README'
])
// Companion experiments have two published sibling files, not /en/ routes.
const practiceGuide = 'public/downloads/ai-coding-quality-panorama/practice-guide'
const practiceGuideZh = practiceGuide + '.zh'
const practiceGuideEn = practiceGuide + '.en'
function cleanSitePath(rawPath) {
  return rawPath.replace(/^\//, '').replace(/\/$/, '').replace(/\.html$/, '')
}
export function isEnglishSitePath(rawPath) {
  const path = cleanSitePath(rawPath)
  return path === 'en' || path.startsWith('en/') || path === practiceGuideEn
}
export function sharedEnglishCatalogPath(rawPath) {
  const path = cleanSitePath(rawPath)
  return sharedEnglishCatalogPages.includes(path) ? '/en/catalog' : null
}

export function localizedSitePath(rawPath, language, translatedArticles) {
  const cleaned = cleanSitePath(rawPath)
  if (cleaned === practiceGuideZh || cleaned === practiceGuideEn) {
    return '/' + (language === 'en' ? practiceGuideEn : practiceGuideZh)
  }
  let path = cleaned === 'en' ? '' : cleaned.startsWith('en/') ? cleaned.slice(3) : cleaned
  if (path === "open-etf-agent") path = "fundlix"
  const mergedArticle = /^articles\/([a-z0-9-]+)$/.exec(path)
  if (mergedArticle && mergedArticles[mergedArticle[1]]) {
    path = 'articles/' + mergedArticles[mergedArticle[1]]
  }
  if (language === 'en') {
    const article = /^articles\/([a-z0-9-]+)$/.exec(path)
    if (!availableEnglishPages.includes(path) && !(article && translatedArticles.includes(article[1]))) return null
  }
  return '/' + (language === 'en' ? 'en/' : '') + path
}

export function englishSuggestion(path, locale, search, translations) {
  if (!/^en(?:-|$)/i.test(locale) || !/^articles\//.test(path)) return null
  if (new URLSearchParams(search).has('lang')) return null
  return localizedSitePath(path, 'en', translations)
}
