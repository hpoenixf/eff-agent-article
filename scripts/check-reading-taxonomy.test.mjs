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
  const publication = await import('../publication-profile.mjs')
  const context = { ...publication, buildReadingSidebar, collections, englishCollections, englishArticlePath, openEtfSidebar, projectRepo, defineConfig: value => value,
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
    assert.deepEqual(theme.sidebar['/' + locale + 'fundlix'], openEtfSidebar(locale ? 'en' : 'zh'))
    assert.deepEqual(Object.keys(theme.sidebar), ['/' + locale + 'fundlix', '/' + locale])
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
    for (const path of ['fintech', 'panorama', 'fundlix', 'gallery']) assert.ok(flatten(sidebar).includes('/' + locale + path))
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
  const expected = ["agent-app-compose-first-deployment","agent-app-durable-job-queue","agent-app-database-readiness","agent-app-fixed-preview-release","fundlix-operations-panorama","github-actions-release-costs","agent-postgres-locks-and-async-boundaries","agent-app-postgres-cold-restore","agent-app-lark-notifications","agent-app-image-generation","agent-app-email-delivery","agent-app-transactional-notification-outbox","agent-app-identity-provider-migration","fundlix-credential-lifecycle-panorama","agent-app-versioned-ai-writeback"]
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


test('consolidated account, operations and cost readings retain legacy fragments', async () => {
 const {mergedArticles}=await import('../book.mjs');
 const rows={
  "agent-app-password-recovery": {
    "target": "agent-app-identity-provider-migration",
    "zh": [
      "个人-agent-的账户恢复-忘记密码不只是发一封邮件",
      "将恢复入口与发送动作分开",
      "复用成熟的令牌与密码实现",
      "验收应覆盖哪些路径"
    ],
    "en": [
      "account-recovery-for-a-personal-agent-more-than-sending-a-reset-email",
      "separate-recovery-entry-from-sending",
      "reuse-mature-token-and-password-handling",
      "acceptance-paths"
    ]
  },
  "recover-web-worker-without-duplicate-jobs": {
    "target": "agent-app-durable-job-queue",
    "zh": [
      "web-挂了-为什么要让-worker-继续跑",
      "先把「没在运行」分成三种",
      "web-恢复了-先看谁没动",
      "一个进程、一把锁、一条记录",
      "两个地方都写着-已领取",
      "最容易误读的那一秒",
      "换版时断线-先找哪条记录",
      "我会怎样演练"
    ],
    "en": [
      "when-the-web-app-fails-why-keep-the-worker-running",
      "three-reasons-a-service-may-be-down",
      "after-recovery-check-what-stayed-put",
      "one-process-one-lock-one-record",
      "two-different-claims",
      "the-easiest-second-to-misread",
      "a-lost-response-during-an-upgrade",
      "the-drill-i-would-run"
    ]
  },
  "who-upgrades-the-deployment-receiver": {
    "target": "fundlix-operations-panorama",
    "zh": [
      "部署程序也要升级-谁来更新它",
      "把服务器上的两个版本号写在纸上",
      "给维护入口一道足够小的题",
      "怎样证明它真的换过",
      "ops-值得再建一个仓库吗"
    ],
    "en": [
      "who-updates-the-software-that-deploys-your-software",
      "write-down-both-versions",
      "give-the-maintenance-channel-a-small-job",
      "how-to-prove-a-switch",
      "does-ops-deserve-another-repository"
    ]
  },
  "agent-report-cost-attribution": {
    "target": "agent-personal-credits-shadow-accounting",
    "zh": [
      "agent-生成一份报告-到底应该怎么算成本",
      "一、先分清我们在算哪本账",
      "二、一次研究-两份产物-为什么不能各收一遍钱",
      "三、我们先实现的是关联-不是替用户决定分摊",
      "四、未知不是零-供应商报告零也不是总成本为零",
      "五、成本系统坏了-不应把已经交付的报告一起弄坏",
      "六、什么时候才能真正比较-这份报告更便宜",
      "七、留下了调用证据-为什么还是不能直接算出报告总成本",
      "结语-先把身份和口径做对-再争取一个总数",
      "七、e04-留下了调用证据-为什么还是不能直接算出报告总成本",
      "七e04-留下了调用证据为什么还是不能直接算出报告总成本"
    ],
    "en": [
      "what-does-an-agent-generated-report-actually-cost",
      "_1-which-ledger-are-we-discussing",
      "_2-one-investigation-two-artifacts-and-double-counting",
      "_3-we-implemented-association-before-allocation",
      "_4-unknown-is-not-zero-and-reported-zero-is-not-zero-total-cost",
      "_5-a-broken-cost-observer-must-not-break-an-already-saved-report",
      "_6-when-can-we-claim-that-a-report-became-cheaper",
      "_7-why-a-research-evidence-copy-still-cannot-establish-a-report-s-total-cost",
      "conclusion-establish-identity-and-basis-before-insisting-on-a-total",
      "_7-why-an-e04-evidence-copy-still-cannot-establish-a-report-s-total-cost",
      "7-why-an-e04-evidence-copy-still-cannot-establish-a-reports-total-cost"
    ]
  },
  "agent-research-workspace-goal-continuity": {
    "target": "open-etf-agent-research-project-workshop",
    "zh": [
      "为什么-agent-需要-workspace-从一次性对话到长期研究",
      "一、为什么对话历史和-memory-还不够",
      "二、workspace-应该成为独立-module-而不是第二个-agent",
      "三、跨-run-研究的关键-不能把-找到-当成-用过",
      "一个具体例子",
      "四、为什么-workspace-还要保存研究进展",
      "五、长期存在的东西-更需要清楚的生命周期",
      "目标修改不能改写正在执行的研究",
      "归档不等于停止原有-run",
      "删除-workspace-不等于删除研究成果",
      "文件留存也遵守同样原则",
      "六、这套设计实际上验证到了哪里",
      "七、什么时候值得引入-workspace",
      "结语"
    ],
    "en": [
      "why-agents-need-a-workspace-from-one-off-conversations-to-long-term-research",
      "_1-why-aren-t-conversation-history-and-memory-enough",
      "_2-an-independent-module-not-a-second-agent",
      "_3-finding-an-earlier-report-is-not-the-same-as-using-it",
      "a-concrete-example",
      "_4-why-persist-research-progress",
      "_5-long-lived-state-requires-a-clear-lifecycle",
      "changing-a-goal-must-not-rewrite-an-in-flight-run",
      "archiving-is-not-stopping-the-original-run",
      "removing-a-workspace-is-not-deleting-research-results",
      "artifact-retention-follows-the-same-rule",
      "_6-what-has-actually-been-verified",
      "_7-when-is-a-workspace-worth-adding",
      "conclusion"
    ]
  }
};
 for(const [old,row] of Object.entries(rows)){
  assert.equal(mergedArticles[old],row.target);
  for(const [prefix,ids] of [['',row.zh],['en/',row.en]]){
   const page=text(prefix+'articles/'+old+'.md'), receiving=text(prefix+'articles/'+row.target+'.md');
   assert.ok(page.includes('search: false'));
   assert.ok(page.includes(']('+row.target+'.md)'));
   for(const id of ids){assert.ok(page.includes('id="'+id+'"'));assert.ok(receiving.includes('id="'+id+'"'));}
   assert.ok(receiving.includes('https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/'+prefix+'articles/'+old+'.md'));
  }
 }
});


test('consolidated material, review, provider and research readings retain legacy fragments', async () => {
 const {mergedArticles}=await import('../book.mjs');
 const rows={
  "open-etf-agent-material-version-workshop": {
    "target": "agent-research-assets-identity-version-lifecycle",
    "zh": [
      "资料更新以后-让-agent-用新版继续研究-旧报告还能查证",
      "一、先把资料和研究任务分开",
      "二、给上周的任务选定第一版",
      "三、更新资料-再交一份新任务",
      "四、别只看「最新版」-回查两次任务",
      "在工作台里-把选定资料与开始研究分开",
      "带走一个习惯-更新不等于改写"
    ],
    "en": [
      "after-the-source-changes-let-the-agent-use-the-new-version-without-losing-the-evidence-behind-old-reports",
      "_1-separate-research-material-from-the-task",
      "_2-select-version-1-for-last-week-s-task",
      "_3-update-the-material-then-submit-a-new-task",
      "_4-read-back-both-tasks-not-just-the-latest-version",
      "in-the-workspace-choosing-sources-is-not-starting-research",
      "take-this-habit-with-you-updating-does-not-rewrite-history"
    ]
  },
  "open-etf-agent-evidence-and-history-workshop": {
    "target": "open-etf-agent-report-review-workshop",
    "zh": [
      "从能回答到可信任-研究-agent-必须保存结论成立的条件",
      "一、用户需要的是有边界的判断-不是完整感的文字",
      "二、证据是否-可选-由问题决定-不由工具决定",
      "三、真正的降级-是主动缩小自己声称知道的范围",
      "四、历史保存的是当时的认识-不是下一次重新生成的答案",
      "五、用一次练习-把-证据-和-历史-放到同一张验收表",
      "结语-可靠研究不要求没有缺口-而要求缺口不会消失"
    ],
    "en": [
      "from-answers-to-trust-preserve-the-conditions-behind-a-research-claim",
      "_1-users-need-bounded-judgments-not-the-appearance-of-completeness",
      "_2-the-question—not-the-tool—decides-whether-evidence-is-optional",
      "_3-graceful-degradation-must-narrow-the-claim",
      "_4-history-must-preserve-what-was-known-then—not-regenerate-it",
      "_5-turn-evidence-and-history-into-one-acceptance-exercise",
      "conclusion-reliable-research-does-not-eliminate-gaps-it-keeps-them-visible"
    ]
  },
  "agent-provider-failover-without-resetting-the-run": {
    "target": "agent-provider-architecture-and-admission",
    "zh": [
      "模型失败之后-agent-怎么继续-一次故障域感知的安全切换设计",
      "一、首先明确-我们想恢复的是哪一层",
      "二、为什么三条路线-不是一条固定的三级重试链",
      "为什么先采用静态顺序-而不是智能路由",
      "三、什么样的失败事实-才足以改变路线",
      "组状态只负责排除候选-不能直接授予容量",
      "四、为什么不把-fallback-写进-gateway",
      "五、换供应商之前-为什么必须重新检查整个请求",
      "同意接收方-不等于覆盖本次-payload",
      "一个关键例子-前一轮模型生成的内容-还是需要授权的数据",
      "六、任务身份不变-为什么请求身份必须变化",
      "恢复为什么不能直接使用-最新配置",
      "七、已有结果和部分输出-应该怎么保留",
      "八、child-可以继承什么-哪些角色不应该自动继承",
      "九、三个故障场景-决定是否真正值得切换",
      "十、为什么不另建一个万能-router",
      "结语-备选模型可用-不等于这次研究可以切换",
      "当前实现与验证边界"
    ],
    "en": [
      "how-does-an-agent-continue-after-a-model-failure-designing-failure-domain-aware-failover",
      "_1-first-decide-which-layer-needs-recovery",
      "_2-why-are-three-routes-not-simply-a-fixed-three-step-retry-chain",
      "why-start-with-a-static-order-rather-than-intelligent-routing",
      "_3-which-failure-facts-justify-changing-routes",
      "group-observations-eliminate-candidates-they-do-not-grant-capacity",
      "_4-why-not-implement-fallback-inside-the-gateway",
      "_5-why-must-the-entire-request-be-checked-before-changing-providers",
      "recipient-consent-does-not-establish-coverage-of-this-payload",
      "a-key-example-earlier-model-output-is-still-data-that-needs-authorization",
      "_6-why-must-request-identity-change-when-task-identity-stays-the-same",
      "why-can-t-recovery-simply-use-the-latest-configuration",
      "_7-how-should-existing-results-and-partial-output-be-preserved",
      "_8-what-may-a-child-inherit-and-which-roles-should-not-inherit-automatically",
      "_9-three-cases-that-actually-determine-whether-a-switch-helps",
      "_10-why-not-add-a-universal-router",
      "conclusion-an-available-backup-is-not-necessarily-an-eligible-recovery-route",
      "current-implementation-and-verification-scope"
    ]
  },
  "agent-background-research-collaborative-experience": {
    "target": "agent-client-interaction-panorama",
    "zh": [
      "想聊就聊-没收-ai-对话框的中止按钮-一天让你的-agent-支持异步后台深度研究",
      "一、把研究交出去-聊天框就不应该变成进度条",
      "二、用户新说的一句话-到底是在问问题-还是修改研究",
      "三、-已收到调整-和-研究真的采用了调整-不是一回事",
      "四、真正的并发-不是同时出现几个转圈动画",
      "五、一次-取消-差点让整项研究提前收尾",
      "六、交互做成了-不等于每份研究都已经做对",
      "七、最值得复制的-不是后台面板-而是任务关系",
      "延伸阅读与交流"
    ],
    "en": [
      "keep-chatting-taking-the-stop-button-out-of-the-way—adding-async-background-research-to-an-agent-in-a-day",
      "_1-delegated-research-should-not-turn-the-chat-box-into-a-progress-indicator",
      "_2-is-the-next-message-a-new-question-or-a-change-to-existing-research",
      "_3-adjustment-received-is-not-research-adopted-the-adjustment",
      "_4-real-concurrency-is-not-several-spinners-on-the-same-screen",
      "_5-one-cancelled-request-nearly-terminated-the-entire-research",
      "_6-a-better-conversation-experience-is-not-proof-of-better-financial-research",
      "_7-copy-the-task-relationships-not-just-the-background-panel",
      "further-reading-and-discussion"
    ]
  },
  "agent-half-hour-research-engineering-practice": {
    "target": "agent-long-horizon-research-panorama",
    "zh": [
      "让-agent-持续研究半小时-从普通研究到可靠交付的设计",
      "一、超长研究与普通研究-区别在哪里",
      "二、先确定交付物-再搭建整体架构",
      "实施时-先找到三个已有接缝",
      "三、研究循环怎样持续推进-又怎样发现该收尾",
      "把下一步写成可修订的研究问题",
      "新要求到来时-怎样交接正在执行的请求",
      "子代理用于独立问题-主模型保留综合职责",
      "四、用明确预算和收尾预留保护交付机会",
      "实施顺序-先接资源账-再验证收尾",
      "五、管理材料与过程-让长研究保持任务方向",
      "材料外置-保留可以工作的桌面",
      "工作摘要压缩过程-原记录保留事实",
      "六、中断后保住已有工作-避免从头再来",
      "把保存位置和中断出口分别接清楚",
      "同时控制历史处理成本",
      "七、把进度、报告和异常收尾设计成一条交付路径",
      "实施时-给模型看当前正文-再按身份更新",
      "把可选观测从正文提交的等待链中移开",
      "出问题时-系统具体保护什么",
      "八、落地顺序-先跑通回答-再扩大持续研究能力",
      "用版本修订检查研究判断-别只检查数字",
      "让-agent-持续研究半小时-从执行预算到完整报告的工程实践",
      "一、先给研究空间-也给它留下结束的机会",
      "探索额度不能吃掉成稿机会",
      "批准升档之后-正在运行的循环也得用上它",
      "三、把结果搬出上下文以后-仍要留够工作的桌面",
      "一次压得太小的尝试",
      "四、摘要要真正接到后续工作中",
      "给摘要机会-再检查真实收益",
      "怎样确认它真的起作用",
      "五、让长任务继续围绕同一个问题工作",
      "二、研究越长-服务自身的计算也会累积",
      "六、研究能持续了-报告还需要收敛",
      "更正要回到原章节",
      "临近边界时-结束也属于研究工作",
      "七、给自己的-agent-增加长研究能力-先观察什么"
    ],
    "en": [
      "designing-half-hour-agent-research-from-ordinary-research-to-reliable-delivery",
      "_1-what-changes-from-ordinary-to-long-running-research",
      "_2-define-the-deliverable-then-assemble-the-architecture",
      "begin-with-three-existing-integration-seams",
      "_3-how-does-the-loop-advance—and-recognize-an-opportunity-to-finish",
      "represent-next-steps-as-revisable-research-questions",
      "hand-off-a-new-requirement-while-a-request-is-running",
      "delegate-independent-questions-retain-synthesis-in-the-main-model",
      "_4-protect-delivery-with-explicit-budgets-and-finalization-reserves",
      "integrate-accounting-first-then-exercise-finalization",
      "_5-manage-material-and-process-history-to-preserve-direction",
      "externalize-material-without-emptying-the-working-desk",
      "summarize-the-process-preserve-original-facts",
      "_6-preserve-work-across-interruptions",
      "connect-save-boundaries-and-interruption-exits-separately",
      "keep-history-processing-affordable",
      "_7-connect-progress-reports-and-limited-finalization",
      "show-current-text-to-the-model-then-revise-by-identity",
      "keep-optional-observation-off-the-answer-commit-wait-chain",
      "what-does-the-system-protect-when-something-goes-wrong",
      "_8-implement-the-answer-path-first-then-extend-sustained-research",
      "check-revised-reasoning-not-only-revised-numbers",
      "engineering-half-hour-agent-research-from-execution-budgets-to-a-complete-report",
      "_1-give-research-room-to-work—and-room-to-finish",
      "exploration-must-leave-an-opportunity-to-write",
      "a-running-loop-must-actually-adopt-an-approved-upgrade",
      "_3-externalize-results-without-emptying-the-working-desk",
      "an-attempt-that-made-the-working-set-too-small",
      "_4-a-summary-must-reach-the-subsequent-work",
      "allow-a-possible-improvement-then-measure-the-actual-one",
      "how-do-we-know-it-was-used",
      "_5-keep-the-extended-task-working-on-the-same-question",
      "_2-longer-research-also-accumulates-service-side-computation",
      "_6-sustained-research-still-needs-a-coherent-report",
      "apply-corrections-to-the-section-they-change",
      "finishing-is-part-of-the-research",
      "_7-what-should-you-inspect-in-your-own-agent-first"
    ]
  }
};
 for(const [old,row] of Object.entries(rows)){
  assert.equal(mergedArticles[old],row.target);
  for(const [prefix,ids] of [['',row.zh],['en/',row.en]]){
   const page=text(prefix+'articles/'+old+'.md'), receiving=text(prefix+'articles/'+row.target+'.md');
   assert.ok(page.includes('search: false'));
   assert.ok(page.includes(']('+row.target+'.md)'));
   for(const id of ids){assert.ok(page.includes('id="'+id+'"'));assert.ok(receiving.includes('id="'+id+'"'));}
   assert.ok(receiving.includes('https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/'+prefix+'articles/'+old+'.md'));
  }
 }
});


test('consolidated release, engineering and lifecycle readings retain legacy fragments', async () => {
 const {mergedArticles}=await import('../book.mjs');
 const rows={
  "release-eval-second-candidate": {
    "target": "fundlix-eval-release-evidence-panorama",
    "zh": [
      "从-8-10-到-10-10-同一个版本为什么保留两份成绩",
      "先亲自答一次",
      "精确字符串也有它的位置",
      "版本号可以相同-两次考试要分开"
    ],
    "en": [
      "from-8-10-to-10-10-why-one-release-keeps-both-scores",
      "try-answering-first",
      "where-exact-strings-belong",
      "one-version-two-separate-examinations"
    ]
  },
  "agent-runtime-refactor-one-day-blocked": {
    "target": "agent-refactor-with-stable-contracts",
    "zh": [
      "一个-subagent-改动-为什么拖住了我们整整一天",
      "一条规则-为什么会散落在多个模块",
      "共享状态让文件边界失效",
      "旧兼容承诺会悄悄变成永久负担",
      "测试也会继承已经过期的契约",
      "并行能力取决于边界-而不只是人数",
      "把问题留在该由谁解决的地方",
      "延伸阅读"
    ],
    "en": [
      "why-did-one-subagent-change-hold-up-our-work-for-an-entire-day",
      "why-did-one-rule-spread-across-modules",
      "shared-state-defeats-file-boundaries",
      "old-compatibility-promises-quietly-become-permanent-costs",
      "tests-inherit-obsolete-contracts-too",
      "parallel-work-depends-on-boundaries-not-just-headcount",
      "leave-each-problem-with-the-right-owner",
      "further-reading"
    ]
  },
  "agent-weekly-review-staged-delivery": {
    "target": "032-ai-development-from-bug-loop-to-task-convergence",
    "zh": [
      "做了一整晚-周报还停在外围-我们为什么把一个大-spec-拆成三期",
      "一、我们原本只是想让-agent-写一份周报",
      "二、一个晚上过去了-我们还在完善外围能力",
      "三、真正改变方向的-是重新定义第一份结果",
      "四、html-又让我们发现-有些能力根本不该属于周报",
      "五、一期、二期、三期-最后到底怎样划分",
      "六、拆分之后-交付终于有了可证明的结果",
      "七、怎样防止下一个大-spec-再次陷入这种困境",
      "第一-设计阶段必须先说清第一份交付物",
      "第二-允许完整设计-但不允许提前实施所有阶段",
      "第三-真正按阶段维护任务和验收-不只是给清单加标签",
      "第四-把-是否值得新增机制-放回原有设计评审",
      "第五-验收沿真实交付路径-证据足够就停止扩大范围",
      "这一套方法什么时候启动",
      "八、最后-我们改变了对完整设计的理解",
      "延伸阅读与交流"
    ],
    "en": [
      "we-spent-an-entire-evening-on-a-weekly-report—why-was-the-first-deliverable-still-missing",
      "_1-we-only-wanted-the-agent-to-write-a-weekly-review",
      "_2-an-evening-later-we-were-still-building-the-periphery",
      "_3-the-turning-point-was-redefining-the-first-result",
      "_4-html-revealed-that-some-capabilities-did-not-belong-to-weekly-reviews",
      "_5-what-did-the-three-phases-actually-deliver",
      "_6-after-the-split-delivery-became-something-we-could-demonstrate",
      "_7-how-we-tried-to-prevent-the-next-oversized-spec",
      "first-define-the-first-deliverable-during-design",
      "second-design-broadly-but-do-not-implement-every-phase-early",
      "third-give-each-phase-a-real-task-queue-and-acceptance-boundary",
      "fourth-review-whether-a-new-mechanism-is-needed-at-all",
      "fifth-verify-the-real-delivery-path-and-stop-when-the-question-is-answered",
      "when-should-this-approach-be-used",
      "_8-what-changed-in-our-idea-of-a-complete-design",
      "further-reading"
    ]
  },
  "agent-disconnect-is-not-crash-recovery-contract": {
    "target": "agent-checkpoint-ownership-and-recovery",
    "zh": [
      "断线不是崩溃-为什么-agent-不必恢复原来的执行图",
      "一、先问清哪一种连接断了",
      "二、旧方案当时为什么合理-现在为何愿意后退",
      "三、取消旧图重建-不能取消原效果",
      "四、短期继续研究-继承材料-不继承执行权",
      "五、保留受限唤醒-不要一刀切关掉恢复",
      "六、把验收从-能重建图-改为-没有丢失该保留的事实",
      "结语-恢复最重要的是保持事实-不是维持幻觉",
      "延伸阅读"
    ],
    "en": [
      "a-disconnected-browser-is-not-a-crashed-agent-why-recovery-need-not-rebuild-the-execution-graph",
      "_1-which-connection-actually-disconnected",
      "_2-why-the-older-recovery-design-was-reasonable—and-why-we-reduced-the-promise",
      "_3-stop-rebuilding-the-graph-not-preserving-its-effects",
      "_4-continue-the-research-by-reusing-evidence-not-execution-authority",
      "_5-keep-legitimate-wakes-instead-of-deleting-every-checkpoint",
      "_6-verify-preserved-facts-not-the-appearance-of-a-reconstructed-graph",
      "conclusion-preserve-truth-not-the-illusion-of-continuous-execution",
      "further-reading"
    ]
  },
  "agent-three-host-lifecycle-architecture": {
    "target": "fundlix-operations-panorama",
    "zh": [
      "把-agent-拆成三个进程-究竟换来了什么-从单体-runtime-到独立宿主",
      "一、先算清收益-不是更快-而是可以分别停、分别继续",
      "产品服务维护时-已确认的后台研究仍能完成",
      "product-出现故障时-普通研究和已保存成果可以保持独立",
      "交互优先级变得可定义-也可验证",
      "二、为什么恰好三个-而不是把每个模块都做成服务",
      "三、沿一次定时研究-看它怎样完整跨过三个宿主",
      "四、第一道架构关-前台排队-为什么后台-run-仍然能先创建",
      "五、第二道架构关-旧-worker-掉线后-新-worker-凭什么接管",
      "六、第三道架构关-product-端口还在-为什么请求可能发错进程",
      "七、成本、边界和采用条件-什么情况下不该拆",
      "结语-真正拆开的-是运行生命周期",
      "延伸阅读"
    ],
    "en": [
      "why-split-an-agent-into-three-processes-independent-lifecycles-without-splitting-business-truth",
      "_1-what-actually-improved-independence-not-a-benchmark-speedup",
      "maintenance-of-product-services-no-longer-inherently-interrupts-accepted-research",
      "a-product-failure-need-not-make-ordinary-research-unavailable",
      "foreground-work-obtains-an-enforceable-narrow-priority-rule",
      "_2-why-three-hosts-rather-than-a-microservice-per-module",
      "_3-follow-one-confirmed-research-schedule-end-to-end",
      "_4-challenge-one-why-did-a-queued-foreground-request-lose-to-a-new-background-run",
      "_5-challenge-two-when-a-worker-disappears-what-allows-takeover",
      "_6-challenge-three-a-product-port-can-listen-after-the-original-product-is-gone",
      "_7-costs-and-decision-criteria-when-should-an-agent-stay-in-one-process",
      "conclusion-separate-lifetimes-not-sources-of-truth",
      "further-reading"
    ]
  }
};
 for(const [old,row] of Object.entries(rows)){
  assert.equal(mergedArticles[old],row.target);
  for(const [prefix,ids] of [['',row.zh],['en/',row.en]]){
   const page=text(prefix+'articles/'+old+'.md'), receiving=text(prefix+'articles/'+row.target+'.md');
   assert.ok(page.includes('search: false'));
   assert.ok(page.includes(']('+row.target+'.md)'));
   for(const id of ids){assert.ok(page.includes('id="'+id+'"'));assert.ok(receiving.includes('id="'+id+'"') || (old==='agent-disconnect-is-not-crash-recovery-contract' && ((id==='延伸阅读'&&receiving.includes('## 延伸阅读'))||(id==='further-reading'&&receiving.includes('## Further reading')))));}
   assert.ok(receiving.includes('https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/'+prefix+'articles/'+old+'.md'));
  }
 }
});


test('consolidated historical operation entry and diagnostic readings retain legacy fragments', async () => {
 const {mergedArticles}=await import('../book.mjs');
 const rows={
  "github-issue-start-service-receipt": {
    "target": "fundlix-operations-panorama",
    "zh": [
      "用-github-issue-启动服务-怎么知道服务器真的执行了",
      "谁确认工单完成",
      "让-issue-只表达一个动作",
      "在第一步就可能踩坑",
      "用昨天的正确答案考今天的请求",
      "等了十五分钟-主机到底领没领",
      "在自己电脑上重放一次超时",
      "日志里全是成功-为什么还不能说换版完成",
      "试着只改一个值"
    ],
    "en": [
      "did-the-server-act-on-my-github-issue",
      "what-confirms-completion-of-an-issue",
      "give-the-issue-one-job",
      "a-failure-before-the-first-network-call",
      "try-yesterday-s-correct-answer-on-today-s-request",
      "did-the-host-claim-the-request-before-the-window-closed",
      "replay-a-timeout-locally",
      "what-if-every-line-is-green-but-the-handoff-is-missing",
      "change-one-value"
    ]
  },
  "agent-app-connection-diagnostics": {
    "target": "fundlix-operations-panorama",
    "zh": [
      "agent-服务器连不上-怎样区分云控制台、ssh、git-和应用故障",
      "第一组证据-客户端到底连向哪里",
      "第二组证据-主机和仓库是否指向预期对象",
      "两次看起来一样的「站打不开」",
      "恢复访问之后-仍然要检查应用"
    ],
    "en": [
      "when-an-agent-server-is-unreachable-separate-console-ssh-git-and-application-failures",
      "first-evidence-where-does-the-client-connect",
      "second-evidence-are-the-host-and-repository-the-intended-objects",
      "two-different-versions-of-the-site-is-down",
      "after-recovering-access-verify-the-application"
    ]
  }
};
 for(const [old,row] of Object.entries(rows)){
  assert.equal(mergedArticles[old],row.target);
  for(const [prefix,ids] of [['',row.zh],['en/',row.en]]){
   const page=text(prefix+'articles/'+old+'.md'), receiving=text(prefix+'articles/'+row.target+'.md');
   assert.ok(page.includes('search: false'));
   assert.ok(page.includes(']('+row.target+'.md)'));
   for(const id of ids){assert.ok(page.includes('id="'+id+'"'));assert.ok(receiving.includes('id="'+id+'"'));}
   assert.ok(receiving.includes('https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/'+prefix+'articles/'+old+'.md'));
  }
 }
});
