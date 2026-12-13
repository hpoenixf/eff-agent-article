import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { assertRenderedSvg } from './rendered-svg-identity.mjs'

const original = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><title>示例</title></svg>')
const other = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><title>other</title></svg>')
const data = bytes => 'data:image/svg+xml;base64,' + bytes.toString('base64')

test('Vite inline SVG and percent-encoded SVG retain identity', async () => {
  const base = 'http://127.0.0.1:1/'
  await assertRenderedSvg(data(original), original, base, 'inline')
  await assertRenderedSvg('data:image/svg+xml,' + encodeURIComponent(original.toString('utf8')), original, base, 'encoded')
  await assert.rejects(assertRenderedSvg(data(other), original, base, 'wrong figure'), /does not match source bytes/)
  await assert.rejects(assertRenderedSvg('data:text/plain;base64,' + original.toString('base64'), original, base, 'wrong MIME'), /expected SVG media type/)
  await assert.rejects(assertRenderedSvg('https://example.invalid/figure.svg', original, base, 'foreign origin'), /unexpected image origin/)
})

test('hashed static SVG is checked by bytes rather than filename', async () => {
  const server = createServer((req, res) => {
    if (req.url === '/assets/figure-a1b2.svg') res.writeHead(200, { 'content-type':'image/svg+xml' }).end(original)
    else if (req.url === '/assets/wrong.svg') res.writeHead(200, { 'content-type':'image/svg+xml' }).end(other)
    else res.writeHead(404).end()
  })
  await new Promise(done => server.listen(0, '127.0.0.1', done))
  try {
    const base = 'http://127.0.0.1:' + server.address().port + '/'
    await assertRenderedSvg('/assets/figure-a1b2.svg', original, base, 'hashed asset')
    await assert.rejects(assertRenderedSvg('/assets/wrong.svg', original, base, 'wrong asset'), /does not match source bytes/)
    await assert.rejects(assertRenderedSvg('/assets/missing.svg', original, base, 'missing asset'), /image fetch status 404/)
  } finally {
    await new Promise(done => server.close(done))
  }
})
