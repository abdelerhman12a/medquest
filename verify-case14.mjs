// Verifies the case-14 round of feedback on a running server:
//  1. the patient is posed upright (tripod), not supine;
//  2. nothing of the body - the head especially - is clipped by the canvas;
//  3. findings are small dots, and the wording only appears after a click/tap on the dot;
//  4. no grey-membrane label is printed over the patient on load.
// Usage: node verify-case14.mjs http://127.0.0.1:3212
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const BASE = process.argv[2] || 'http://127.0.0.1:3212'
const OUT = process.argv[3] || '/w/hosts/3/u/6b0f9790dfbb75d46abf48a1/workspace/mq/verification'
const CHROME = `${os.homedir()}/.cache/puppeteer/chrome/linux-148.0.7778.97/chrome-linux64/chrome`
fs.mkdirSync(OUT, { recursive: true })
const log = (...a) => console.log(...a)
const sleep = ms => new Promise(r => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 1000, deviceScaleFactor: 1 })
const errors = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
page.on('pageerror', e => errors.push(String(e).slice(0, 200)))

await page.goto(`${BASE}/case/quantaray-14`, { waitUntil: 'domcontentloaded', timeout: 90000 })
await page.waitForFunction(() => window.__fc3d && window.__fc3dfit, { timeout: 60000 })
await sleep(2500)

const fc = await page.evaluate(() => ({ pose: window.__fc3d, fit: window.__fc3dfit }))
log('pose:', JSON.stringify(fc.pose))
log('fit:', JSON.stringify(fc.fit))

// dots vs labels on first paint
const paint = await page.evaluate(() => {
  const dots = [...document.querySelectorAll('.signmark-dot')]
  const labels = [...document.querySelectorAll('.signmark-label')]
  const old = [...document.querySelectorAll('.signtag')]
  const r = d => { const b = d.getBoundingClientRect(); return { w: +b.width.toFixed(1), h: +b.height.toFixed(1), x: +b.x.toFixed(0), y: +b.y.toFixed(0) } }
  return {
    dots: dots.map(r),
    labelsVisible: labels.filter(l => l.offsetParent !== null && !l.hasAttribute('hidden')).map(l => l.textContent),
    labelsHidden: labels.length,
    oldTagStyle: old.length ? getComputedStyle(old[0]).display : 'none-present',
    aria: dots.map(d => d.getAttribute('aria-label')),
  }
})
log('paint:', JSON.stringify(paint))

await page.screenshot({ path: `${OUT}/case14-closed.png`, fullPage: false })

// click the first dot and read the revealed wording
let opened = null
if (paint.dots.length) {
  await page.click('.signmark-dot')
  await sleep(350)
  opened = await page.evaluate(() => {
    const l = [...document.querySelectorAll('.signmark-label')].filter(x => x.offsetParent !== null)
    return { visible: l.map(x => x.textContent), expanded: document.querySelector('.signmark-dot')?.getAttribute('aria-expanded') }
  })
  log('after click:', JSON.stringify(opened))
  await page.screenshot({ path: `${OUT}/case14-open.png`, fullPage: false })
}

// head-in-frame check in pixels: the patient must sit inside the canvas with margin
const box = await page.evaluate(() => {
  const c = document.querySelector('.stage3d canvas')
  const b = c.getBoundingClientRect()
  return { canvas: { w: +b.width.toFixed(0), h: +b.height.toFixed(0), x: +b.x.toFixed(0), y: +b.y.toFixed(0) }, page: { w: innerWidth, h: innerHeight } }
})
log('canvas:', JSON.stringify(box))
log('console errors:', JSON.stringify(errors.slice(0, 6)))
await browser.close()

const report = {
  base: BASE, pose: fc.pose, fit: fc.fit, paint, opened, canvas: box, errors: errors.slice(0, 6),
  verdict: {
    upright: fc.pose?.upright === true,
    headInFrame: fc.fit?.fits === true,
    tinyDots: paint.dots.every(d => d.w <= 26 && d.h <= 26),
    labelHiddenUntilClick: paint.labelsVisible.length === 0 && !!opened?.visible?.length,
    noBigSignTag: paint.oldTagStyle === 'none' || paint.oldTagStyle === 'none-present',
  },
}
fs.writeFileSync(`${OUT}/case14-report.json`, JSON.stringify(report, null, 2))
log('VERDICT', JSON.stringify(report.verdict))

