import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {redirectPage} from './build-legacy-redirects.mjs'
import {runInNewContext} from 'node:vm'

const program = `
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { PUBLICATION_PROFILE, ARTICLE_BASE, ARTICLE_SITE_URL, PRODUCT_SITE_URL, migrateOwnedUrl, publicationLinks, migratePublicationHead } from './publication-profile.mjs'
import { SITE_URL, canonicalUrl, languageAlternates, isLegacyArticleRoute } from './seo-routes.mjs'
import { IMAGE_ROOT } from './static-mermaid.mjs'
import {collections,historicalEditions} from './book.mjs'
import {englishArticleSlugs,historicalEnglishArticleSlugs} from './book.en.mjs'
const brand = PUBLICATION_PROFILE==='brand'
const expected = brand ? 'https://fundlix.net/article/' : 'https://hpoenixf.com/fundlix-article/'
const product = brand ? 'https://fundlix.net/' : 'https://hpoenixf.com/fundlix/'
assert.equal(ARTICLE_SITE_URL, expected)
assert.equal(PRODUCT_SITE_URL, product)
assert.equal(SITE_URL,expected)
assert.equal(IMAGE_ROOT,ARTICLE_BASE+'generated/mermaid/')
const canonical = collections.flatMap(c=>c.chapters.flatMap(ch=>ch.items.map(([s])=>s)))
assert.equal(canonical.length,englishArticleSlugs.length)
for(const slug of canonical) for(const pre of ['', 'en/']){
  const file=pre+'articles/'+slug+'.md'
  assert.ok(existsSync(file))
  assert.equal(canonicalUrl(file),expected+pre+'articles/'+slug)
  assert.deepEqual(languageAlternates(file,existsSync).map(x=>x[1].href),[expected+'articles/'+slug,expected+'en/articles/'+slug])
}
for(const [from,to] of Object.entries(historicalEditions)){
  for(const pre of historicalEnglishArticleSlugs.includes(from)?['','en/']:['']){
    const file=pre+'articles/'+from+'.md'
    assert.ok(existsSync(file))
    assert.equal(canonicalUrl(file),expected+pre+'articles/'+to)
    assert.equal(languageAlternates(file,existsSync).length,0)
  }
}
assert.ok(isLegacyArticleRoute(ARTICLE_BASE+'open-etf-agent'))
assert.ok(isLegacyArticleRoute('/fundlix-article/open-etf-agent'))
const old='https://hpoenixf.com/fundlix-article/en/catalog#test'
assert.equal(migrateOwnedUrl(old),brand?expected+'en/catalog#test':old)
const owned='/fundlix-article/downloads/report.pdf'
assert.equal(migrateOwnedUrl(owned),brand?ARTICLE_BASE+'downloads/report.pdf':owned)
const fixed='https://github.com/hpoenixf/fundlix-article/blob/abcdef/article.md'
assert.equal(migrateOwnedUrl(fixed),fixed)
assert.equal(migrateOwnedUrl('https://hpoenixf.com/about'),'https://hpoenixf.com/about')
assert.equal(migrateOwnedUrl('https://hpoenixf.com/fundlix-data/'),'https://hpoenixf.com/fundlix-data/')
let fn
publicationLinks({core:{ruler:{after(a,b,c){fn=c}}}})
assert.equal(Boolean(fn),brand)
const token={type:'link_open',attrs:[['href',old]],attrSet(k,v){this.attrs.find(x=>x[0]===k)[1]=v}}
const raw={type:'html_inline',content:'<a href="'+owned+'" download>'}
const code={type:'fence',content:'curl '+old}
if(fn)fn({tokens:[{type:'inline',children:[token,raw]},code]})
assert.equal(token.attrs[0][1],migrateOwnedUrl(old))
assert.equal(raw.content,'<a href="'+migrateOwnedUrl(owned)+'" download>')
assert.equal(code.content,'curl '+old)
const heads=[['meta',{'http-equiv':'refresh',content:'0;url='+old}],['link',{href:old}],['link',{href:fixed}]]
migratePublicationHead(heads)
assert.equal(heads[0][1].content,'0;url='+migrateOwnedUrl(old))
assert.equal(heads[1][1].href,migrateOwnedUrl(old));assert.equal(heads[2][1].href,fixed)
console.log(PUBLICATION_PROFILE,canonical.length*2)
`

for(const profile of [undefined,'legacy','brand']){
 test('publication profile '+(profile??'default')+' keeps canonical, historical, assets and token contracts',()=>{
   const env={...process.env}; if(profile===undefined)delete env.FUNDLIX_PUBLICATION_PROFILE
   else env.FUNDLIX_PUBLICATION_PROFILE=profile
   const r=spawnSync(process.execPath,['--input-type=module','-e',program],{env,encoding:'utf8'})
   assert.equal(r.status,0,r.stderr)
   assert.match(r.stdout,new RegExp('^'+(profile??'legacy')+' '))
 })
}
test('unknown profile fails closed',()=>{
 const r=spawnSync(process.execPath,['--input-type=module','-e',program],{env:{...process.env,FUNDLIX_PUBLICATION_PROFILE:'typo'},encoding:'utf8'})
 assert.notEqual(r.status,0);assert.match(r.stderr,/Unknown FUNDLIX_PUBLICATION_PROFILE/)
})
test('explicit brand portable alias preserves search/hash while default alias stays legacy',()=>{
 let target
 const page=redirectPage('visuals/owner-architecture/index.html',{targetBase:'https://fundlix.net/article/'})
 assert.ok(page.includes('noindex,follow'))
 runInNewContext(page.match(/<script>(.*?)<\/script>/)[1],{location:{search:'?lang=en',hash:'#owner',replace:v=>target=v}})
 assert.equal(target,'https://fundlix.net/article/visuals/owner-architecture/index.html?lang=en#owner')
 assert.ok(redirectPage('index.html').includes('https://hpoenixf.com/fundlix-article/'))
 assert.throws(()=>redirectPage('index.html',{targetBase:'https://example.org/'}),/Unsupported/)
})

test('real VitePress Markdown renderer applies the brand base exactly once',()=>{
 const r=spawnSync(process.execPath,['--input-type=module','-e',`
 import assert from 'node:assert/strict'
 import {createMarkdownRenderer} from 'vitepress'
 import {publicationLinks,ARTICLE_BASE} from './publication-profile.mjs'
 const md=await createMarkdownRenderer(process.cwd(),{config(u){u.use(publicationLinks)}},ARTICLE_BASE)
 const rendered=md.render('[old](/fundlix-article/catalog) [normal](/catalog)\\n\\n<a href="/fundlix-article/downloads/x.pdf" download>raw</a>\\n\\n![old image](/fundlix-article/images/wechat-public-account.jpg) ![normal image](/images/wechat-public-account.jpg)',{path:process.cwd()+'/index.md',relativePath:'index.md'})
 assert.equal((rendered.match(/href="\\/article\\/catalog.html"/g)||[]).length,2)
 assert.ok(rendered.includes('href="/article/downloads/x.pdf"'))
 assert.equal((rendered.match(/src="\\/images\\/wechat-public-account.jpg"/g)||[]).length,2)
 assert.ok(!rendered.includes('/article/article/'))
 `],{env:{...process.env,FUNDLIX_PUBLICATION_PROFILE:'brand'},encoding:'utf8'})
 assert.equal(r.status,0,r.stderr)
})

test('only object data URLs are migrated while unrelated data and quoted text remain intact',()=>{
 const old='/fundlix-article/visuals/fundlix/module-map.svg'
 const next='/article/visuals/fundlix/module-map.svg'
 const raw=[
   '<object type="image/svg+xml" data = "'+old+'" data-note="'+old+'" data-href="'+old+'" title=\'literal data="'+old+'"\'>',
   '<OBJECT DATA=\''+old+'?v=1#map\'>',
   '<object data='+old+'>',
   '<object data="https://hpoenixf.com'+old+'">',
   '<object data="https://example.org'+old+'">',
   '<object data="data:image/svg+xml;base64,PHN2Zy8+">',
   '<a href="'+old+'"><img src="'+old+'"></a>',
   '<div data="'+old+'" data-src="'+old+'" data-src-id="'+old+'" title=\'<object data="'+old+'">\'></div>',
   '<!-- <object data="'+old+'"> -->',
   '<script>const literal = \'<object data="'+old+'">\';</script>',
   '<textarea><object data="'+old+'"></textarea>'
 ].join('\n')
 const expected=[
   '<object type="image/svg+xml" data = "'+next+'" data-note="'+old+'" data-href="'+old+'" title=\'literal data="'+old+'"\'>',
   '<OBJECT DATA=\''+next+'?v=1#map\'>',
   '<object data='+next+'>',
   '<object data="https://fundlix.net'+next+'">',
   '<object data="https://example.org'+old+'">',
   '<object data="data:image/svg+xml;base64,PHN2Zy8+">',
   '<a href="'+next+'"><img src="'+next+'"></a>',
   '<div data="'+old+'" data-src="'+old+'" data-src-id="'+old+'" title=\'<object data="'+old+'">\'></div>',
   '<!-- <object data="'+old+'"> -->',
   '<script>const literal = \'<object data="'+old+'">\';</script>',
   '<textarea><object data="'+old+'"></textarea>'
 ].join('\n')
 for(const profile of ['legacy','brand']){
   const r=spawnSync(process.execPath,['--input-type=module','-e',`
   import assert from 'node:assert/strict'
   import {publicationLinks} from './publication-profile.mjs'
   let apply
   publicationLinks({core:{ruler:{after(a,b,c){apply=c}}}})
   const token={type:'html_block',content:${JSON.stringify(raw)}}
   const fenced={type:'fence',content:${JSON.stringify(raw)}}
   const text={type:'text',content:${JSON.stringify(raw)}}
   if(apply)apply({tokens:[token,fenced,text]})
   assert.equal(token.content,${JSON.stringify(profile==='brand'?expected:raw)})
   assert.equal(fenced.content,${JSON.stringify(raw)})
   assert.equal(text.content,${JSON.stringify(raw)})
   `],{env:{...process.env,FUNDLIX_PUBLICATION_PROFILE:profile},encoding:'utf8'})
   assert.equal(r.status,0,r.stderr)
 }
})

test('real bilingual topic and learning article objects render the correct base and retain fallback links',()=>{
 // The two topic slots and the four bilingual introduction/architecture
 // articles each embed an original portable SVG.
 const fixtures=[
   ['fundlix.md','fundlix/module-map.zh-CN.svg'],
   ['en/fundlix.md','fundlix/module-map.svg'],
   ['articles/agent-in-15-minutes.md','learning-stage-maps/intro-zh.svg'],
   ['en/articles/agent-in-15-minutes.md','learning-stage-maps/intro-en.svg'],
   ['articles/agent-ten-modules.md','learning-stage-maps/intermediate-zh.svg'],
   ['en/articles/agent-ten-modules.md','learning-stage-maps/intermediate-en.svg'],
   ['articles/017-prompt-to-answer-six-layer-panorama-v3.md','fundlix/module-map.zh-CN.svg'],
   ['en/articles/017-prompt-to-answer-six-layer-panorama-v3.md','fundlix/module-map.svg'],
   ['articles/open-etf-agent-v010-system-design.md','learning-stage-maps/deep-zh.svg'],
   ['en/articles/open-etf-agent-v010-system-design.md','learning-stage-maps/deep-en.svg']
 ]
 for(const profile of ['legacy','brand']){
   const r=spawnSync(process.execPath,['--input-type=module','-e',`
   import assert from 'node:assert/strict'
   import {readFileSync,existsSync} from 'node:fs'
   import {createMarkdownRenderer} from 'vitepress'
   import {publicationLinks,ARTICLE_BASE,ARTICLE_SITE_URL} from './publication-profile.mjs'
   const md=await createMarkdownRenderer(process.cwd(),{config(u){u.use(publicationLinks)}},ARTICLE_BASE)
   for(const [path,asset] of ${JSON.stringify(fixtures)}){
     const source=readFileSync(path,'utf8')
     assert.ok(source.includes('data="/fundlix-article/visuals/'+asset+'"'),path+' source object')
     assert.ok(existsSync('visuals/'+asset),path+' portable SVG exists')
     const rendered=md.render(source,{path:process.cwd()+'/'+path,relativePath:path})
     const objects=[...rendered.matchAll(/<object\\b[^>]*?\\sdata="([^"]+)"[^>]*>/g)].map(m=>m[1])
     assert.deepEqual(objects,[ARTICLE_BASE+'visuals/'+asset],path+' correct object data')
     const localFallback='/fundlix-article/visuals/'+asset
     const absoluteFallback='https://hpoenixf.com'+localFallback
     const fromAbsolute=source.includes('href="'+absoluteFallback+'"')
     assert.ok(fromAbsolute||source.includes('href="'+localFallback+'"'),path+' source fallback link')
     assert.ok(rendered.includes('href="'+(fromAbsolute?ARTICLE_SITE_URL:ARTICLE_BASE)+'visuals/'+asset+'"'),path+' preserves migrated fallback link')
     assert.ok(!rendered.includes('data="'+ARTICLE_BASE+ARTICLE_BASE.slice(1)),path+' no double base')
   }
   `],{env:{...process.env,FUNDLIX_PUBLICATION_PROFILE:profile},encoding:'utf8'})
   assert.equal(r.status,0,r.stderr)
 }
})
