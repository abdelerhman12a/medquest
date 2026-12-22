import puppeteer from 'puppeteer-core'
import fs from 'fs'

const EXEC = process.env.CHROME || '/w/chrome/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell'
const BASE = process.env.BASE || 'http://127.0.0.1:3100'
const ROUTE = process.env.ROUTE || '/case/staph-aureus-abscess'
const OUT = process.env.OUT || '/tmp/mq-meshopt.png'
const WAIT = +(process.env.WAIT || 22000)

const browser = await puppeteer.launch({
  executablePath: EXEC, headless: 'shell', protocolTimeout: 240000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1100, deviceScaleFactor: 1 })
const errors = [], reqs = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 400)) })
page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 400)))
page.on('requestfailed', r => reqs.push(['FAILED', r.url().replace(BASE, ''), r.failure()?.errorText]))
const seen = new Map()
page.on('response', async r => {
  const u = r.url()
  if (!/candidate7|\.glb|\.gltf|_next\/static/.test(u)) return
  let len = 0
  try { len = r.headers()['content-length'] ? +r.headers()['content-length'] : 0 } catch {}
  seen.set(u.replace(BASE, ''), { status: r.status(), len })
})
await page.goto(BASE + ROUTE, { waitUntil: 'networkidle2', timeout: 120000 })
await new Promise(r => setTimeout(r, WAIT))

const info = await page.evaluate(() => {
  const c = [...document.querySelectorAll('canvas')].map(c => { const r = c.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y + scrollY) } })
  const fallback = document.body.innerText.match(/2D|fallback|failed|could not|error/i)
  return { canvases: c, debug: { patientHeight: window.__patientHeight || null, maskAudit: window.__maskAudit || null, fc3d: window.__fc3d || null }, fallbackHit: fallback ? fallback[0] : null }
})
const canvasEl = await page.$('.viewport3d, .bedside-canvas, canvas')
if (canvasEl) await canvasEl.screenshot({ path: OUT }); else await page.screenshot({ path: OUT })
await page.screenshot({ path: OUT.replace(/\.png$/, '_page.png'), fullPage: true })
fs.writeFileSync(OUT.replace(/\.png$/, '.json'), JSON.stringify({ info, seen: [...seen], errors }, null, 1))
console.log(JSON.stringify({ info, seen: [...seen].filter(([k]) => /glb|gltf/.test(k)), errors: errors.slice(0, 10) }, null, 1))
await browser.close()

