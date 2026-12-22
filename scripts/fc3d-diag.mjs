// Lab: opens /diag.html on a plain static server (not the Next app), prints the
// measured JSON and screenshots the canvas for a given camera preset.
//   node scripts/fc3d-diag.mjs [view] [outPrefix]
import puppeteer from 'puppeteer-core'

const EXEC =
  process.env.CHROME ||
  '/w/chrome/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell'
const BASE = process.env.BASE || 'http://127.0.0.1:8099'
const view = process.argv[2] || 'bedside'
const out = process.argv[3] || '/tmp/diag'

const browser = await puppeteer.launch({
  executablePath: EXEC,
  headless: 'shell',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1200, height: 520, deviceScaleFactor: 1 })
const errs = []
page.on('pageerror', e => errs.push(e.message.slice(0, 300)))
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)) })
page.on('requestfailed', r => errs.push('reqfail ' + r.url() + ' ' + (r.failure()?.errorText || '')))

await page.goto(BASE + '/diag.html', { waitUntil: 'networkidle2', timeout: 90000 })
try {
  await page.waitForFunction('window.__ready === true || window.__err', { timeout: 90000 })
} catch (e) {
  console.log(JSON.stringify({ waited: false, errs }, null, 1))
}
const diag = await page.evaluate(() => window.__diag || { err: window.__err })
await page.evaluate(v => window.__view(v), view)
await new Promise(r => setTimeout(r, 700))
await page.evaluate(v => window.__view(v), view)
const path = `${out}_${view}.png`
await (await page.$('#c')).screenshot({ path })
console.log(JSON.stringify({ diag, errs: errs.slice(0, 8), path }, null, 1))
await browser.close()

