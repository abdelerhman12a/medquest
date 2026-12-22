// v0.14 review-build verification, robust to async re-renders.
// Local:  node verify-v014b.mjs http://127.0.0.1:3000
// Public: node verify-v014b.mjs https://<tunnel>.trycloudflare.com
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const BASE = process.argv[2] || 'http://127.0.0.1:3000'
const OUT = '/w/hosts/0/u/6b0f9790dfbb75d46abf48a1/workspace/mq-v10/verification'
const CHROME = `${os.homedir()}/.cache/puppeteer/chrome/linux-10*.0.7778.97/chrome-linux64/chrome`
const CHROME_EXE = (() => {
  const dir = `${os.homedir()}/.cache/puppeteer/chrome`
  const d = fs.readdirSync(dir).find(x => x.startsWith('linux-'))
  return path.join(dir, d, 'chrome-linux64', 'chrome')
})()
void CHROME
fs.mkdirSync(OUT, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const lines = []
const say = (...a) => { const s = a.join(' '); lines.push(s); console.log(s) }

const browser = await puppeteer.launch({
  executablePath: CHROME_EXE, headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1100 })
await page.goto(`${BASE}/case/quantaray-14`, { waitUntil: 'domcontentloaded', timeout: 90000 })
await page.waitForFunction(() => !document.body.innerText.includes('Loading case') && document.body.innerText.length > 400, { timeout: 90000 })
await sleep(2000)

const txt = () => page.evaluate(() => document.body.innerText.replace(/[ \t]+/g, ' '))
const active = () => page.evaluate(() => {
  const a = document.activeElement
  if (!a) return 'NONE'
  return `${a.tagName}.${a.className} :: ${(a.innerText || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60)}`
})
const vitals = () => page.evaluate(() => {
  const el = document.querySelector('#vitals, .vitals, .monitor, .vitalsmonitor')
  const t = (el ? el.innerText : '').replace(/\s+/g, ' ').trim()
  return t || (document.body.innerText.match(/HEART RATE[\s\S]{0,220}/i) || [''])[0].replace(/\s+/g, ' ')
})

const t0 = await txt()
say('render: past Loading =', t0.includes('Loading case') ? 'NO' : 'yes', '| chars', String(t0.length))
say('stage prompt visible =', /drooling|stridulous/i.test(t0) ? 'yes' : 'NO')
say('stamp =', (t0.match(/build v0\.[0-9.]+/i) || ['MISSING'])[0])
say('initial vitals =', (await vitals()).slice(0, 150))
await page.screenshot({ path: path.join(OUT, 'v014-1-loaded.png') })

// wrong path -> expect focus on "try another path"
await page.evaluate(() => {
  const o = [...document.querySelectorAll('button.opt:not([disabled])')]
  o[o.length - 1].focus()
})
await page.keyboard.press('Enter')
await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => /try another path/i.test(b.innerText)), { timeout: 40000 })
await sleep(3000)
say('after WRONG answer, focus =', await active())
await page.screenshot({ path: path.join(OUT, 'v014-2-wrong.png') })

// back to the decision point -> expect focus on first open option
await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /try another path/i.test(b.innerText)).click())
await sleep(2000)
say('back at decision point, focus =', await active())

// play correct path to the end
for (let stage = 1; stage <= 4; stage++) {
  await page.waitForFunction(() => !!document.querySelector('button.opt:not([disabled])'), { timeout: 40000 })
  await page.evaluate(() => document.querySelector('button.opt:not([disabled])').focus())
  await page.keyboard.press('Enter')
  const won = await page.waitForFunction(
    () => [...document.querySelectorAll('button')].some(b => /Continue to next stage/i.test(b.innerText)) || !!document.querySelector('.result-banner'),
    { timeout: 40000 },
  ).then(() => page.evaluate(() => !!document.querySelector('.result-banner')))
  await sleep(3200)
  say(`stage ${stage} answered, focus =`, await active(), '| banner =', won ? 'yes' : 'no')
  if (won) break
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /Continue to next stage/i.test(b.innerText)).click())
  await sleep(2200)
}

await sleep(1500)
const fin = await txt()
say('banner visible =', /Patient Stabilized/i.test(fin) ? 'yes' : 'NO')
say('focus on success screen =', await active())
say('success vitals =', (await vitals()).slice(0, 260))
say('abnormal words on screen =', String((fin.match(/abnormal/gi) || []).length))
const hr = (fin.match(/HEART RATE\s*(\d{2,3})/i) || [])[1]
const rr = (fin.match(/RESP\.? RATE\s*(\d{2,3})/i) || [])[1]
say('HR =', hr || 'not parsed', '| RR =', rr || 'not parsed')
await page.screenshot({ path: path.join(OUT, 'v014-3-success.png'), fullPage: true })
fs.writeFileSync(path.join(OUT, 'v014-report.txt'), lines.join('\n'))
await browser.close()

