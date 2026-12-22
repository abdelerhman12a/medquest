// Screenshots + fact scrape of the v0.14 review build at whatever base URL is passed.
// Usage: node verify-v014-shot.mjs https://<tunnel>.trycloudflare.com
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const BASE = process.argv[2] || 'http://127.0.0.1:3000'
const OUT = '/w/hosts/0/u/6b0f9790dfbb75d46abf48a1/workspace/mq-v10/verification'
const dir = `${os.homedir()}/.cache/puppeteer/chrome`
const CHROME_EXE = path.join(dir, fs.readdirSync(dir).find(x => x.startsWith('linux-')), 'chrome-linux64', 'chrome')
fs.mkdirSync(OUT, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const lines = []
const say = (...a) => { const s = a.join(' '); lines.push(s); console.log(s) }

const browser = await puppeteer.launch({
  executablePath: CHROME_EXE, headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1380, height: 980 })

// home page stamp
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 90000 })
await sleep(2500)
const home = await page.evaluate(() => document.body.innerText.replace(/[ \t]+/g, ' '))
say('home stamp =', (home.match(/build v0\.[0-9.]+/i) || ['MISSING'])[0])
await page.screenshot({ path: path.join(OUT, 'v014-0-home.png') })

await page.goto(`${BASE}/case/quantaray-14`, { waitUntil: 'domcontentloaded', timeout: 90000 })
await page.waitForFunction(() => !document.body.innerText.includes('Loading case') && document.body.innerText.length > 400, { timeout: 90000 })
await sleep(2500)
const t = await page.evaluate(() => document.body.innerText.replace(/[ \t]+/g, ' '))
say('case rendered =', t.includes('Loading case') ? 'NO' : 'yes', '| stamp =', (t.match(/build v0\.[0-9.]+/i) || ['MISSING'])[0])
await page.screenshot({ path: path.join(OUT, 'v014-1-case-loaded.png') })

for (let i = 1; i <= 4; i++) {
  await page.waitForFunction(() => !!document.querySelector('button.opt:not([disabled])'), { timeout: 60000 })
  await page.evaluate(() => document.querySelector('button.opt:not([disabled])').focus())
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => /Continue to next stage/i.test(b.innerText)) || !!document.querySelector('.result-banner'), { timeout: 60000 })
  await sleep(1200)
  const banner = await page.evaluate(() => !!document.querySelector('.result-banner'))
  if (banner) break
  if (i === 2) await page.screenshot({ path: path.join(OUT, 'v014-2-phase2.png') })
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /Continue to next stage/i.test(b.innerText)).click())
  await sleep(1500)
}

await page.waitForFunction(() => !!document.querySelector('.result-banner'), { timeout: 60000 })
await sleep(2500)
const fin = await page.evaluate(() => document.body.innerText.replace(/[ \t]+/g, ' '))
say('HR =', (fin.match(/HEART RATE\s*(\d{2,3})/i) || [])[1] || 'n/a', '| RR =', (fin.match(/RESP\.? RATE\s*(\d{2,3})/i) || [])[1] || 'n/a')
say('banner =', /Patient Stabilized/i.test(fin) ? 'yes' : 'NO', '| abnormal words =', String((fin.match(/abnormal/gi) || []).length))
await page.screenshot({ path: path.join(OUT, 'v014-3-success.png') })
fs.writeFileSync(path.join(OUT, 'v014-public-report.txt'), lines.join('\n'))
await browser.close()

