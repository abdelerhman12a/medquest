// Verifies the v0.14 review build on a running server (local or public):
//  1. the case page renders real content (not stuck on "Loading case...");
//  2. the footer carries the v0.14 build stamp;
//  3. fix 65: keyboard focus after answering lands on Continue (correct) / try-another-path
//     (wrong) and then on the first open option when the decision point is re-entered;
//  4. fix 66: the stabilised child shows HR 100 / RR 24 with no abnormal badges.
// Usage: node verify-v014.mjs http://127.0.0.1:3000 [outdir]
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const BASE = process.argv[2] || 'http://127.0.0.1:3000'
const OUT = process.argv[3] || '/w/hosts/0/u/6b0f9790dfbb75d46abf48a1/workspace/mq-v10/verification'
const CHROME = `${os.homedir()}/.cache/puppeteer/chrome/linux-148.0.7778.97/chrome-linux64/chrome`
fs.mkdirSync(OUT, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const out = []
const say = (...a) => { const s = a.join(' '); out.push(s); console.log(s) }

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1000 })
await page.goto(`${BASE}/case/quantaray-14`, { waitUntil: 'domcontentloaded', timeout: 90000 })

// 1. rendered past the loading placeholder
await page.waitForFunction(() => {
  const t = document.body.innerText || ''
  return !t.includes('Loading case') && t.length > 400
}, { timeout: 60000 })
const bodyText = await page.evaluate(() => document.body.innerText)
say('rendered: yes, body text length', String(bodyText.length))
say('prompt visible:', /drooling|stridulous|first action/i.test(bodyText) ? 'yes' : 'NO')
say('build stamp on case page:', (bodyText.match(/build v0\.[0-9.]+/i) || ['MISSING'])[0])

await page.screenshot({ path: path.join(OUT, 'v014-01-loaded.png') })

const vitalsText = () => page.evaluate(() => {
  const el = document.querySelector('.vitals, .vitalsmonitor, .monitor') || document.body
  return el.innerText.replace(/\s+/g, ' ').trim()
})
say('vitals on load:', (await vitalsText()).slice(0, 200))

// 2. keyboard: focus the first option, press Enter (fix 65 relies on real key activation)
const focusInfo = () => page.evaluate(() => {
  const a = document.activeElement
  if (!a) return 'NONE'
  return `${a.tagName}.${a.className || ''} :: ${(a.innerText || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70)}`
})

await page.evaluate(() => {
  const b = document.querySelector('button.opt')
  if (b) b.focus()
})
say('focus before answering:', await focusInfo())
// wrong path first, to test the "try another path" focus target
await page.evaluate(() => {
  const opts = [...document.querySelectorAll('button.opt:not([disabled])')]
  const wrong = opts[opts.length - 1]
  if (wrong) wrong.focus()
})
await page.keyboard.press('Enter')
await sleep(2500)
say('focus after WRONG answer:', await focusInfo())
await page.screenshot({ path: path.join(OUT, 'v014-02-wrong.png') })

// back to the same decision point via the explore button
await page.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find(x => /try another path/i.test(x.innerText))
  if (b) b.focus()
})
await page.keyboard.press('Enter')
await sleep(1200)
say('focus after returning to the decision point:', await focusInfo())

// 3. play the case out on the correct path
for (let stage = 0; stage < 4; stage++) {
  await page.waitForFunction(() => !!document.querySelector('button.opt:not([disabled])'), { timeout: 30000 })
  await page.evaluate(() => {
    const b = document.querySelector('button.opt:not([disabled])')
    if (b) b.focus()
  })
  await page.keyboard.press('Enter')
  await sleep(2200)
  say(`focus after correct answer, stage ${stage + 1}:`, await focusInfo())
  const won = await page.evaluate(() => !!document.querySelector('.result-banner'))
  if (won) break
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x => /Continue to next stage/i.test(x.innerText))
    if (b) b.focus()
  })
  await page.keyboard.press('Enter')
  await sleep(1400)
}

await sleep(1500)
const finalText = await page.evaluate(() => document.body.innerText.replace(/[ \t]+/g, ' '))
say('focus on the success screen:', await focusInfo())
say('success vitals:', (await vitalsText()).slice(0, 260))
const hr = (finalText.match(/\bHR\b[^\d]{0,12}(\d{2,3})/i) || [])[1]
const rr = (finalText.match(/\bRR\b[^\d]{0,12}(\d{2,3})/i) || [])[1]
say('parsed HR:', hr || 'not found', 'RR:', rr || 'not found')
say('abnormal badge count on screen:', String(((finalText.match(/abnormal/gi) || []).length)))
say('banner visible:', /Patient Stabilized/i.test(finalText) ? 'yes' : 'NO')
await page.screenshot({ path: path.join(OUT, 'v014-03-success.png'), fullPage: true })

fs.writeFileSync(path.join(OUT, 'v014-report.txt'), out.join('\n'))
await browser.close()

