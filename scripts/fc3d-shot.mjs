// Screenshot the chart page, crop the bedside 3D canvas to its own file, and
// report every /fullcode3d request that failed or returned non-200.
import puppeteer from 'puppeteer-core'
import fs from 'fs'

const EXEC =
  process.env.CHROME ||
  '/w/chrome/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell'
const BASE = process.env.BASE || 'http://127.0.0.1:3100'
const PATH = process.env.PATH_ || '/chart/bay-2'
const OUT = process.env.OUT || '/tmp/bay3d.png'
const WAIT = +(process.env.WAIT || 16000)

const browser = await puppeteer.launch({
  executablePath: EXEC,
  headless: 'shell',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1100, deviceScaleFactor: 1 })

const bad = []
const errors = []
page.on('console', m => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 300))
})
page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 300)))
page.on('requestfailed', r => {
  if (/fullcode3d/.test(r.url())) bad.push(['failed', r.url(), r.failure()?.errorText])
})
page.on('response', r => {
  if (/fullcode3d/.test(r.url()) && r.status() >= 400) bad.push(['http' + r.status(), r.url()])
})

await page.goto(BASE + PATH, { waitUntil: 'networkidle2', timeout: 90000 })
await new Promise(r => setTimeout(r, WAIT))

const info = await page.evaluate(() => {
  const c = document.querySelector('canvas')
  let box = null
  if (c) {
    const r = c.getBoundingClientRect()
    box = { x: Math.round(r.x), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) }
  }
  return { canvas: c ? [c.clientWidth, c.clientHeight, c.width, c.height] : null, box, debug: window.__fc3d || null }
})

await page.screenshot({ path: OUT.replace(/\.png$/, '_page.png'), fullPage: true })
fs.writeFileSync(OUT.replace(/\.png$/, '.json'), JSON.stringify(info))
console.log(JSON.stringify({ info, bad: bad.slice(0, 20), errors: errors.slice(0, 8) }, null, 1))
await browser.close()

