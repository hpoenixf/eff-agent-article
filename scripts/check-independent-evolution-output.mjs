import { ARTICLE_BASE, ARTICLE_SITE_URL, PRODUCT_SITE_URL } from '../publication-profile.mjs'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, extname } from 'node:path'
import puppeteer from 'puppeteer'
import { assertRenderedSvg } from './rendered-svg-identity.mjs'

const root = resolve('.vitepress/dist')
const output = resolve('test-output/independent-evolution')
const slug = 'agent-independent-evolution-panorama'
const names = ['01-change-map','02-exposure','03-layer-map','04-harness','05-delivery','06-time-window','07-factorial','08-eval-rubric','09-unit-economics','10-release']
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json', '.png':'image/png', '.woff2':'font/woff2' }
mkdirSync(output, { recursive: true })
const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).replace(new RegExp('^'+ARTICLE_BASE), '')
  let file = resolve(root, path || 'index.html')
  if (!file.startsWith(root + '/') && file !== root) { response.writeHead(403).end(); return }
  if (file.endsWith('/')) file += 'index.html'
  if (!extname(file)) file += '.html'
  if (!existsSync(file)) { response.writeHead(404).end(); return }
  response.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' })
  response.end(readFileSync(file))
})
await new Promise(done => server.listen(0, '127.0.0.1', done))
const base = 'http://127.0.0.1:' + server.address().port + ARTICLE_BASE
const chrome = process.env.MERMAID_CHROME_PATH || ['/opt/google/chrome/chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync)
const observations = []
let browser
try {
  browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: process.env.CI ? ['--no-sandbox','--disable-setuid-sandbox'] : [] })
  for (const lang of ['zh','en']) {
    const route = (lang === 'en' ? 'en/' : '') + 'articles/' + slug
    const svgPage = await browser.newPage()
    for (const name of names) {
      const path = 'visuals/' + (lang === 'en' ? 'en/' : '') + slug + '/' + name + '.svg'
      const source = readFileSync(path,'utf8')
      assert.doesNotMatch(source, /<script\b|<foreignObject\b|<image\b/i)
      if (lang === 'en') assert.doesNotMatch(source, /[\u3400-\u9fff]/u)
      await svgPage.setContent(source)
      const result = await svgPage.evaluate(async () => {
        await document.fonts.ready
        const svg = document.querySelector('svg'), view = svg.viewBox.baseVal
        const texts = [...svg.querySelectorAll('text')]
        return { title: svg.querySelector('title')?.textContent, desc: svg.querySelector('desc')?.textContent,
          overflow: texts.filter(node => { const b = node.getBBox(); return b.x < -1 || b.y < -1 || b.x + b.width > view.width + 1 || b.y + b.height > view.height + 1 }).map(node => node.textContent) }
      })
      assert.ok(result.title && result.desc, path)
      assert.deepEqual(result.overflow, [], path + ': text outside canvas')
    }
    await svgPage.close()
    for (const width of [1440,375,390]) {
      const page = await browser.newPage()
      await page.setViewport({ width, height: 1000, deviceScaleFactor: 1 })
      const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' })
      assert.equal(response.status(), 200, route)
      const images = (await page.$$('.vp-doc img')).filter(Boolean)
      assert.equal(images.length, names.length, route + ': ten article diagrams')
      for (let i = 0; i < images.length; i++) {
        const img = images[i]
        await img.evaluate(node => { node.loading = 'eager'; node.scrollIntoView({block:'center'}) })
        await page.waitForFunction(node => node.complete && node.naturalWidth > 0, {}, img)
        const d = await img.evaluate(node => { const b = node.getBoundingClientRect(); return { src:node.currentSrc, alt:node.alt, width:b.width, left:b.left, right:b.right } })
        assert.ok(d.alt && d.width > 0 && d.left >= -1 && d.right <= width + 1, JSON.stringify(d))
        const sourcePath = 'visuals/' + (lang === 'en' ? 'en/' : '') + slug + '/' + names[i] + '.svg'
        await assertRenderedSvg(d.src, readFileSync(sourcePath), base, lang + '/' + width + '/' + names[i])
        if (width === 390 || (width === 1440 && i === 2)) await img.screenshot({path:output + '/' + lang + '-' + width + '-' + names[i] + '.png'})
        observations.push({lang, width, figure:names[i], renderedWidth:d.width, alt:d.alt})
      }
      await page.close()
    }
  }
  writeFileSync(output + '/verified.json', JSON.stringify({observations}, null, 2) + '\n')
  console.log('Independent evolution panorama: 20 SVGs measured, 60 rendered images verified on desktop and mobile.')
} finally { await browser?.close(); await new Promise(done => server.close(done)) }
