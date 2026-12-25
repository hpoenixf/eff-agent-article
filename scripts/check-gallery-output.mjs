import { ARTICLE_BASE, ARTICLE_SITE_URL, PRODUCT_SITE_URL } from '../publication-profile.mjs'
// Real-browser regression for the built bilingual gallery and primary navigation.
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, extname } from 'node:path'
import puppeteer from 'puppeteer'
import { sixLayerNames } from './six-layer-names.mjs'

const root = resolve('.vitepress/dist'), output = resolve('test-output/gallery-navigation')
mkdirSync(output, { recursive: true })
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' }
const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost')
  const relative = decodeURIComponent(url.pathname).replace(new RegExp('^'+ARTICLE_BASE), '')
  let file = resolve(root, relative || 'index.html')
  if (!file.startsWith(root + '/') && file !== root) { response.writeHead(403).end(); return }
  if (file.endsWith('/')) file += 'index.html'
  if (!extname(file)) file += '.html'
  if (!existsSync(file)) { response.writeHead(404).end(); return }
  response.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' })
  response.end(readFileSync(file))
})
await new Promise(done => server.listen(0, '127.0.0.1', done))
const base = `http://127.0.0.1:${server.address().port}${ARTICLE_BASE}`
const chrome = process.env.MERMAID_CHROME_PATH || ['/opt/google/chrome/chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync)
let browser
const observations = []
try {
  browser = await puppeteer.launch({ executablePath: chrome, headless: true,
    args: process.env.CI ? ['--no-sandbox', '--disable-setuid-sandbox'] : [] })
  for (const language of ['zh', 'en']) for (const width of [1440, 390]) {
    const prefix = language === 'en' ? 'en/' : ''
    const page = await browser.newPage()
    await page.setViewport({ width, height: 1000, deviceScaleFactor: 1 })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(base + prefix + 'gallery#stage=deep', { waitUntil: 'networkidle0' })
    await page.waitForSelector('#gallery-tab-deep[aria-selected="true"]')
    assert.equal(await page.$$eval('.gallery-stages [role="tab"]', nodes => nodes.length), 5)
    await page.focus('#gallery-tab-deep'); await page.keyboard.press('ArrowRight')
    await page.waitForSelector('#gallery-tab-workshop[aria-selected="true"]')
    assert.ok(page.url().endsWith('gallery#stage=workshop'))
    await page.waitForFunction(() => {
      const image = document.querySelector('.gallery-workshop-map img')
      return image?.complete && image.naturalWidth > 0
    })
    const src = await page.$eval('.gallery-workshop-map img', image => image.currentSrc)
    assert.ok(src.endsWith(`six-layers-${language}${width < 640 ? '-mobile' : ''}.svg`), src)
    assert.ok(await page.$eval('.gallery-workshop-map img', image => image.complete && image.naturalWidth > 0))
    // Check the actual rendered SVG labels and geometry as well as the enclosing page.
    const svgPage = await browser.newPage()
    await svgPage.goto(src, { waitUntil: 'networkidle0' })
    const geometry = await svgPage.evaluate(async () => {
      await document.fonts.ready
      const box = document.documentElement.viewBox.baseVal
      return {
        layers: [...document.querySelectorAll('g[data-layer-id]')].map(node => ({ id: node.dataset.layerId, name: node.dataset.layerName, top: Number(node.dataset.layerTop) })),
        overflow: [...document.querySelectorAll('text')].map(node => ({ label: node.textContent, box: node.getBBox() })).filter(({ box: b }) => b.x < 0 || b.y < 0 || b.x + b.width > box.width || b.y + b.height > box.height).map(node => node.label)
      }
    })
    assert.deepEqual(geometry.layers.map(layer => ({ id: layer.id, name: layer.name })), sixLayerNames.map(layer => ({ id: layer.id, name: layer[language] })))
    assert.ok(geometry.layers.every((layer, index) => !index || layer.top > geometry.layers[index - 1].top))
    assert.deepEqual(geometry.overflow, [], 'Actual SVG text must fit the canvas')
    await svgPage.close()
    await page.focus('#gallery-tab-workshop'); await page.keyboard.press('ArrowRight')
    await page.waitForSelector('#gallery-tab-panorama[aria-selected="true"]')
    const currentMap = ARTICLE_BASE + 'visuals/fundlix/module-map' + (language === 'zh' ? '.zh-CN' : '') + '.svg'
    await page.waitForFunction(expected => {
      const object = document.querySelector('object.gallery-stage-map')
      return object?.getAttribute('data') === expected && object?.contentDocument?.querySelectorAll('a')?.length === 49
    }, {}, currentMap)
    assert.ok(await page.$eval('.gallery-links a[href="' + ARTICLE_BASE + prefix + 'fundlix#module-map"]', node => node.getBoundingClientRect().width > 0))
    await page.focus('#gallery-tab-panorama'); await page.keyboard.press('ArrowLeft')
    await page.waitForSelector('#gallery-tab-workshop[aria-selected="true"]')
    await page.waitForFunction(() => document.querySelector('.gallery-workshop-map img')?.complete)
    const target = ARTICLE_BASE + prefix + 'catalog'
    if (width > 959) {
      assert.equal(await page.$eval('.VPNavBarMenu a', node => node.getAttribute('href')), target)
      assert.ok(await page.$eval('.VPNavBarMenu', node => node.getBoundingClientRect().width > 0))
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
    assert.equal(overflow, false, `${language} ${width}: horizontal overflow`)
    await page.screenshot({ path: output + `/${language}-${width}.png`, fullPage: true })
    // Closing and reopening must restore scrolling and avoid a stale fullscreen overlay.
    for (let attempt = 0; attempt < 2; attempt++) {
      await page.click('.panorama-toolbar button[aria-haspopup="dialog"]')
      await page.waitForSelector('dialog[open]')
      assert.equal(await page.$eval('dialog[open] object', node => node.getAttribute('data')), ARTICLE_BASE + 'diagrams/open-workshop/six-layers-' + language + '.svg')
      await page.keyboard.press('Escape')
      await page.waitForFunction(() => !document.querySelector('dialog[open]'))
      assert.notEqual(await page.evaluate(() => document.documentElement.style.overflow), 'hidden')
    }
    if (width < 960) {
      await page.click('.VPNavBarHamburger')
      await page.waitForSelector('.VPNavScreenMenuLink')
      await page.waitForFunction(() => {
        const menu = document.querySelector('.VPNavScreen')
        return menu && getComputedStyle(menu).opacity === '1'
      })
      const visibleCatalogueLinks = await page.$$eval('.VPNavScreen a', (nodes, href) => nodes.filter(node => node.getAttribute('href') === href && node.getBoundingClientRect().height > 0).length, target)
      assert.equal(visibleCatalogueLinks, 1, 'The mobile menu must have one visible catalogue entry')
      await page.screenshot({ path: output + `/${language}-${width}-menu.png`, fullPage: false })
      await page.click('.VPNavScreen .reading-directory > a[href="' + target + '"]')
    } else await page.click('.VPNavBarMenu a')
    await page.waitForFunction(expected => location.pathname === expected, {}, target)
    await page.goBack({ waitUntil: 'networkidle0' })
    await page.waitForSelector('#gallery-tab-workshop[aria-selected="true"]')
    await page.reload({ waitUntil: 'networkidle0' })
    await page.waitForSelector('#gallery-tab-workshop[aria-selected="true"]')
    assert.deepEqual(errors, [])
    observations.push({ language, width, tabs: 5, picture: src.split('/').at(-1), catalogue: target, closeReopen: true, backAndRefresh: true, horizontalOverflow: false, canonicalLayerNames: true, verticalLayerOrder: true, svgTextWithinCanvas: true })
    await page.close()
  }
  writeFileSync(output + '/verified.json', JSON.stringify({ observations }, null, 2) + '\n')
  console.log('Gallery and primary navigation: bilingual desktop/mobile browser checks passed')
} finally {
  await browser?.close()
  await new Promise(done => server.close(done))
}
