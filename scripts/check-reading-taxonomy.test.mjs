import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parse, compileStyle } from 'vue/compiler-sfc'
import { collections, mergedArticles, historicalEditions, panoramaSeriesSlugs } from '../book.mjs'
import { englishCollections, englishArticleSlugs } from '../book.en.mjs'
import { readingSidebar as buildReadingSidebar } from '../reading-sidebar.mjs'
import { groupTopCategories } from '../.vitepress/theme/reading-directory.mjs'

const collection = id => collections.find(c => c.id === id)
const slugs = c => c.chapters.flatMap(ch => ch.items.map(([slug]) => slug))
const text = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')

test('compiled directory CSS hides only the duplicate control, never its navigation bar', () => {
  const { descriptor } = parse(text('.vitepress/theme/DirectoryMenu.vue'))
  const css = descriptor.styles.map(style => {
    const result = compileStyle({ source: style.content, id: 'data-v-directory-test', scoped: style.scoped })
    assert.deepEqual(result.errors, [])
    return result.code
  }).join('\n')
  assert.match(css, /\.VPNavBar\.has-sidebar\s+\.directory-menu\s*\{\s*display:\s*none/)
  assert.doesNotMatch(css, /\.VPNavBar(?:\.has-sidebar)?\s*\{[^}]*display:\s*none/)
  assert.match(css, /@media\s*\(min-width:\s*960px\)/)
  assert.match(css, /@media\s*\(max-width:\s*767px\)/)
})

test('six module reading keys preserve the canonical identities and bilingual order', () => {
  const modules = collection('modules')
  assert.deepEqual(modules.chapters.map(ch => ch.id), ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'])
  const all = collections.flatMap(slugs)
  assert.equal(new Set(all).size, all.length)
  for (const c of collections) {
    const en = englishCollections.find(e => e.id === c.id)
    assert.deepEqual(slugs(en), slugs(c))
    assert.deepEqual(en.chapters.map(ch => ch.id), c.chapters.map(ch => ch.id))
    for (const ch of en.chapters) assert.ok(ch.title && ch.desc)
  }
  assert.ok(slugs(collection('thinking')).includes('017-prompt-to-answer-six-layer-panorama-v3'))
  assert.ok(slugs(collection('thinking')).includes('025-agent-langfuse-from-trace-to-trustworthy-observability'))
  assert.ok(modules.chapters.find(ch => ch.id === 'l3').related.some(([s]) => s === '025-agent-langfuse-from-trace-to-trustworthy-observability'))
  for (const [old, current] of Object.entries({...mergedArticles, ...historicalEditions})) {
    assert.ok(!all.includes(old))
    assert.ok(all.includes(current))
  }
})

test('finance curation and topic headings stay bilingual without a second article index', () => {
  const selected = path => [...text(path).matchAll(/\/articles\/([a-z0-9-]+)/g)].map(m => m[1]).sort()
  assert.deepEqual(selected('fintech.md'), selected('en/fintech.md'))
  const all = new Set(collections.flatMap(slugs))
  for (const slug of selected('fintech.md')) assert.ok(all.has(slug), slug)
  const topic = text('open-etf-topic.mjs')
  assert.ok(topic.includes('en ? englishCollections : collections'))
  assert.ok(!topic.includes("['Research, reading & computation'"))
})


test('panorama tag curates full-scope essays without a fourth primary class', () => {
  const selected = [
    'financial-agent-from-talk-to-research',
    'agent-spec-driven-development-panorama',
    'ai-coding-quality-panorama',
    'agent-vs-backend-development-panorama',
    '017-prompt-to-answer-six-layer-panorama-v3',
    'agent-task-session-run-worker-schedule',
    'financial-agent-system-panorama',
    'one-report-nine-architecture-judgments',
    'agent-context-governance-principles',
    'agent-context-governance-actions',
    '025-agent-langfuse-from-trace-to-trustworthy-observability',
    'honest-agent-evaluation',
    'fundlix-credential-lifecycle-panorama',
    'fundlix-data-source-to-report-panorama',
    'fundlix-eval-release-evidence-panorama',
    'fundlix-operations-panorama',
    'agent-subagent-context-specialization',
    'agent-long-horizon-research-panorama',
    'vertical-financial-agent-principles-panorama',
    'etf-agent-framework-comparison-panorama',
    'agent-knowledge-retrieval-end-to-end',
    'agent-client-interaction-panorama',
    'agent-independent-evolution-panorama',
    'agent-from-four-to-six-layers',
    'private-to-open-agent-rebuild-retrospective'
  ]
  assert.deepEqual([...panoramaSeriesSlugs], selected)
  const all = collections.flatMap(slugs)
  assert.equal(collections.length, 4)
  assert.equal(new Set(all).size, all.length)
  assert.equal(new Set(panoramaSeriesSlugs).size, panoramaSeriesSlugs.length)
  for (const slug of selected) {
    assert.equal(all.filter(value => value === slug).length, 1, 'No duplicate canonical classification: ' + slug)
    assert.ok(englishArticleSlugs.includes(slug), 'Bilingual panorama essay missing: ' + slug)
    assert.ok(text('articles/' + slug + '.md').length > 1000, slug)
    assert.ok(text('en/articles/' + slug + '.md').length > 1000, slug)
  }
  for (const file of ['panorama.md', 'en/panorama.md']) {
    const page = text(file)
    assert.ok(page.includes('<PanoramaSeries />'), 'Tag cards must use the reviewed single tag registry: ' + file)
    assert.ok(page.length > 350, 'Tag landing should be a useful standalone guide: ' + file)
  }
  const config = text('.vitepress/config.mts')
  assert.ok(config.includes("{ text: '全景', link: '/panorama' }"))
  assert.ok(config.includes("{ text: 'Panorama', link: '/en/panorama' }"))
  const home = text('.vitepress/theme/HomeOverview.vue')
  assert.ok(home.includes("tagData.definitions"))
  assert.ok(text("article-tags.mjs").includes("path: 'panorama'"))
  const theme = text('.vitepress/theme/index.ts')
  assert.ok(theme.includes("app.component('PanoramaSeries', PanoramaSeries)"))
  assert.ok(theme.includes('h(ArticleContext)'))
  assert.ok(text('.vitepress/theme/ArticleContext.vue').includes('<ArticleTopicTags />'))
  assert.ok(text('.vitepress/theme/ArticleTopicTags.vue').includes('article-tags.data'))
  assert.ok(text('.vitepress/theme/PanoramaSeries.vue').includes('panoramaSeriesSlugs'))
})

test('context panorama pair retains bilingual illustrations and peer navigation', () => {
  for (const [slug, count] of [['agent-context-governance-principles', 7], ['agent-context-governance-actions', 9]]) {
    assert.ok(slugs(collection('thinking')).includes(slug))
    for (const lang of ['', 'en/']) {
      const source = text(lang + 'articles/' + slug + '.md')
      const figures = [...source.matchAll(/!\[[^\]]+\]\(([^)]+\.svg)\)/g)]
      assert.equal(figures.length, count, lang + slug)
      const expected = lang ? '../../visuals/en/' + slug + '/' : '../visuals/' + slug + '/'
      for (const [, path] of figures) assert.ok(path.startsWith(expected), path)
      assert.ok(source.includes('/' + lang + 'panorama'))
      for (const peer of ['agent-context-governance-principles', 'agent-context-governance-actions']) {
        assert.ok(source.includes('/' + lang + 'articles/' + peer))
      }
    }
  }
})

test('one bilingual directory shares canonical order, collapsed groups and retired preview routes', async () => {
  const { runInNewContext } = await import('node:vm')
  const { englishArticlePath } = await import('../book.en.mjs')
  const { openEtfSidebar } = await import('../open-etf-sidebar.mjs')
  const { projectRepo } = await import('../open-etf-topic.mjs')
  const { canonicalUrl, filterSitemapItems, READER_LANGUAGES } = await import('../seo-routes.mjs')
  const source = text('.vitepress/config.mts').replace(/^import .*$/gm, '')
    .replace('export default defineConfig(', 'globalThis.config = defineConfig(')
    .replaceAll('import.meta.url', JSON.stringify(import.meta.url))
  const context = { buildReadingSidebar, collections, englishCollections, englishArticlePath, openEtfSidebar, projectRepo, defineConfig: value => value,
    SITE_URL: '', READER_LANGUAGES, filterSitemapItems, socialHead: () => [] }
  runInNewContext(source, context)
  const flatten = items => items.flatMap(item => item.items ? flatten(item.items) : [item.link])
  for (const [locale, theme] of [['', context.config.themeConfig], ['en/', context.config.locales.en.themeConfig]]) {
    const sidebar = theme.sidebar['/' + locale]
    const directorySource = text('.vitepress/theme/ReadingDirectory.vue')
    const selection = directorySource.match(/const sidebar = (.+)/)[1]
    const selectedDirectory = runInNewContext(selection, { configured: theme.sidebar, en: Boolean(locale) })
    assert.equal(selectedDirectory, sidebar, 'Full directory retains locale fallback despite topic sidebar override')
    assert.equal(runInNewContext(selection, { configured: sidebar, en: Boolean(locale) }), sidebar, 'Legacy arrays still work')
    assert.deepEqual(theme.sidebar['/' + locale + 'open-etf-agent'], openEtfSidebar(locale ? 'en' : 'zh'))
    assert.deepEqual(Object.keys(theme.sidebar), ['/' + locale + 'open-etf-agent', '/' + locale])
    assert.equal(theme.nav.length, 3, 'Top navigation retains catalogue and About before the localized product link')
    assert.equal(theme.nav[0].text, locale ? 'All articles' : '全部文章')
    assert.equal(theme.nav[0].link, '/' + locale + 'catalog')
    assert.equal(theme.nav[1].text, 'About')
    assert.equal(theme.nav[1].link, '/about')
    assert.equal(theme.nav[2].text, 'Fundlix')
    assert.equal(theme.nav[2].link, 'https://hpoenixf.com/fundlix/' + (locale ? '' : 'zh-CN/'))
    assert.equal(sidebar[0].link, '/' + locale + 'catalog')
    assert.equal(sidebar.at(-1).link, projectRepo)
    const beforeProjection = JSON.stringify(sidebar)
    const categories = locale ? englishCollections : collections
    const label = locale ? 'Article categories' : '文章分类'
    const top = groupTopCategories(sidebar, categories.map(c => c.title), label)
    assert.equal(JSON.stringify(sidebar), beforeProjection, 'Sidebar projection must not mutate the independent categories')
    assert.equal(top[0].link, '/' + locale + 'catalog')
    assert.equal(top[1].text, label)
    assert.deepEqual(Array.from(top[1].items, item => item.text), categories.map(c => c.title))
    assert.equal(top.filter(item => item.text === label).length, 1)
    assert.equal(top.length, sidebar.length - categories.length + 1)
    assert.equal(top.at(-1).link, sidebar.at(-1).link)
    assert.deepEqual(flatten(top), flatten(sidebar), 'All links and their order remain canonical')
    assert.equal(top[2], sidebar[1 + categories.length], 'Tag topics remain a separate top-level group')
    assert.equal(top[3], sidebar[2 + categories.length], 'Independent pages remain a separate top-level group')
    const groups = sidebar.filter(item => item.items)
    const checkCollapsed = items => items.forEach(item => { if (item.items) { assert.equal(item.collapsed, true); checkCollapsed(item.items) } })
    checkCollapsed(groups)
    const articleLinks = flatten(sidebar).filter(path => /\/articles\//.test(path))
    assert.equal(articleLinks.length, collections.flatMap(slugs).length + collections.flatMap(c => c.chapters.flatMap(ch => ch.related || [])).length)
    assert.equal(new Set(articleLinks).size, collections.flatMap(slugs).length)
    for (const group of groups.filter(g => categories.some(c => c.title === g.text))) {
      for (const chapter of group.items) {
        const links = flatten(chapter.items)
        assert.equal(new Set(links).size, links.length, 'No duplicate within a chapter')
      }
    }
    for (const path of ['fintech', 'panorama', 'open-etf-agent', 'gallery']) assert.ok(flatten(sidebar).includes('/' + locale + path))
    assert.ok(!flatten(sidebar).some(path => /\/(roadmap|principles|architecture)$/.test(path)))
    const retired = text(locale + 'roadmap.md')
    assert.ok(retired.includes('0;url=https://hpoenixf.com/fundlix-article/' + locale + 'catalog'))
    assert.ok(retired.includes('search: false'))
    assert.equal(canonicalUrl(locale + 'roadmap.md'), 'https://hpoenixf.com/fundlix-article/' + locale + 'catalog')
  }
  assert.equal(filterSitemapItems([{ url: 'roadmap' }, { url: 'en/roadmap' }, { url: 'catalog' }]).length, 1)
  assert.ok(text('.vitepress/theme/ChapterCatalog.vue').includes('withBase(categoryFor(collection.id))'))
  assert.ok(text('.vitepress/theme/index.ts').includes("'nav-screen-content-before': () => h(ReadingDirectory)"))
  assert.ok(text('.vitepress/theme/ReadingDirectory.vue').includes('theme.value.sidebar'))
  for (const file of ['catalog.md', 'en/catalog.md']) assert.ok(!/\]\([^)]*(?:\/principles|principles\.md)/.test(text(file)))
  assert.ok(!text('.vitepress/theme/index.ts').includes('h(PrinciplesLink'))
  assert.ok(!/href: ['"]\/(?:en\/)?roadmap['"]/.test(text('.vitepress/theme/HomeOverview.vue')))
})

test('homepage visual layer is scoped, responsive and preserves accessible controls', () => {
  const css = text('.vitepress/theme/home-layout.css')
  const compiled = compileStyle({ source: css, filename: 'home-layout.css', id: 'home-layout', scoped: false })
  assert.deepEqual(compiled.errors, [])
  assert.ok(text('.vitepress/theme/index.ts').indexOf("import './home-layout.css'") > text('.vitepress/theme/index.ts').indexOf("import './custom.css'"))
  for (const rule of compiled.code.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (rule[1].trim().startsWith('@')) continue
    assert.ok(rule[1].trim().split(',').every(selector => selector.trim().startsWith('.VPHome')), rule[1])
  }
  assert.match(css, /max-width: 1040px/)
  assert.match(css, /max-width: 760px/)
  assert.match(css, /@media \(max-width: 767px\)/)
  assert.match(css, /font-size: 32px/)
  const navigation = text('.vitepress/theme/navigation-layout.css')
  assert.match(navigation, /@media \(max-width: 360px\)/)
  assert.match(navigation, /\.VPNavBar \.container > \.title \{ flex-shrink: 1; min-width: 0;/)
  assert.match(navigation, /\.VPNavBarTitle \.title > span \{ white-space: normal;/)
  assert.match(css, /min-height: 48px/)
  assert.match(css, /min-height: 44px/)
  assert.match(css, /focus-visible/)
  assert.match(css, /outline: 2px solid/)
  const visibleContentCss = css.replace(/\.VPHome \.VPHero\.has-image \.image-bg\s*\{[^}]*\}/g, '')
  assert.match(css, /\.VPHome \.VPHero\.has-image \.image-bg\s*\{[^}]*display:\s*none/)
  assert.ok(!/display:\s*none|visibility:\s*hidden/.test(visibleContentCss), 'Only the unused decorative hero glow may be hidden; navigation, content and controls must remain visible')
  for (const rule of compiled.code.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (/position:\s*(fixed|absolute)/.test(rule[2])) {
      assert.equal(rule[1].trim(), '.VPHome .VPHero .home-reading-menu__links', 'Only the reading dropdown floats')
    }
  }
})

test('homepage menu colors and focus outrank the component scoped styles', () => {
  const { descriptor } = parse(text('.vitepress/theme/HomeReadingMenu.vue'))
  const old = compileStyle({ source: descriptor.styles[0].content, id: 'data-v-menu', scoped: true }).code
  const css = text('.vitepress/theme/home-layout.css')
  // Attribute selectors added by Vue must count: the old focus has three class-level selectors.
  assert.match(old, /\.home-reading-actions a\[data-v-menu\]:focus-visible/)
  for (const selector of [
    '.VPHome .VPHero .home-reading-actions a:focus-visible',
    '.VPHome .VPHero .home-reading-menu summary:focus-visible',
    '.VPHome .VPHero .home-reading-menu small',
    '.VPHome .VPHero .home-reading-menu__links a',
    '.VPHome .vp-doc .recent-heading h2'
  ]) assert.ok(css.includes(selector), selector)
  assert.ok(!css.includes('#d9efbd') && !css.includes('#c8dbd0'), 'No light-on-light menu colors')
})

test('desktop About stays visible while compact navigation has only one menu trigger', () => {
  const css = text('.vitepress/theme/navigation-layout.css')
  const compiled = compileStyle({ source: css, filename: 'navigation-layout.css', id: 'navigation-layout', scoped: false })
  assert.deepEqual(compiled.errors, [])
  assert.ok(text('.vitepress/theme/index.ts').includes("import './navigation-layout.css'"))
  const desktop = css.slice(css.indexOf('@media (min-width: 960px)'), css.indexOf('@media (max-width: 959px)'))
  const compact = css.slice(css.indexOf('@media (max-width: 959px)'))
  assert.match(desktop, /\.VPNavBar \.VPNavBarMenu \{ display: flex !important;/)
  assert.match(desktop, /\.VPNavBar \.VPNavBarHamburger \{ display: none !important;/)
  assert.match(compact, /\.VPNavBar \.VPNavBarHamburger \{ display: flex !important;/)
  assert.match(compact, /\.VPNavBar \.directory-menu \{ display: none;/)
  assert.ok(!/\.VPNavBar(?:\.has-sidebar)?\s*\{[^}]*display:\s*none/.test(css))
  assert.match(css, /min-width: 44px; min-height: 44px;/)
})


test('every panorama card server-renders with authored bilingual copy and canonical links', async () => {
  const { compileScript } = await import('vue/compiler-sfc')
  const { build } = await import('esbuild')
  const { createSSRApp } = await import('vue')
  const { renderToString } = await import('@vue/server-renderer')
  const { mkdirSync, writeFileSync } = await import('node:fs')
  const { resolve } = await import('node:path')
  const { pathToFileURL } = await import('node:url')
  const { englishArticlePath } = await import('../book.en.mjs')
  const { descriptor } = parse(text('.vitepress/theme/PanoramaSeries.vue'))
  const compiled = compileScript(descriptor, { id: 'panorama-render-test', inlineTemplate: true }).content
  const bundle = await build({
    stdin: { contents: compiled, loader: 'ts', resolveDir: resolve('.vitepress/theme') },
    bundle: true, write: false, platform: 'node', format: 'esm', external: ['vue'],
    plugins: [{ name: 'panorama-language-fixture', setup(builder) {
      builder.onResolve({ filter: /^vitepress$/ }, args => ({ path: args.path, namespace: 'panorama-test' }))
      builder.onLoad({ filter: /.*/, namespace: 'panorama-test' }, () => ({
        contents: 'export const useData = () => ({ lang: { value: globalThis.__panoramaTestLanguage } }); export const withBase = p => "/fundlix-article" + p;'
      }))
    } }]
  })
  mkdirSync(resolve('.vitepress/cache'), { recursive: true })
  const modulePath = resolve('.vitepress/cache/panorama-render-fixture.mjs')
  writeFileSync(modulePath, bundle.outputFiles[0].text)
  const Component = (await import(pathToFileURL(modulePath))).default
  try {
    for (const english of [false, true]) {
      globalThis.__panoramaTestLanguage = english ? 'en-US' : 'zh-CN'
      const html = await renderToString(createSSRApp(Component))
      assert.equal((html.match(/class="panorama-series-card"/g) || []).length, panoramaSeriesSlugs.length)
      for (const slug of panoramaSeriesSlugs) {
        const href = english ? englishArticlePath(slug) : '/articles/' + slug
        assert.ok(html.includes('href="/fundlix-article' + href + '"'), slug)
      }
      assert.doesNotMatch(html, /undefined|null|<p><\/p>|<h2><a[^>]*><\/a><\/h2>/)
      assert.match(html, english ? /SYSTEM RUNTIME/ : /系统运行全景/)
      assert.match(html, english ? /SPEC-DRIVEN DEVELOPMENT/ : /Spec 研发全景/)
      assert.match(html, english ? /EXECUTION IDENTITY/ : /运行身份全景/)
      for (const slug of ["026-agent-spec-evidence-workflow", "agent-trust-from-claims-to-commitments", "agent-fragility-and-antifragility", "ai-citations-do-not-prove-reliability"]) {
        assert.ok(!html.includes('/articles/' + slug + '"'), 'Focused essay must not return as a panorama card: ' + slug)
      }
      for (const slug of ["agent-spec-driven-development-panorama", "025-agent-langfuse-from-trace-to-trustworthy-observability", "honest-agent-evaluation", "agent-subagent-context-specialization"]) {
        assert.ok(html.includes('/articles/' + slug + '"'), 'Complete engineering panorama must remain: ' + slug)
      }
    }
  } finally {
    delete globalThis.__panoramaTestLanguage
  }
})

test('only module essays occupy layers; cross-module topics retain curated associations', () => {
  // Taxonomy identities are stable; article totals grow when new essays are added.
  assert.deepEqual(collections.map(c => c.id), ['modules', 'thinking', 'engineering', 'application'])
  assert.deepEqual(collection('modules').chapters.map(ch => ch.id), ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'])
  for (const c of collections) for (const ch of c.chapters) {
    const ids = [...ch.items, ...(ch.related || [])].map(([slug]) => slug)
    assert.equal(new Set(ids).size, ids.length)
  }
  for (const slug of ['open-etf-agent-report-review-workshop', 'agent-expert-subagent-review-judge', 'agent-task-session-run-worker-schedule']) {
    assert.ok(slugs(collection('thinking')).includes(slug))
    assert.ok(!slugs(collection('modules')).includes(slug))
  }
  const panorama = 'agent-subagent-context-specialization'
  assert.ok(slugs(collection('thinking')).includes(panorama))
  assert.ok(!slugs(collection('modules')).includes(panorama))
  const registry = JSON.parse(text('visuals/owner-architecture/owner-articles.json'))
  for (const id of ['A03', 'A05', 'A23']) assert.ok(registry.owners[id].related.includes('agent-deep-research-resource-and-delivery'))
  for (const id of ['A05', 'A06', 'A07', 'A11', 'A14', 'A24', 'B01']) {
    assert.equal(registry.owners[id].primary, undefined, id + ' must not claim a dedicated essay')
    assert.ok(registry.owners[id].related.length)
  }
  assert.equal(registry.owners.A16.primary, 'tool-results-outside-model-context')
})

test('derived Owner links are repeatable without changing Owner text, layers or geometry', async () => {
  const { syncOwnerLinks } = await import('./sync-panorama-owner-links.mjs')
  for (const lang of ['zh', 'en']) {
    const path = (lang === 'en' ? 'en/' : '') + 'articles/017-prompt-to-answer-six-layer-panorama-v3.md'
    const svg = 'visuals/017-prompt-to-answer-six-layer-panorama/diagrams/v3-owner-map-' + lang + '.svg'
    assert.equal(syncOwnerLinks(text(path), lang), text(path))
    assert.equal(syncOwnerLinks(text(svg), lang, true), text(svg))
  }
})


test('Owner dialog distinguishes dedicated module essays from related reading and explicit gaps', () => {
  const html = text('visuals/owner-architecture/index.html')
  assert.ok(html.includes('模块专文'))
  assert.ok(html.includes('暂无模块专文'))
  assert.ok(html.includes('相关文章'))
  assert.ok(!html.includes('专题文章'))
})


test('sidebar groups fit actual available width and long bilingual labels wrap', () => {
  const css = text('.vitepress/theme/custom.css')
  assert.match(css, /\.VPSidebar \.group \{ width: 100%; \}/)
  assert.match(css, /\.VPSidebar \.VPSidebarItem \.text \{ min-width: 0; \}/)
  assert.match(css, /\.VPSidebar \.VPSidebarItem \.text \{ overflow-wrap: anywhere; \}/)
})

test('execution identity panorama keeps its learning route, localized figures and legacy anchors', async () => {
  const { learningPathSlugs } = await import('../book.mjs')
  const { englishTitles } = await import('../book.en.mjs')
  const slug = 'agent-task-session-run-worker-schedule'
  assert.ok(learningPathSlugs.includes(slug))
  assert.ok(slugs(collection('thinking')).includes(slug))
  assert.ok(panoramaSeriesSlugs.includes(slug))
  const names = ['01-conversation.svg', '02-model-loop.svg', '03-attempts.svg', '04-human-reply.svg', '05-relationship-map.svg']
  const legacy = {
    '': [
      '任务、会话、run、worker、schedule-agent-到底在继续哪件事',
      '一、同一件研究-可以有不止一次运行',
      '回答完成后再追问-同一对话-多个-run',
      '原研究等待你回答-多轮问答-同一个-run',
      '一次-run-内-还可以调用模型和工具很多次',
      '二、session-保存关联-不保证-模型记得一切',
      '三、换了-worker-不应该换掉承诺',
      '四、schedule-保存约定-不替你研究',
      '五、明天的-继续-先回答一个选择题',
      '六、不必把五个名词都做成五个模块'
    ],
    'en/': [
      'task-session-run-worker-schedule-what-is-an-agent-actually-continuing',
      '_1-one-research-task-can-involve-more-than-one-run',
      'following-up-after-a-completed-answer-one-conversation-several-runs',
      'waiting-for-your-answer-several-exchanges-the-same-run',
      'one-run-can-call-the-model-and-tools-many-times',
      '_2-a-session-preserves-associations-not-perfect-model-memory',
      '_3-replacing-a-worker-must-not-replace-the-original-commitments',
      '_4-a-schedule-preserves-an-agreement-not-the-research-itself',
      '_5-before-continuing-tomorrow-make-a-choice',
      '_6-five-names-do-not-require-five-modules'
    ]
  }
  for (const lang of ['', 'en/']) {
    const source = text(lang + 'articles/' + slug + '.md')
    const title = lang ? englishTitles[slug] : collections.flatMap(c => c.chapters.flatMap(ch => ch.items)).find(([id]) => id === slug)[1]
    assert.ok(source.includes('# ' + title + '\n'))
    assert.ok(source.includes('<LearningPathNav />'))
    assert.ok(source.includes('<!-- introductory-series-links:start -->'))
    assert.ok(source.includes('conversation-context-memory-checkpoints.md'))
    assert.ok(source.includes('open-etf-agent-v010-system-design.md'))
    assert.ok(text(lang + 'panorama.md').includes('/' + lang + 'articles/' + slug))
    assert.doesNotMatch(source, /```mermaid|<Mermaid\b/i)
    const figures = [...source.matchAll(/!\[[^\]]+\]\(([^)]+\.svg)\)/g)].map(match => match[1])
    const prefix = lang ? '../../visuals/en/run-identity/' : '../visuals/run-identity/'
    assert.deepEqual(figures, names.map(name => prefix + name))
    for (const path of figures) assert.ok(source.includes(')](' + path + ')'), 'Full-size figure link: ' + path)
    for (const name of names) {
      const svg = text('visuals/' + (lang ? 'en/' : '') + 'run-identity/' + name)
      assert.match(svg, /role="img"/)
      assert.match(svg, /aria-labelledby="title desc"/)
      assert.match(svg, /<title id="title">[^<]+<\/title>/)
      assert.doesNotMatch(svg, /<script\b|<foreignObject\b/i)
    }
    const ids = [...source.matchAll(/<span id="([^"]+)"><\/span>/g)].map(match => match[1])
    assert.equal(new Set(ids).size, ids.length, 'Compatibility anchors must be unique')
    for (const id of legacy[lang]) assert.ok(ids.includes(id), 'Missing old heading: ' + id)
    for (const old of ['01-chat-and-runs.svg', '02-one-run-human-reply.svg', '03-worker-and-schedule.svg']) {
      assert.match(text('visuals/' + (lang ? 'en/' : '') + 'continuity-scenes/' + old), /<svg\b/)
    }
  }
})

test('application engineering has one canonical identity and complete bilingual essays', () => {
  const app = collection('application')
  const expected = ["agent-app-deployment-recovery","agent-app-durable-job-queue","agent-app-database-readiness","agent-app-compose-first-deployment","agent-app-connection-diagnostics","agent-app-fixed-preview-release","fundlix-operations-panorama","github-actions-release-costs","async-eval-without-idle-runners","release-eval-second-candidate","who-upgrades-the-deployment-receiver","github-issue-start-service-receipt","recover-web-worker-without-duplicate-jobs","agent-postgres-locks-and-async-boundaries","agent-app-postgres-cold-restore","agent-app-lark-notifications","agent-app-wecom-notifications","agent-app-image-generation","agent-app-email-delivery","agent-app-lark-identity-subscriptions","agent-app-transactional-notification-outbox","agent-app-image-partial-recovery","agent-app-identity-provider-migration","fundlix-credential-lifecycle-panorama","agent-app-password-recovery","agent-app-versioned-ai-writeback"]
  assert.deepEqual(slugs(app), expected)
  for (const slug of expected) {
    assert.ok(englishArticleSlugs.includes(slug))
    for (const prefix of ['', 'en/']) {
      const source = text(prefix + 'articles/' + slug + '.md')
      assert.ok(source.length > 1000 && source.includes('readingBrief:'))
      assert.ok(source.includes('application-integration-roadmap'))
    }
  }
})

test('the operations panorama owns both editions and preserves the previous PR guide route', () => {
  const former = 'fundlix-pr-to-production'
  const current = 'fundlix-operations-panorama'
  assert.equal(mergedArticles[former], current)
  assert.ok(!englishArticleSlugs.includes(former))
  for (const prefix of ['', 'en/']) {
    const pointer = text(prefix + 'articles/' + former + '.md')
    assert.ok(pointer.includes("withBase('/" + prefix + "articles/" + current + "')"))
    assert.ok(pointer.includes('window.location.hash'))
    assert.ok(pointer.includes('](' + current + '.md)'))
    const article = text(prefix + 'articles/' + current + '.md')
    const anchors = [...article.matchAll(/<span id="([^"]+)"><\/span>/g)].map(m => m[1])
    assert.equal(new Set(anchors).size, anchors.length)
    assert.ok(anchors.includes(prefix ? '_06-promote-the-same-archive-to-production' : '_06-把同一份正式包推广到生产'))
  }
})
