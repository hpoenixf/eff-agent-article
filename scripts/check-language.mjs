import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { isEnglishSitePath, localizedSitePath, sharedEnglishCatalogPages, sharedEnglishCatalogPath } from '../language-routing.mjs'
const translations = ['tool-results-outside-model-context', '011-model-understands-code-authorizes', '017-prompt-to-answer-six-layer-panorama']
const testCases = [
  ['', 'en', '/en/'],
  ['modules', 'en', '/en/modules'],
  ['engineering', 'en', '/en/engineering'],
  ['application', 'en', '/en/application'],
  ['recommended', 'en', '/en/recommended'],
  ['en/recommended', 'zh', '/recommended'],
  ['en/application', 'zh', '/application'],
  ['en/engineering', 'zh', '/engineering'],
  ['en/articles/tool-results-outside-model-context', 'zh', '/articles/tool-results-outside-model-context'],
  ['articles/tool-results-outside-model-context', 'en', '/en/articles/tool-results-outside-model-context'],
  ['articles/partial-is-not-complete', 'en', '/en/articles/tool-results-outside-model-context'],
  ['articles/017-prompt-to-answer-six-layer-panorama', 'en', '/en/articles/017-prompt-to-answer-six-layer-panorama'],
  ['en/articles/017-prompt-to-answer-six-layer-panorama', 'zh', '/articles/017-prompt-to-answer-six-layer-panorama'],
  ['articles/017-prompt-to-answer-six-layer-panorama-v1', 'en', null],
  ['en/articles/partial-is-not-complete', 'zh', '/articles/tool-results-outside-model-context'],
  ['articles/010-agent-first-brakes', 'en', '/en/articles/011-model-understands-code-authorizes'],
  ['articles/honest-agent-failure-semantics', 'zh', '/articles/agent-veto-authority-and-run-termination'],
  ['articles/honest-agent-failure-semantics', 'en', null],
  ['articles/unavailable-is-correct', 'en', null],
  ['en/articles/unavailable-is-correct', 'en', null],
  ['en/fintech', 'en', '/en/fintech'],
  ['panorama', 'en', '/en/panorama'],
  ['en/panorama', 'zh', '/panorama'],
  ['en/panorama', 'en', '/en/panorama'],
  ['financial-research-backlog', 'en', '/en/financial-research-backlog'],
  ['en/financial-research-backlog', 'zh', '/financial-research-backlog'],
  ['en/financial-research-backlog', 'en', '/en/financial-research-backlog'],
  ['articles/unavailable-is-correct', 'zh', '/articles/unavailable-is-correct'],
  ['/catalog.html', 'en', '/en/catalog']
]
for (const [path, language, expected] of testCases) {
  assert.equal(localizedSitePath(path, language, translations), expected, path + ':' + language)
}
assert.equal(sharedEnglishCatalogPages.length, 7)
assert.ok(existsSync(new URL('../en/catalog.md', import.meta.url)))
for (const path of sharedEnglishCatalogPages) {
  assert.ok(existsSync(new URL('../' + path + '.md', import.meta.url)), path)
  assert.ok(!existsSync(new URL('../en/' + path + '.md', import.meta.url)), path + ' has a real English page')
  assert.equal(localizedSitePath(path, 'en', translations), null, path)
  assert.equal(sharedEnglishCatalogPath(path), '/en/catalog', path)
  assert.equal(sharedEnglishCatalogPath('/' + path + '.html'), '/en/catalog', path)
}
for (const path of ['', 'catalog', 'en/catalog', 'fundlix', 'unknown',
  'articles/tool-results-outside-model-context', 'articles/017-prompt-to-answer-six-layer-panorama-v1',
  'en/about', 'about/extra', 'https://fundlix.net/article/about', 'glossary', 'en/glossary']) {
  assert.equal(sharedEnglishCatalogPath(path), null, path)
}
// Actual companion editions and glossary are published in both languages.
const guide = 'public/downloads/ai-coding-quality-panorama/practice-guide'
for (const [zh, en] of [['glossary', 'en/glossary'], [guide + '.zh', guide + '.en']]) {
  for (const [path, english] of [[zh, false], [en, true]]) {
    assert.ok(existsSync(new URL('../' + path + '.md', import.meta.url)), path)
    assert.equal(localizedSitePath(path, 'zh', translations), '/' + zh, path + ':zh')
    assert.equal(localizedSitePath('/' + path + '.html', 'en', translations), '/' + en, path + ':en')
    assert.equal(isEnglishSitePath(path), english, path)
    assert.equal(isEnglishSitePath('/' + path + '.html'), english, path)
    assert.equal(sharedEnglishCatalogPath(path), null, path)
  }
}
assert.equal(isEnglishSitePath('en'), true)
assert.equal(isEnglishSitePath('en/articles/example'), true)
assert.equal(isEnglishSitePath('public/downloads/other.en'), false)
console.log('Locale path and untranslated fallback routing validated.')
