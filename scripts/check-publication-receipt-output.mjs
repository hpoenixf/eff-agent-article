// A full built artifact, not mock HTML, must pass the same readback routine the
// independent publisher will use. Local fetch only, no network or deployment.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { ARTICLE_BASE, ARTICLE_SITE_URL, PUBLICATION_PROFILE } from '../publication-profile.mjs'
import { preparePublicationLock, stampPublication, verifyPublication } from './publication-receipt.mjs'
const output = resolve('.vitepress/dist')
const lock = await preparePublicationLock()
const receipt = await stampPublication(lock,output,lock.commit)
const fetcher = async href => {
  const url = new URL(href)
  assert.equal(url.origin,new URL(ARTICLE_SITE_URL).origin)
  assert.ok(url.pathname.startsWith(ARTICLE_BASE))
  const path = url.pathname.slice(ARTICLE_BASE.length)
  const file = !path || path.endsWith('/') ? path+'index.html' : /\.[a-z]+$/.test(path) ? path : path+'.html'
  return new Response(await readFile(resolve(output,file)))
}
const checked=await verifyPublication(lock,{publisherCommit:lock.commit,fetcher})
assert.deepEqual(receipt,checked)
console.log(PUBLICATION_PROFILE+' exact publication rehearsal: '+checked.files.length+' editions, '+checked.homepages.length+' homes, '+checked.topics.length+' topics, '+checked.discovery.length+' discovery files')
