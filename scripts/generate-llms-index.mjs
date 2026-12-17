import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chapters } from '../book.mjs'
import { englishArticleSlugs } from '../book.en.mjs'
import { canonicalUrl, isLegacyArticleRoute, isNonReaderRoute, SITE_URL } from '../seo-routes.mjs'

const sections = [
  ['Start here / 入门', [
    ['agent-in-15-minutes', 'First Agent example', '第一个 Agent 例子', 'Start with one bounded task and inspect what the example actually did.'],
    ['017-prompt-to-answer-six-layer-panorama-v3', 'Six-layer panorama', 'Agent 六层全景', 'Use one request to trace decisions from intent to delivery.'],
  ]],
  ['Architecture / 架构', [
    ['agent-independent-evolution-panorama', 'Independent evolution', '模型、框架与服务的独立演进', 'Follow an execution-loop switch experiment and its limits.'],
    ['agent-research-assets-identity-version-lifecycle', 'Research assets', '研究成果的身份与版本', 'Keep report identity, evidence and revisions distinct.'],
  ]],
  ['Evaluation / 评测', [
    ['honest-agent-evaluation', 'Honest Agent evaluation', '怎样诚实地评测 Agent', 'Distinguish a verifiable result from an unknown or incomplete run.'],
    ['agent-comparison-eligible-pairs', 'Comparable Agent runs', '怎样公平地比较两个 Agent', 'Check whether two results are eligible for a side-by-side comparison.'],
  ]],
]

const out = resolve('.vitepress/dist')
const sitemap = readFileSync(resolve(out, 'sitemap.xml'), 'utf8')
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]))
const current = new Set(chapters.flatMap(chapter => chapter.items.map(([slug]) => slug)))
const english = new Set(englishArticleSlugs)
const used = new Set()

function publicLink(route, label) {
  const url = canonicalUrl(route + '.md')
  assert.equal(url, SITE_URL + route, 'Non-canonical route in curated index: ' + route)
  assert.ok(!used.has(url) && !isLegacyArticleRoute(route) && !isNonReaderRoute(route), 'Duplicate or non-reader entry: ' + route)
  assert.ok(listed.has(url), 'Curated page absent from sitemap: ' + route)
  const html = readFileSync(resolve(out, route + '.html'), 'utf8')
  const head = html.slice(0, html.indexOf('</head>'))
  assert.match(head, /^<!doctype html/i, 'Expected built page: ' + route)
  const canonicals = (head.match(/<link\b[^>]*>/g) ?? []).filter(tag => /\brel="canonical"/i.test(tag))
  assert.equal(canonicals.length, 1, 'Expected one canonical: ' + route)
  assert.ok(canonicals[0].includes('href="' + url + '"'), 'Page identity mismatch: ' + route)
  assert.ok(!(head.match(/<meta\b[^>]*>/g) ?? []).some(tag =>
    /\bname="(?:robots|googlebot)"/i.test(tag) && /\bnoindex\b/i.test(tag)), 'Indexed entry is marked noindex: ' + route)
  used.add(url)
  return '[' + label + '](' + url + ')'
}

const lines = [
  '# Agent Engineering Notes / Agent 工程手记',
  '',
  '> A short index of public, bilingual Agent engineering articles. Choose a page for the full experiment, constraints and source links.',
  '',
  'This is a curated reading list, not a full-site export. EN and 中文 link to their own canonical articles.',
  '',
  '- ' + publicLink('getting-started', '中文入门') + ' · ' + publicLink('en/getting-started', 'Getting started in English'),
]
for (const [title, items] of sections) {
  lines.push('', '## ' + title, '')
  for (const [slug, enLabel, zhLabel, description] of items) {
    assert.ok(current.has(slug) && english.has(slug), 'Curated entry must be a current bilingual article: ' + slug)
    const zh = publicLink('articles/' + slug, zhLabel)
    const en = publicLink('en/articles/' + slug, enLabel)
    lines.push('- ' + en + ' · ' + zh + ': ' + description)
  }
}

writeFileSync(resolve(out, 'llms.txt'), lines.join('\n') + '\n')
console.log('Generated curated llms.txt from ' + used.size + ' verified public pages')
