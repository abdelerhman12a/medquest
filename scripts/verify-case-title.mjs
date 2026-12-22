import puppeteer from 'puppeteer-core'

const BASE = process.env.BASE || 'http://127.0.0.1:3102'
const exe = process.env.CHROME || '/w/chrome/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell'

const roster = await fetch(`${BASE}/api/cases`).then(r => r.json())
const ids = (roster.cases || roster).map(c => c.id)
const targets = ['quantaray-02', 'quantaray-06', 'quantaray-14', 'staph-aureus-abscess', 'tetanus', 'no-such-case']

const browser = await puppeteer.launch({
  executablePath: exe,
  headless: 'shell',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
const out = []
for (const id of targets) {
  await page.goto(`${BASE}/case/${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await new Promise(r => setTimeout(r, 1500))
  out.push({ id, documentTitle: await page.title(), h1: await page.$eval('title', e => e.textContent) })
}
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 60000 })
out.push({ id: '(home)', documentTitle: await page.title() })
console.log(JSON.stringify({ rosterCount: ids.length, checked: out }, null, 2))
await browser.close()

