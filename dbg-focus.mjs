import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import puppeteer from 'puppeteer-core'
const BASE = process.argv[2] || 'http://127.0.0.1:3000'
const CHROME = `${os.homedir()}/.cache/puppeteer/chrome/linux-148.0.7778.97/chrome-linux64/chrome`
const OUT = '/w/hosts/0/u/6b0f9790dfbb75d46abf48a1/workspace/mq-v10/verification'
fs.mkdirSync(OUT, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1000 })
page.on('console', m => console.log('CONSOLE', m.type(), m.text().slice(0, 200)))
page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 300)))
await page.goto(`${BASE}/case/quantaray-14`, { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForFunction(() => !document.body.innerText.includes('Loading case') && document.body.innerText.length > 400, { timeout: 60000 })
await sleep(1500)

const snap = async (tag) => {
  const info = await page.evaluate(() => {
    const a = document.activeElement
    const btns = [...document.querySelectorAll('button')].map(b => `${b.className}|${(b.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 45)}`)
    return {
      active: a ? `${a.tagName}.${a.className} :: ${(a.innerText || '').slice(0, 40)}` : 'NONE',
      phase: (document.querySelector('.phase') || {}).innerText || '',
      continueBtn: btns.filter(b => /Continue to next stage/.test(b)),
      optionCount: document.querySelectorAll('button.opt').length,
      disabledOptions: document.querySelectorAll('button.opt[disabled]').length,
      banner: !!document.querySelector('.result-banner'),
      buttons: btns.length,
    }
  })
  console.log(tag, JSON.stringify(info))
}

await snap('loaded')
// focus first option, press Enter (correct path)
await page.evaluate(() => document.querySelector('button.opt').focus())
await page.keyboard.press('Enter')
await sleep(600); await snap('t+600ms')
await sleep(2000); await snap('t+2600ms')
await page.screenshot({ path: path.join(OUT, 'dbg-after-correct.png') })

// press Tab a few times to see where the keyboard lands
for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); await sleep(200); await snap('afterTab' + i) }
await browser.close()

