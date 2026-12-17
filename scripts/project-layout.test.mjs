import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { topicGroups, recentModuleArticles, versions, recentVersions, qualification, projectRepo, repo } from '../open-etf-topic.mjs'
const coverage = JSON.parse(readFileSync(new URL('../data/open-etf-agent/article-coverage.json', import.meta.url),'utf8'))
const receipts = JSON.parse(readFileSync(new URL('../data/open-etf-agent/article-coverage-receipts.json', import.meta.url),'utf8'))
const lineage = JSON.parse(readFileSync(new URL('../data/open-etf-agent/versions.json', import.meta.url),'utf8'))
const component = readFileSync(new URL('../.vitepress/theme/OpenEtfTopic.vue', import.meta.url), 'utf8')
test('recent modules join existing catalog fields in both languages, without new qualification', () => {
  const moduleSlugs = new Set(topicGroups().filter(g=>!g.relatedReading).flatMap(g=>g.articles.map(a=>a.slug)))
  const expected = coverage.articles.filter(row=>moduleSlugs.has(row.slug)).map((row,index)=>({slug:row.slug,index,since:[row,...(row.additionalTargets || [])].filter(slice=>slice.status==='verified').map(slice=>lineage.targets[slice.target]?.since).filter(Boolean).sort((a,b)=>b.localeCompare(a,undefined,{numeric:true}))[0]})).filter(row=>row.since).sort((a,b)=>b.since.localeCompare(a.since,undefined,{numeric:true}) || a.index-b.index).slice(0,3).map(row=>row.slug)
  for (const language of ['en', 'zh']) {
    const rows = recentModuleArticles(language)
    const all = topicGroups(language).flatMap(g => g.articles)
    assert.equal(rows.length, 3)
    assert.deepEqual(rows.map(r => r.slug), expected)
    for (const row of rows) {
      assert.deepEqual(row, all.find(a => a.slug === row.slug))
      assert.ok(row.href.startsWith(language === 'en' ? '/en/articles/' : '/articles/'))
    }
    for (const row of rows) {
      const record=coverage.articles.find(a=>a.slug===row.slug)
      const q=coverage.qualifications?.[coverage.targetEvidence?.[record.target]]
      if(record.status==='verified') {
        assert.equal(row.status,'limited')
        const realTen=q?.kind==='independent-scenario' && ['shared-admission','schedule-occurrence'].includes(q.scenario)
        assert.equal(row.evidence,`https://github.com/${coverage.repository}/blob/${realTen ? q.evidenceCommit : q?.commit || receipts.sourceCommit}/${realTen ? q.receipt.path : lineage.targets[record.target].evidencePath}`)
      } else assert.equal(row.evidence,null)
    }
    assert.deepEqual(all.filter(r=>r.status==='limited').map(r=>r.slug).sort(),coverage.articles.filter(a=>[a,...(a.additionalTargets || [])].some(slice=>slice.status==='verified')).map(a=>a.slug).sort())
  }
  assert.equal(qualification.semanticStatus, 'unreviewed')
})
test('three recent versions use numeric descending order without losing history', () => {
  const descending = [...versions].sort((a,b) => b.version.localeCompare(a.version, undefined, { numeric:true }))
  assert.deepEqual(recentVersions, descending.slice(0,3))
  assert.equal(recentVersions.length, Math.min(3, versions.length))
  assert.ok(versions.findIndex(v => v.version === '0.9') < versions.findIndex(v => v.version === '0.10'))
})
test('importance order and primary actions precede full historical evidence', () => {
  const positions = ['oet-hero', 'id="reading"', 'id="quickstart"', 'id="versions"', 'id="mechanisms-title"', 'id="coverage-reading"', 'oet-footer'].map(s => component.indexOf(s))
  assert.ok(positions.every((p,i) => p >= 0 && (i === 0 || p > positions[i-1])))
  for(const fragment of ['href="#reading"','href="#quickstart"',"'/en/catalog' : '/catalog'", "projectRepo + '/releases'",'v-for="version in versions"','v-for="article in group.articles"','v-for="article in recentArticles"']) assert.ok(component.includes(fragment), fragment)
  assert.equal((component.match(/<details\b/g)||[]).length,2)
  assert.equal((component.match(/<summary>/g)||[]).length,2)
  assert.doesNotMatch(component, /<details[^>]*\bopen(?:\s|=|>)/)
})
test('keyboard, clipboard fallback, responsive and evidence affordances remain explicit', () => {
  for(const fragment of ['summary:focus-visible','button:focus-visible','@media(max-width:760px)','role="status"','navigator.clipboard.writeText(quickstart)',"copyState.value = 'select'",'tabindex="0"','XERJ contributor badge','qualification.commit','qualification.sourceCommit','withBase(topicPath(\'zh\'))']) assert.ok(component.includes(fragment), fragment)
  assert.match(component,/not article publication date/)
  assert.match(component,/not a formal release, production readiness or model quality/)
})


test('legacy target identities and original receipt bytes are retained, not upgraded in place',()=>{
 const bytes=readFileSync(new URL('../data/open-etf-agent/article-coverage-receipts.json',import.meta.url))
 const blob=createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`),bytes])).digest('hex')
 assert.equal(blob,'b1e01448648c46def63880b263e2dac057bacc51')
 for(const [id,result] of Object.entries(receipts.results)) {
  assert.deepEqual(coverage.targets[id],result.target)
  assert.equal(coverage.qualifications[coverage.targetEvidence[id]].commit,receipts.sourceCommit)
 }
 const legacyIds=Object.keys(coverage.targets).filter(id=>coverage.qualifications[coverage.targetEvidence[id]].kind==='legacy-runtime')
 assert.deepEqual(legacyIds.sort(),Object.keys(receipts.results).sort())
})


test('one Memory card retains its old slice and displays its independently qualified consumer',()=>{
 for(const language of ['en','zh']) {
  const row=topicGroups(language).flatMap(g=>g.articles).find(a=>a.slug==='026-agent-memory-forget-durable-effects')
  const record=coverage.articles.find(a=>a.slug===row.slug), extra=record.additionalTargets.find(s=>s.target==='memory-consumer')
  const view=row.additionalTargets.find(s=>s.target===extra.target)
  assert.equal(row.since,lineage.targets[record.target].since)
  assert.equal(view.since,lineage.targets[extra.target].since)
  assert.equal(row.evidence,`https://github.com/${coverage.repository}/blob/${receipts.sourceCommit}/${lineage.targets[record.target].evidencePath}`)
  assert.equal(view.evidence,`https://github.com/${coverage.repository}/blob/${coverage.qualifications[coverage.targetEvidence[extra.target]].commit}/${lineage.targets[extra.target].evidencePath}`)
  assert.notEqual(row.evidence,view.evidence)
 }
 assert.ok(component.includes('v-for="slice in article.additionalTargets"'))
})


test('Fundlix is the live GitHub destination without rewriting the fixed evidence', () => {
  assert.equal(projectRepo, 'https://github.com/hpoenixf/fundlix')
  assert.equal(repo, 'https://github.com/hpoenixf/open-etf-agent')
  assert.match(component, /:href="projectRepo"[^>]*>{{ t\('Fundlix on GitHub/)
  for (const page of ['open-etf-agent.md', 'en/open-etf-agent.md']) {
    const markdown = readFileSync(new URL('../' + page, import.meta.url), 'utf8')
    assert.match(markdown, /^title: "Fundlix[:：]/m)
    assert.match(markdown, /<!-- open-module-map:start -->/)
  }
})
