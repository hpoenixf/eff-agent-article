import test from 'node:test'
import assert from 'node:assert/strict'
import {expectedEditions,checkPublicationPage,verifySourceLock} from './publication-receipt.mjs'
import {ARTICLE_BASE,ARTICLE_SITE_URL} from '../publication-profile.mjs'
import {canonicalUrl,languageAlternates} from '../seo-routes.mjs'
import {existsSync} from 'node:fs'

function page(path,extra=''){
 const canonical='<link rel="canonical" href="'+canonicalUrl(path)+'">'
 const alternates=languageAlternates(path,existsSync).map(([,a])=>'<link rel="alternate" hreflang="'+a.hreflang+'" href="'+a.href+'">').join('')
 return '<!doctype html><html><head>'+canonical+alternates+'</head><body>'+extra+'</body></html>'
}
test('article publication contract binds distinct current and historical edition paths',()=>{
 const editions=expectedEditions()
 assert.equal(editions.size,new Set(editions.keys()).size)
 const historical=[...editions].filter(([path,target])=>path!==target)
 assert.ok(historical.length>0)
 for(const [path,target] of historical){
  assert.equal(editions.get(target),target)
  assert.equal(path.startsWith('en/'),target.startsWith('en/'))
 }
})
test('active canonical and alternate hrefs, not inert lookalikes, are required',()=>{
 const path='articles/agent-in-15-minutes.md'
 const html=page(path)
 checkPublicationPage(html,path)
 // Existing generated SSR pages contain repeated presentation-class attributes.
 // Browser-compatible parsing must accept those, but never duplicate canonical links.
 checkPublicationPage(page(path,'<div class="one" class="two">real SSR-like content</div>'),path)
 assert.throws(()=>checkPublicationPage(html.replace('</head>','<link rel="canonical" href="'+canonicalUrl(path)+'"></head>'),path),/canonical/)
 assert.throws(()=>checkPublicationPage(html.replace('rel="canonical"','data-rel="canonical"'),path),/canonical/)
 assert.throws(()=>checkPublicationPage(html.replace('hreflang="zh-CN"','hreflang="wrong"'),path),/alternates/)
 assert.throws(()=>checkPublicationPage(html.replace(/<head>(.*?)<\/head>/s,'<head><template>$1</template></head>'),path),/canonical/)
})
test('homepage requires live localized topic, recommended and About links',()=>{
 for(const locale of ['', 'en/']){
   const path=locale+'index.md'
   const targets=[ARTICLE_BASE+locale+'fundlix',ARTICLE_BASE+locale+'recommended',ARTICLE_BASE+'about']
   const links=targets.map(h=>'<a href="'+h+'">link</a>').join('')
   checkPublicationPage(page(path,links),path)
   assert.throws(()=>checkPublicationPage(page(path,links.replace('href=','data-href=')),path),/homepage/)
   assert.throws(()=>checkPublicationPage(page(path,'<template>'+links+'</template>'),path),/homepage/)
 }
})
test('receipt rejects wrong source identity before any public read',async()=>{
 await assert.rejects(verifySourceLock({schemaVersion:1,repository:'hpoenixf/fundlix-article',profile:'unknown',baseUrl:ARTICLE_SITE_URL}),/unknown/)
})

test('publication receipt rejects stale owned object data without treating ordinary fields as asset URLs',()=>{
 const path='fundlix.md'
 const asset='visuals/fundlix/module-map.zh-CN.svg'
 const current=ARTICLE_BASE+asset
 const legacy='/fundlix-article/'+asset
 const object=data=>'<object type="image/svg+xml" data="'+data+'"><a href="'+current+'">map</a></object>'
 const ordinary='<div data="'+legacy+'" data-object="'+legacy+'">ordinary data</div>'
 checkPublicationPage(page(path,object(current)+ordinary),path)
 checkPublicationPage(page(path,object('https://example.org/map.svg')+ordinary),path)
 checkPublicationPage(page(path,'<template>'+object(legacy)+'</template>'+ordinary),path)
 if(ARTICLE_BASE!=='/fundlix-article/'){
   assert.throws(()=>checkPublicationPage(page(path,object(legacy)+ordinary),path),/Stale owned object data URL/)
   assert.throws(()=>checkPublicationPage(page(path,object('https://hpoenixf.com'+legacy)),path),/Stale owned object data URL/)
 }else{
   checkPublicationPage(page(path,object(legacy)+ordinary),path)
 }
})
