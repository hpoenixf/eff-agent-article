import { ARTICLE_BASE, ARTICLE_SITE_URL, PRODUCT_SITE_URL } from '../publication-profile.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
for (const [path, prefix] of [['index.html', ARTICLE_BASE], ['en/index.html', ARTICLE_BASE+'en/']]) {
  const html = readFileSync('.vitepress/dist/' + path, 'utf8')
  const sections = html.match(/<section\b[^>]*class="recent-articles"[\s\S]*?<\/section>/g) || []
  assert.equal(sections.length, 1, `Missing/duplicate recent section: ${path}`)
  const section = sections[0]
  assert.ok(section.includes(`href="${prefix}catalog"`), `Missing full catalogue fallback: ${path}`)
  if (section.includes('data-history="unavailable"')) {
    assert.equal((section.match(/<time\b/g) || []).length, 0, 'Unavailable history must not fabricate dates')
    console.warn(`Recent history unavailable in ${path}; catalogue fallback verified`)
    continue
  }
  assert.ok(section.includes('data-history="available"'), 'Missing history availability status')
  assert.equal((section.match(/<time\b/g) || []).length, 7, `Expected seven recent entries with full history: ${path}`)
  assert.equal((section.match(/<li\b/g) || []).length, 8, 'Expected seven articles and final view-all card')
  assert.match(section, /<li[^>]*class="recent-all"[\s\S]*?<a[^>]*href="[^"]*catalog"/, 'Final card must link catalogue')
  const links = [...section.matchAll(/href="([^"]+)"/g)].map(match => match[1]).filter(link => link !== prefix + 'catalog')
  assert.equal(new Set(links).size, 7, `Duplicate or missing recent article: ${path}`)
  assert.ok(links.every(link => link.startsWith(prefix + 'articles/')), `Wrong-language recent route: ${path}`)
  for (const [, value] of section.matchAll(/<time\b[^>]*datetime="([^"]+)"/g)) assert.ok(Number.isFinite(Date.parse(value)), 'Invalid timestamp')
}
console.log('Recent homepage output verified in both languages')
