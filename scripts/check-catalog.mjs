import { existsSync, readFileSync } from 'node:fs'
import { collections, chapters, articleCount, mergedArticles, historicalEditions } from '../book.mjs'

if (collections.length !== 4 || collections.map(entry => entry.id).join(',') !== 'modules,thinking,engineering,application') {
  console.error('The site must expose four canonical reading perspectives.')
  process.exit(1)
}
const slugs = chapters.flatMap(chapter => chapter.items.map(([slug]) => slug))
const duplicates = slugs.filter((slug, idx) => slugs.indexOf(slug) !== idx)
// Cross-listed reading links must point to existing canonical essays without duplicating the chapter's own entries.
for (const chapter of chapters) {
  const relatedSlugs = (chapter.related || []).map(([slug]) => slug)
  if (new Set(relatedSlugs).size !== relatedSlugs.length ||
      relatedSlugs.some(slug => !slugs.includes(slug) || chapter.items.some(([itemSlug]) => itemSlug === slug))) {
    throw Error('Invalid cross-listed chapter links: ' + chapter.title)
  }
}
const actual = (await import('node:fs')).readdirSync('articles').filter(name => name.endsWith('.md')).map(name => name.slice(0, -3))
const missing = slugs.filter(slug => !existsSync('articles/' + slug + '.md'))
const unindexed = actual.filter(slug => !slugs.includes(slug) && !Object.hasOwn(mergedArticles, slug) && !Object.hasOwn(historicalEditions, slug))
const broken = []
for (const slug of slugs) {
  if (!existsSync('articles/' + slug + '.md')) continue
  const src = readFileSync('articles/' + slug + '.md', 'utf8')
  // Check explicitly relative Markdown links. URLs and anchors are not local paths.
  for (const found of src.matchAll(/\]\(([^)]+)\)/g)) {
    const href = found[1].split('#')[0]
    if (!href || /^(?:https?:|mailto:|data:|\/)/.test(href)) continue
    if (!/\.(?:md|svg|png|jpe?g|webp|html)$/.test(href)) continue
    const path = new URL(href, 'file://' + process.cwd() + '/articles/' + slug + '.md').pathname
    if (!existsSync(path)) broken.push(slug + ': ' + href)
  }
}
for (const [oldSlug, target] of Object.entries(mergedArticles)) {
  const page = 'articles/' + oldSlug + '.md'
  if (!existsSync(page) || !slugs.includes(target)) missing.push(oldSlug + ' -> ' + target)
  else {
    const text = readFileSync(page, 'utf8')
    if (!text.includes('search: false') || !text.includes('](' + target + '.md)')) broken.push(oldSlug + ': invalid merged article pointer')
  }
}
for (const [historical, current] of Object.entries(historicalEditions)) {
  const path = 'articles/' + historical + '.md'
  if (!existsSync(path) || !slugs.includes(current)) missing.push(historical + ' -> ' + current)
  else {
    const source = readFileSync(path, 'utf8')
    const frontmatter = source.match(/^---\n([\s\S]*?)\n---\n/)?.[1] || ''
    const edition = historical.endsWith('-v1') ? 'V1' : historical === '017-prompt-to-answer-six-layer-panorama' ? 'V2' : null
    // The two numbered six-layer editions preserve their version-evolution notes.
    // Other dated historical full texts must carry explicit noindex + canonical metadata.
    const historicalMarker = edition
      ? source.includes('版本演进：从 ' + edition)
      : /^date:\s*\d{4}-\d{2}-\d{2}\s*$/m.test(frontmatter) && frontmatter.includes('noindex, follow')
    if (!/^search:\s*false\s*$/m.test(frontmatter) ||
        !historicalMarker ||
        !source.includes('/articles/' + current) ||
        source.length < 5000) broken.push(historical + ': incomplete historical full-text edition')
  }
}
console.log('Indexed essays:', articleCount, '| compatibility pages:', Object.keys(mergedArticles).length, '| files:', actual.length)
if (duplicates.length || missing.length || unindexed.length || broken.length) {
  console.error({ duplicates, missing, unindexed, broken })
  process.exit(1)
}
// One reviewed Owner -> article relation registry; book.mjs remains the only article catalogue.
const ownerHtml = readFileSync('visuals/owner-architecture/index.html', 'utf8')
const embedded = ownerHtml.match(/<script type="application\/json" id="owner-data">([\s\S]*?)<\/script>/)
if (!embedded) throw Error('Owner diagram data not found')
const ownerData = JSON.parse(embedded[1])
const registry = JSON.parse(readFileSync('visuals/owner-architecture/owner-articles.json', 'utf8'))
const primaryOwnerIds = new Set(ownerData.owners.filter(o => /^(?:A\d\d|B\d\d|E04)$/u.test(o.id)).map(o => o.id))
if (primaryOwnerIds.size !== 47 || registry.schemaVersion !== 1) throw Error('Owner article map requires 47 recognized owners and schema v1')
for (const [id, expectedPrimary] of Object.entries({A36:'agent-temporal-semantics-market-calendar',A37:'agent-durable-human-interaction-response-adoption',A38:'agent-personal-credits-shadow-accounting',A39:'agent-custom-expert-from-prompt-to-recovery'})) {
  if (!primaryOwnerIds.has(id) || registry.owners[id]?.primary !== expectedPrimary) {
    throw Error('Missing canonical Owner or primary essay: ' + id)
  }
}
// The prose inventory is a distinct navigation surface from the interactive graph.
for (const language of ['', 'en/']) {
  const galleryInventory = /<ArchitectureGallery>([\s\S]*?)<\/ArchitectureGallery>/.exec(readFileSync(language + 'gallery.md', 'utf8'))?.[1] ?? ''
  const linkedOwners = [...galleryInventory.matchAll(/#owner=([ABE]\d\d)\)/g)].map(match => match[1])
  if (linkedOwners.length !== primaryOwnerIds.size || new Set(linkedOwners).size !== primaryOwnerIds.size) {
    throw Error('Gallery requires one entry per registered Owner: ' + language)
  }
  for (const id of primaryOwnerIds) {
    if (!linkedOwners.includes(id)) throw Error('Gallery prose inventory missing Owner ' + id + ': ' + language)
  }
}
const knownArticles = new Map(chapters.flatMap(chapter => chapter.items))
const referenced = new Set()
for (const [ownerId, reading] of Object.entries(registry.owners)) {
  if (!primaryOwnerIds.has(ownerId)) throw Error('Unknown Owner article mapping: ' + ownerId)
  const entries = [reading.primary, ...(reading.related || [])].filter(Boolean)
  if (new Set(entries).size !== entries.length) throw Error('Repeated article for Owner ' + ownerId)
  for (const slug of entries) {
    if (!knownArticles.has(slug)) throw Error('Non-indexed article ' + slug + ' for ' + ownerId)
    referenced.add(slug)
  }
}
for (const [slug, title] of Object.entries(registry.articles)) {
  if (!referenced.has(slug) || knownArticles.get(slug) !== title) throw Error('Owner article label or unused mapping: ' + slug)
}
if (referenced.size !== Object.keys(registry.articles).length) throw Error('Owner article labels incomplete')
if (!ownerHtml.includes("fetch('./owner-articles.json'")) throw Error('Owner view does not load canonical relation map')
const primaryCount = Object.values(registry.owners).filter(reading => reading.primary).length
console.log('Owner article mapping:', primaryOwnerIds.size, 'owners,', primaryCount, 'with dedicated essays,', referenced.size, 'distinct linked essays')
const engineering = readFileSync('engineering.md', 'utf8')
const finance = readFileSync('fintech.md', 'utf8')
const catalogue = readFileSync('catalog.md', 'utf8')
const readme = readFileSync('README.md', 'utf8')
if (!engineering.includes('<ChapterCatalog category="engineering" />')) throw Error('Engineering landing page missing')
if (!/<ChapterCatalog(?:\s[^>]*)?>/.test(catalogue) || !readme.includes('AI Agent 研发工程实践')) throw Error('Catalogue entry missing')
const { financeTopicGroups } = await import('../finance-topic-groups.mjs')
const financeSlugs = Object.values(financeTopicGroups).flat()
if (financeSlugs.length < 2 || new Set(financeSlugs).size !== financeSlugs.length || financeSlugs.some(slug => !knownArticles.has(slug))) {
  throw Error('Finance groups must reference unique indexed essays')
}
for (const page of [finance, readFileSync('en/fintech.md', 'utf8')]) {
 const categories = [...page.matchAll(/<FinanceTopic category="([^"]+)" \/>/g)].map(match=>match[1])
 if (new Set(categories).size !== categories.length || categories.length !== Object.keys(financeTopicGroups).length + 1 || !categories.includes('pending') || Object.keys(financeTopicGroups).some(group=>!categories.includes(group))) throw Error('Finance topic must render each group and its unclassified fallback exactly once')
 if ((page.match(/<FinanceTopic summary \/>/g)||[]).length !== 1 || /\]\(\/(?:en\/)?articles\//.test(page)) throw Error('Finance topic must have one total and no duplicate static article list')
}
console.log('Four-perspective catalogue, single grouped finance topic and local article links validated.')

// English presentation derives slugs from book.mjs, never maintains a second article tree.
const { englishTitles, englishArticleSlugs, historicalEnglishArticleSlugs } = await import('../book.en.mjs')
const englishKeys = Object.keys(englishTitles)
if (englishKeys.some(slug => !slugs.includes(slug)) ||
    englishArticleSlugs.some(slug => !englishTitles[slug])) throw Error('English translations must have canonical slugs and English titles')
if (new Set(englishArticleSlugs).size !== englishArticleSlugs.length) throw Error('Duplicate translated article slug')
for (const slug of englishArticleSlugs) {
  if (!slugs.includes(slug) || !existsSync('en/articles/' + slug + '.md')) throw Error('Missing English translation: ' + slug)
}
for (const path of ['index','catalog','modules','thinking','engineering','application','fintech','panorama','gallery','architecture','principles','roadmap']) {
  if (!existsSync('en/' + path + '.md')) throw Error('Missing English landing page: ' + path)
}
const existingTranslations = (await import('node:fs')).readdirSync('en/articles').filter(path => path.endsWith('.md')).map(path => path.slice(0, -3))
const historicEnglish = existingTranslations.filter(slug => historicalEnglishArticleSlugs.includes(slug))
for (const slug of historicalEnglishArticleSlugs) {
  const text = readFileSync('en/articles/' + slug + '.md', 'utf8')
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] || ''
  if (!historicalEditions[slug] || !/^search:\s*false\s*$/m.test(frontmatter) ||
      !text.includes('/en/articles/' + historicalEditions[slug]) || text.length < 5000) {
    throw Error('Incomplete English historical full-text edition: ' + slug)
  }
}
const englishCompatibilityPages = existingTranslations.filter(slug => !englishArticleSlugs.includes(slug) && !historicalEnglishArticleSlugs.includes(slug))
for (const slug of englishCompatibilityPages) {
  const target = mergedArticles[slug]
  if (!target || !englishArticleSlugs.includes(target)) throw Error('Unregistered English article translation: ' + slug)
  const text = readFileSync('en/articles/' + slug + '.md', 'utf8')
  if (!text.includes('search: false') || !text.includes('](' + target + '.md)')) {
    throw Error('Invalid English merged article pointer: ' + slug)
  }
}
console.log('English navigation:', englishKeys.length, 'current IDs; complete current translations:', englishArticleSlugs.length, '| full historical editions:', historicEnglish.length, '| compatibility pages:', englishCompatibilityPages.length)


// Curated principles are reciprocal editorial links, not another mandatory article category.
const principleMap = readFileSync('principles.md', 'utf8')
const principleLinks = new Map()
for (const row of principleMap.split('\n')) {
  const anchor = row.match(/id="(principle-[1-9]|method-[1-7])"/)?.[1]
  if (!anchor) continue
  for (const [, slug] of row.matchAll(/\]\(\/articles\/([a-z0-9-]+)\)/g)) {
    if (!principleLinks.has(slug)) principleLinks.set(slug, new Set())
    principleLinks.get(slug).add(anchor)
  }
}
for (const [slug, anchors] of principleLinks) {
  if (!knownArticles.has(slug)) throw Error('Principles map references an unindexed essay: ' + slug)
  const source = readFileSync('articles/' + slug + '.md', 'utf8')
  if (![...anchors].some(anchor => source.includes('](/principles#' + anchor + ')'))) {
    throw Error('Missing contextual principle/method backlink: ' + slug)
  }
  const englishPath = 'en/articles/' + slug + '.md'
  if (existsSync(englishPath)) {
    const englishSource = readFileSync(englishPath, 'utf8')
    if (![...anchors].some(anchor => englishSource.includes('](/en/principles#' + anchor + ')'))) {
      throw Error('Missing English contextual principle/method backlink: ' + slug)
    }
  }
}
console.log('Curated principle/method cross-links validated:', principleLinks.size, 'distinct essays.')

for (const path of ['application.md', 'en/application.md']) {
  if (!readFileSync(path, 'utf8').includes('<ChapterCatalog category="application" />')) throw Error('Application landing page missing: ' + path)
}
