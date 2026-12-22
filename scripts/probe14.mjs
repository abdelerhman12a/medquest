// Visual + geometry probe for /case/quantaray-14.
// usage: node scripts/probe14.mjs <base> <out.png> [w] [h]
import fs from 'node:fs'
import os from 'node:os'
import puppeteer from 'puppeteer-core'

const BASE = process.argv[2] || 'http://127.0.0.1:3313'
const OUT = process.argv[3] || '/tmp/probe14.png'
const W = +(process.argv[4] || 1280)
const H = +(process.argv[5] || 1000)
const CHROME = `${os.homedir()}/.cache/puppeteer/chrome/linux-148.0.7778.97/chrome-linux64/chrome`
const sleep = ms => new Promise(r => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 })
const errors = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)) })
page.on('pageerror', e => errors.push(String(e).slice(0, 160)))

await page.goto(`${BASE}/case/quantaray-14`, { waitUntil: 'domcontentloaded', timeout: 90000 })
await page.waitForFunction(() => window.__fc3d && window.__fc3dfit, { timeout: 90000 }).catch(() => {})
await sleep(3000)

const info = await page.evaluate(() => {
  const c = document.querySelector('.stage3d canvas')
  const grp = document.querySelector('.stage3d')
  const hud = document.querySelector('.hud .phase')
  const rect = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } }
  const fit = window.__fc3dfit || {}
  const cr = rect(c), hr = rect(hud)
  let box = null, overlap = null
  if (cr && fit.ndc && fit.ndc.length === 4) {
    const [x0, x1, y0, y1] = fit.ndc
    box = {
      left: Math.round(cr.x + cr.w * (1 + x0) / 2),
      right: Math.round(cr.x + cr.w * (1 + x1) / 2),
      top: Math.round(cr.y + cr.h * (1 - y1) / 2),
      bottom: Math.round(cr.y + cr.h * (1 - y0) / 2),
    }
    if (hr) overlap = !(box.right < hr.x || box.left > hr.x + hr.w || box.bottom < hr.y || box.top > hr.y + hr.h)
  }
  return {
    pose: window.__fc3d || null,
    fit,
    canvas: cr, hud: hr, patientBox: box, hudOverlap: overlap,
    canvasAria: c ? c.getAttribute('aria-label') : 'no-canvas',
    canvasRole: c ? c.getAttribute('role') : null,
    groupAria: grp ? (grp.getAttribute('aria-label') || '').slice(0, 70) : null,
  }
})
console.log(JSON.stringify(info))
console.log('errors', JSON.stringify(errors.slice(0, 4)))
await page.screenshot({ path: OUT })
await browser.close()
console.log('shot', OUT, fs.existsSync(OUT))

