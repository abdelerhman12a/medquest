// Screenshot the 3D viewport of a route, cropped to the canvas container.
// Used to compare /case/<id> lighting against /chart/<id>.
import puppeteer from 'puppeteer-core'
import fs from 'fs'

const EXEC =
  process.env.CHROME ||
  '/w/chrome/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell'
const BASE = process.env.BASE || 'http://127.0.0.1:3100'
const ROUTE = process.env.ROUTE || '/case/quantaray-14'
const OUT = process.env.OUT || '/tmp/route3d.png'
const SEL = process.env.SEL || '.viewport3d, .bedside-canvas'
const WAIT = +(process.env.WAIT || 16000)

const browser = await puppeteer.launch({
  executablePath: EXEC,
  headless: 'shell',
  protocolTimeout: 240000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1100, deviceScaleFactor: 1 })

const errors = []
const glbReqs = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)) })
page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 300)))
page.on('requestfailed', r => { if (/\.(glb|gltf|bin|ktx2|png|jpg|basis)(\?|$)/i.test(r.url())) glbReqs.push(['FAILED', r.url().split('/').pop(), r.failure()?.errorText]) })
page.on('response', r => {
  const u = r.url()
  if (/candidate7|fullcode3d/.test(u)) glbReqs.push([r.status(), u.replace(BASE, '').split('?')[0]])
})

await page.goto(BASE + ROUTE, { waitUntil: 'networkidle2', timeout: 90000 })
// let the glTF load and the camera settle
await new Promise(r => setTimeout(r, WAIT))

const info = await page.evaluate(sel => {
  const el = document.querySelector(sel)
  const canvases = [...document.querySelectorAll('canvas')].map(c => {
    const r = c.getBoundingClientRect()
    return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y + scrollY) }
  })
  return {
    sel: sel, found: !!el,
    box: el ? (r => ({ x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) }))(el.getBoundingClientRect()) : null,
    canvases,
    debug: { fc3d: window.__fc3d || null, patientHeight: window.__patientHeight || null, caseSigns: window.__caseSigns || null },
  }
}, SEL)

if (info.found) {
  const el = await page.$(SEL)
  await el.screenshot({ path: OUT })
} else {
  await page.screenshot({ path: OUT })
}
await page.screenshot({ path: OUT.replace(/\.png$/, '_page.png'), fullPage: true })
fs.writeFileSync(OUT.replace(/\.png$/, '.json'), JSON.stringify({ info, glbReqs, errors }, null, 1))
console.log(JSON.stringify({ info, glb: glbReqs.slice(0, 25), errors: errors.slice(0, 8) }, null, 1))
await browser.close()

