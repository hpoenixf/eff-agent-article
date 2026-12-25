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
