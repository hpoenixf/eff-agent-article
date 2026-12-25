// Source-owned article publication contract. The independent website publisher
// imports this module rather than keeping a divergent list of article editions.
// The existing personal-blog host can keep its legacy release contract.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fromHtmlIsomorphic } from 'hast-util-from-html-isomorphic'
import { collections, historicalEditions } from '../book.mjs'
import { englishArticleSlugs, historicalEnglishArticleSlugs } from '../book.en.mjs'
import { canonicalUrl, languageAlternates } from '../seo-routes.mjs'
import { PUBLICATION_PROFILE, ARTICLE_BASE, ARTICLE_SITE_URL, migrateOwnedUrl } from '../publication-profile.mjs'

const sourceRoot = fileURLToPath(new URL('../', import.meta.url))
const repository = 'hpoenixf/fundlix-article'
const hex = /^[a-f0-9]{40}$/
const bytesHash = /^[a-f0-9]{64}$/
const pathPattern = /^(?:en\/)?articles\/[a-z0-9][a-z0-9-]*\.md$/
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const git = (...args) => execFileSync('git', ['-C', sourceRoot, ...args])
const currentHead = () => git('rev-parse', 'HEAD').toString().trim()
const currentTree = () => git('rev-parse', 'HEAD^{tree}').toString().trim()
const homepages = ['', 'en/'].map(locale => ({path:locale+'index.md',htmlPath:locale+'index.html',url:ARTICLE_SITE_URL+locale}))
const topics = ['', 'en/'].map(locale => ({path:locale+'fundlix.md',htmlPath:locale+'fundlix.html',url:ARTICLE_SITE_URL+locale+'fundlix'}))
const discovery = ['sitemap.xml','feed.xml','en/feed.xml','llms.txt']

export function expectedEditions() {
  const slugs = collections.flatMap(c=>c.chapters.flatMap(ch=>ch.items.map(([slug])=>slug)))
  assert.equal(new Set(slugs).size,slugs.length,'Duplicate canonical catalogue entry')
  const editions = new Map()
  function append(path,target=path){
    assert.match(path,pathPattern);assert.match(target,pathPattern)
    assert.ok(!editions.has(path),'Duplicate source edition: '+path)
    editions.set(path,target)
  }
  for(const slug of slugs) append('articles/'+slug+'.md')
  assert.equal(new Set(englishArticleSlugs).size,englishArticleSlugs.length)
  for(const slug of englishArticleSlugs){
    assert.ok(editions.has('articles/'+slug+'.md'),'English edition without Chinese canonical')
    append('en/articles/'+slug+'.md')
  }
  for(const [old,current] of Object.entries(historicalEditions)){
    const target='articles/'+current+'.md'
    assert.equal(editions.get(target),target,'Historical target is not canonical')
    append('articles/'+old+'.md',target)
  }
  assert.equal(new Set(historicalEnglishArticleSlugs).size,historicalEnglishArticleSlugs.length)
  for(const old of historicalEnglishArticleSlugs){
    assert.ok(Object.hasOwn(historicalEditions,old),'Unregistered historical English edition')
    const target='en/articles/'+historicalEditions[old]+'.md'
    assert.equal(editions.get(target),target,'Historical English target is not canonical')
    append('en/articles/'+old+'.md',target)
  }
  return new Map([...editions].sort(([a],[b])=>a.localeCompare(b,'en')))
}

function assertIdentity(lock){
  assert.equal(lock.schemaVersion,1)
  assert.equal(lock.repository,repository)
  assert.equal(lock.profile,PUBLICATION_PROFILE)
  assert.equal(lock.baseUrl,ARTICLE_SITE_URL)
  assert.match(lock.commit,hex);assert.match(lock.tree,hex)
  assert.equal(lock.commit,currentHead(),'Wrong checked-out article source')
  assert.equal(lock.tree,currentTree(),'Wrong checked-out article tree')
  const expected=expectedEditions()
  assert.ok(Array.isArray(lock.files))
  assert.equal(lock.files.length,expected.size,'Incomplete article source lock')
  const observed=new Set()
  for(const file of lock.files){
    assert.match(file.path,pathPattern);assert.match(file.sha256,bytesHash)
    assert.ok(!observed.has(file.path),'Duplicate source lock path')
    observed.add(file.path)
    assert.equal(file.canonicalPath??file.path,expected.get(file.path),'Unexpected canonical or history target')
  }
}

async function sourceBytes(path,commit){
  const committed=git('show',commit+':'+path)
  const local=await readFile(resolve(sourceRoot,path))
  assert.ok(local.equals(committed),'Working source differs from exact committed bytes: '+path)
  return local
}
export async function preparePublicationLock(){
  assert.equal(git('status','--porcelain','--untracked-files=no').toString().trim(),'',
    'Tracked source must be clean when preparing a release lock')
  const commit=currentHead(),tree=currentTree()
  const files=[]
  for(const [path,target] of expectedEditions()){
    const sha256=digest(await sourceBytes(path,commit))
    files.push({path,sha256,...(path===target?{}:{canonicalPath:target})})
  }
  const lock={schemaVersion:1,repository,profile:PUBLICATION_PROFILE,baseUrl:ARTICLE_SITE_URL,commit,tree,files}
  assertIdentity(lock)
  return lock
}
export async function verifySourceLock(lock){
  assertIdentity(lock)
  // Importing this module from the exact locked checkout is part of the contract.
  // Generated untracked artifacts may exist, but tracked publication authority must not drift.
  assert.equal(git('status','--porcelain','--untracked-files=no').toString().trim(),'',
    'Tracked source changed since checkout')
  for(const file of lock.files){
    assert.equal(digest(await sourceBytes(file.path,lock.commit)),file.sha256,'Wrong source body: '+file.path)
  }
}

function activeElements(html,tag){
  // Use the same browser-compatible HTML parsing contract as the existing
  // legacy host. SSR markup can contain duplicate presentation attributes;
  // parser normalization must not hide duplicate active link elements.
  const found=[]
  function walk(node){
    if(node.type==='element'){
      if(['script','style','noscript','template'].includes(node.tagName))return
      if(node.tagName===tag)found.push(node.properties??{})
    }
    for(const child of node.children??[])walk(child)
  }
  walk(fromHtmlIsomorphic(html))
  return found
}
function hasRel(link,rel){return Array.isArray(link.rel)&&link.rel.includes(rel)}
function checkCanonical(html,path){
  const links=activeElements(html,'link')
  const canonical=links.filter(l=>hasRel(l,'canonical'))
  assert.equal(canonical.length,1,'Expected one active canonical: '+path)
  assert.equal(canonical[0].href,canonicalUrl(path),'Wrong canonical: '+path)
  const alternates=links.filter(l=>hasRel(l,'alternate')&&l.hrefLang).map(l=>[l.hrefLang,l.href]).sort()
  const expected=languageAlternates(path,p=>existsSync(resolve(sourceRoot,p))).map(([,attrs])=>[attrs.hreflang,attrs.href]).sort()
  assert.deepEqual(alternates,expected,'Wrong language alternates: '+path)
}
function checkHomepage(html,path){
  const anchors=activeElements(html,'a')
  const prefix=path.startsWith('en/')?'en/':''
  for(const href of [ARTICLE_BASE+prefix+'fundlix',ARTICLE_BASE+prefix+'recommended',ARTICLE_BASE+'about']){
    assert.ok(anchors.some(a=>a.href===href),'Missing live homepage entry: '+href)
  }
}
function checkBody(html,path){
  checkCanonical(html,path)
  if(path.endsWith('index.md'))checkHomepage(html,path)
  // Embedded maps are active assets, not ordinary application data-* fields.
  // A brand receipt must not certify a page that still requests the legacy
  // article mount, even if canonical and fallback anchor links are correct.
  for(const object of activeElements(html,'object')){
    if(typeof object.data==='string'){
      assert.equal(object.data,migrateOwnedUrl(object.data),'Stale owned object data URL: '+path)
    }
  }
}
export function checkPublicationPage(html,path){checkBody(html,path)}

export async function stampPublication(lock,output,publisherCommit){
  assert.match(publisherCommit,hex,'Publisher commit must be pinned')
  await verifySourceLock(lock)
  const files=[]
  for(const source of lock.files){
    const htmlPath=source.path.replace(/\.md$/,'.html')
    const html=await readFile(resolve(output,htmlPath))
    checkBody(html.toString('utf8'),source.path)
    files.push({path:source.path,sourceSha256:source.sha256,htmlPath,htmlSha256:digest(html)})
  }
  const readSpecial=async page=>{
    const html=await readFile(resolve(output,page.htmlPath))
    checkBody(html.toString('utf8'),page.path)
    return {path:page.path,sourceSha256:digest(await sourceBytes(page.path,lock.commit)),htmlPath:page.htmlPath,htmlSha256:digest(html)}
  }
  const homepageReceipts=await Promise.all(homepages.map(readSpecial))
  const topicReceipts=await Promise.all(topics.map(readSpecial))
  const discoveryReceipts=await Promise.all(discovery.map(async path=>({path,sha256:digest(await readFile(resolve(output,path)))})))
  const receipt={schemaVersion:1,repository,profile:PUBLICATION_PROFILE,baseUrl:ARTICLE_SITE_URL,sourceCommit:lock.commit,sourceTree:lock.tree,publisherCommit,files,homepages:homepageReceipts,topics:topicReceipts,discovery:discoveryReceipts}
  await writeFile(resolve(output,'reader-release.json'),JSON.stringify(receipt,null,2)+'\n')
  return receipt
}
export async function verifyPublication(lock,{publisherCommit,fetcher=fetch}={}){
  await verifySourceLock(lock)
  if(publisherCommit!==undefined)assert.match(publisherCommit,hex)
  const get=async url=>{
    const res=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(30000),headers:{'cache-control':'no-cache'}})
    assert.equal(res.status,200,'Public readback returned '+res.status+': '+url)
    return Buffer.from(await res.arrayBuffer())
  }
  const receipt=JSON.parse((await get(ARTICLE_SITE_URL+'reader-release.json')).toString('utf8'))
  assert.equal(receipt.schemaVersion,1);assert.equal(receipt.repository,repository)
  assert.equal(receipt.profile,PUBLICATION_PROFILE);assert.equal(receipt.baseUrl,ARTICLE_SITE_URL)
  assert.equal(receipt.sourceCommit,lock.commit);assert.equal(receipt.sourceTree,lock.tree)
  assert.match(receipt.publisherCommit,hex)
  if(publisherCommit!==undefined)assert.equal(receipt.publisherCommit,publisherCommit)
  assert.equal(receipt.files.length,lock.files.length)
  const verifyPage=async (entry,sourcePath,url,sourceSha256,htmlPath)=>{
    assert.equal(entry?.sourceSha256,sourceSha256,'Wrong source fingerprint: '+sourcePath)
    assert.equal(entry?.htmlPath,htmlPath,'Wrong HTML path: '+sourcePath)
    assert.match(entry?.htmlSha256??'',bytesHash)
    const html=await get(url)
    assert.equal(digest(html),entry.htmlSha256,'Stale public body: '+sourcePath)
    checkBody(html.toString('utf8'),sourcePath)
  }
  for(const file of lock.files){
    const entry=receipt.files.find(e=>e.path===file.path)
    await verifyPage(entry,file.path,ARTICLE_SITE_URL+file.path.replace(/\.md$/,''),file.sha256,file.path.replace(/\.md$/,'.html'))
  }
  for(const [pages,entries] of [[homepages,receipt.homepages],[topics,receipt.topics]]){
    assert.equal(entries?.length,pages.length)
    for(const page of pages)await verifyPage(entries.find(e=>e.path===page.path),page.path,page.url,digest(await sourceBytes(page.path,lock.commit)),page.htmlPath)
  }
  assert.equal(receipt.discovery?.length,discovery.length)
  for(const path of discovery){
    const entry=receipt.discovery.find(e=>e.path===path)
    assert.match(entry?.sha256??'',bytesHash)
    assert.equal(digest(await get(ARTICLE_SITE_URL+path)),entry.sha256,'Stale discovery file: '+path)
  }
  return receipt
}
