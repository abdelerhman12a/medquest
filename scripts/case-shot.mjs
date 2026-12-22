// Screenshot a MedQuest page (viewport-only, no fullPage) and report geometry
// of the uppercase note blocks (.gamelabel) above the 3D viewport.
import puppeteer from 'puppeteer-core'

const EXEC =
  process.env.CHROME ||
  '/w/chrome/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell'
const BASE = process.env.BASE || 'http://127.0.0.1:3100'
const P = process.env.PAGE || '/case/quantaray-14'
const OUT = process.env.OUT || '/tmp/case-shot'
const WAIT = +(process.env.WAIT || 6000)

const browser = await puppeteer.launch({
  executablePath: EXEC,
  headless: 'shell',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 })

const errors = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 200)))

await page.goto(BASE + P, { waitUntil: 'domcontentloaded', timeout: 45000 })
await new Promise(r => setTimeout(r, WAIT))

const info = await page.evaluate(() => {
  const cur = s => {
    const n = document.querySelector(s)
    if (!n) return null
    const r = n.getBoundingClientRect()
    return { y: Math.round(r.y + scrollY), h: Math.round(r.height) }
  }
  const labels = [...document.querySelectorAll('.gamelabel')].map(n => {
    const r = n.getBoundingClientRect()
    return { text: n.textContent.trim().slice(0, 100), y: Math.round(r.y + scrollY), h: Math.round(r.height) }
  })
  return {
    viewport3d: cur('.viewport3d'),
    casenotes: cur('.casenotes'),
    summary: cur('.casenotes > summary'),
    gamelabels: labels,
    docHeight: document.documentElement.scrollHeight,
  }
})

await page.screenshot({ path: OUT + '-top.png' })

const c3d = info.viewport3d
if (c3d) {
  await page.evaluate(y => window.scrollTo(0, Math.max(0, y - 300)), c3d.y)
  await new Promise(r => setTimeout(r, 800))
  await page.screenshot({ path: OUT + '-3d.png' })
}
console.log(JSON.stringify({ info, errors: errors.slice(0, 6) }, null, 1))
await browser.close()

