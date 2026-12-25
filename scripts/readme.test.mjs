import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { collections } from '../book.mjs'
import { renderReadme, renderVersions, readmeRecent } from './sync-readme.mjs'
import { updateRecentModules } from './sync-readme-modules.mjs'
import anchors from '../data/readme/legacy-anchors.json' with { type: 'json' }
const ids = collections.flatMap(c=>c.chapters.flatMap(ch=>ch.items.map(i=>i[0])))
const history = new Map(ids.slice(0,4).map((id,i)=>['articles/'+id+'.md',{timestamp:`2026-11-0${i+1}T00:00:00Z`,date:`2026-11-0${i+1}`,kind:'updated'}]))
const zh=renderReadme('zh',history),en=renderReadme('en',history)
test('bilingual entrypoints and generator blocks',()=>{
 assert.match(zh,/\(https:\/\/github.com\/hpoenixf\/fundlix-article\/blob\/main\/README.en.md\)/);assert.match(en,/\(README.md\)/)
 for(const text of [zh,en]) { assert.doesNotMatch(text,/\{\{[A-Z]+\}\}/); assert.match(text,/catalog/); assert.match(text,/hpoenixf\.com\/fundlix-article\/(?:en\/)?fundlix[)#]/); assert.doesNotMatch(text,/hpoenixf\.com\/fundlix-article\/(?:en\/)?open-etf-agent[)#]/);assert.match(text,/production|生产/) }
 assert.equal(updateRecentModules(zh),zh)
})
test('three recent source identities with honest empty and shorter histories',()=>{
 assert.equal(readmeRecent(history).length,3);assert.equal(readmeRecent(new Map()).length,0)
 assert.equal(readmeRecent(new Map([...history].slice(0,1))).length,1)
 assert.equal(readmeRecent(history)[0].date,'2026-11-04')
})
test('fixed versions are capped without certifying them',()=>{
 const rows=[1,2,3,4].map(v=>({version:String(v),zh:'入口',title:'Entry',href:'https://example.org/'+v}))
 assert.equal(renderVersions('en',rows).split('\n').length,3);assert.equal(renderVersions('zh',[]),'')
})
test('relative file targets exist; historical fragments retained',()=>{
 for(const text of [zh,en]) for(const m of text.matchAll(/\]\(([^)]+)\)/g)) {
  const href=m[1];if(/^(https?:|#)/.test(href)||href==='README.en.md')continue
  assert.ok(existsSync(new URL('../'+href.split('#')[0],import.meta.url)),href)
 }
 for(const id of anchors) assert.ok(zh.includes(`id="${id}"`)||[...zh.matchAll(/^#{1,6} (.+)$/gm)].some(m=>m[1].toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu,'').replaceAll(' ','-')===id),id)
})

test('editorial templates and GitHub English entry are excluded from site routes',()=>{
 const config=readFileSync(new URL('../.vitepress/config.mts',import.meta.url),'utf8');
 assert.match(config,/srcExclude:.*README\.en\.md/);assert.match(config,/srcExclude:.*data\/readme/);
 for(const text of [zh,en]) assert.doesNotMatch(text,/<img src="public\//);
})

test('Knowledge version navigation keeps fixed identities separate from qualification',async()=>{
 const {versions,topicGroups}=await import('../open-etf-topic.mjs')
 const lineage=JSON.parse(readFileSync(new URL('../data/open-etf-agent/versions.json',import.meta.url),'utf8'))
 for(const version of ['0.31','0.32']) {
  const row=versions.find(v=>v.version===version)
  assert.equal(row.commit,lineage.versions[version].commit)
  assert.notEqual(row.title,version)
  assert.notEqual(row.zh,version)
  assert.match(renderVersions('en',[row]),new RegExp(row.commit))
  assert.match(renderVersions('zh',[row]),new RegExp(row.commit))
 }
 for(const language of ['en','zh']) assert.equal(topicGroups(language).flatMap(g=>g.articles).flatMap(a=>[a,...a.additionalTargets]).some(s=>['0.31','0.32'].includes(s.since)),false)
})

test('published releases stay distinct from historical snapshots in both READMEs', async()=>{
 const { recentPublishedReleases, recentVersions } = await import('../open-etf-topic.mjs')
 assert.ok(recentPublishedReleases.length > 0 && recentPublishedReleases.length <= 3)
 assert.equal(new Set(recentPublishedReleases.map(row=>row.tag)).size,recentPublishedReleases.length)
 for(const [i,row] of recentPublishedReleases.entries()){
  assert.match(row.tag,/^v\d+\.\d+\.\d+$/)
  assert.match(row.commit,/^[a-f0-9]{40}$/)
  assert.ok(Number.isFinite(Date.parse(row.publishedAt)))
  if(i) assert.ok(recentPublishedReleases[i-1].publishedAt >= row.publishedAt)
  assert.equal(row.href, 'https://github.com/hpoenixf/fundlix/releases/tag/' + row.tag)
  assert.ok(zh.includes(row.href) && en.includes(row.href))
 }
 for(const row of recentVersions) assert.ok(!renderVersions('en').includes(row.href))
})
