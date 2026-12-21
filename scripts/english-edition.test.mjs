import test from 'node:test'
import assert from 'node:assert/strict'
import { englishSuggestion } from '../language-routing.mjs'

test('only suggest a published counterpart on Chinese articles for English browsers', () => {
  const suggest = (path, locale = 'en-GB', search = '') => englishSuggestion(path, locale, search, ['example'])
  assert.equal(suggest('articles/example.html'), '/en/articles/example')
  assert.equal(suggest('articles/example', 'en', '?utm_source=x'), '/en/articles/example')
  assert.equal(suggest('articles/example', 'en', '?lang=zh-CN'), null)
  assert.equal(suggest('articles/example', 'zh-TW'), null)
  for (const path of ['en/articles/example', 'articles/missing', 'catalog', '']) assert.equal(suggest(path), null)
})
