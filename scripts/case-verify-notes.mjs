// Verify the case page: no disclaimer stack above the 3D, notes preserved in the
// bottom "Case notes" disclosure. Prints data first (never lost to a screenshot crash),
// then attempts screenshots inside try/catch.
import puppeteer from 'puppeteer-core'

const EXEC =
  process.env.CHROME ||
  '/w/chrome/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell'
const BASE = process.env.BASE || 'http://127.0.0.1:3100'
const P = process.env.PAGE || '/case/quantaray-14'
const OUT = process.env.OUT || '/tmp/verify'

const browser = await puppeteer.launch({
  executablePath: EXEC,
  headless: 'shell',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 })
const errors = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)) })
page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 160)))

await page.goto(BASE + P, { waitUntil: 'domcontentloaded', timeout: 45000 })
await new Promise(r => setTimeout(r, 6000))

const data = await page.evaluate(() => {
  const v = document.querySelector('.viewport3d')?.getBoundingClientRect()
  const vY = v ? Math.round(v.y + scrollY) : null
  const d = document.querySelector('details.casenotes')
  const labs = [...document.querySelectorAll('.gamelabel')].map(n => ({ t: n.textContent.trim().slice(0, 60), y: Math.round(n.getBoundingClientRect().y + scrollY) }))
  const before = {
    viewport3dY: vY,
    notesOpenByDefault: d ? d.open : null,
    notesY: d ? Math.round(d.getBoundingClientRect().y + scrollY) : null,
    docHeight: document.documentElement.scrollHeight,
    capsBlocksAbove3d: labs.filter(l => vY && l.y < vY),
  }
  let notes = null
  if (d) {
    d.open = true
    notes = {
      summary: d.querySelector('summary')?.textContent.trim(),
      lines: [...d.querySelectorAll('p')].map(p => p.textContent.trim()),
      heightOpen: Math.round(d.getBoundingClientRect().height),
    }
  }
  return { before, notes }
})

console.log(JSON.stringify({ ...data, errors: errors.slice(0, 5) }, null, 1))

async function shot(file) {
  try { await page.screenshot({ path: file }); return 'ok' }
  catch (e) { return 'failed: ' + e.message.slice(0, 60) }
}

await page.evaluate(() => window.scrollTo(0, 0))
await new Promise(r => setTimeout(r, 500))
const s1 = await shot(OUT + '-top.png')
await page.evaluate(() => document.querySelector('details.casenotes')?.scrollIntoView({ block: 'center' }))
await new Promise(r => setTimeout(r, 900))
const s2 = await shot(OUT + '-bottom-open.png')
console.log(JSON.stringify({ s1, s2 }))
await browser.close()

