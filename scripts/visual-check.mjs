import fs from 'node:fs'
import os from 'node:os'
import puppeteer from 'puppeteer-core'

const CHROME = `${os.homedir()}/.cache/puppeteer/chrome/linux-148.0.7778.97/chrome-linux64/chrome`
const BASE = 'http://127.0.0.1:3100'
fs.mkdirSync('/tmp/verify', { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: 'new',
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1200 })
page.on('console', m => { const t = m.text(); if (/error|fail/i.test(t)) console.log('CONSOLE:', t.slice(0, 160)) })
page.on('requestfailed', r => console.log('REQFAIL:', r.url().slice(-60), r.failure()?.errorText))
page.on('response', r => { if (r.url().includes('/api/chart') && r.request().method() === 'POST') console.log('POST', r.status(), r.url().slice(-30)) })

await page.goto(`${BASE}/chart/bay-2`, { waitUntil: 'domcontentloaded', timeout: 60000 })
await sleep(14000)

const before = await page.evaluate(() => document.body.innerText)
await page.screenshot({ path: '/tmp/verify/bay2-t0.png', fullPage: true })
console.log('--- T0 vitals/caption ---')
console.log(before.split('\n').filter(l => /bpm|mmHg|\/min|C$|SpO2|patient |Height|STAGE|T0/i.test(l)).slice(0, 18).join('\n'))

const btn = await page.evaluate(() => {
  const all = [...document.querySelectorAll('button.obtn')]
  const labels = all.map(b => b.innerText.replace(/\n/g, ' | '))
  const hit = all.find(b => /oral antibiotic/i.test(b.innerText))
  if (hit) hit.click()
  return { labels, clicked: hit ? hit.innerText.replace(/\n/g, ' | ') : null }
})
console.log('OPTIONS:', JSON.stringify(btn.labels, null, 0))
console.log('CLICKED:', btn.clicked)
await sleep(6000)

const after = await page.evaluate(() => document.body.innerText)
await page.screenshot({ path: '/tmp/verify/bay2-t1.png', fullPage: true })
console.log('--- AFTER ---')
console.log(after.slice(0, 1500))
console.log('--- NOTE BAND ---')
console.log(after.split('\n').filter(l => /temperature climbs|pus collection|taught next step|missing-state|refused|STEP|T1/i.test(l)).join('\n').slice(0, 700))
console.log('--- 3D STATUS ---')
console.log(after.split('\n').filter(l => /clips|patient |meshes/.test(l)).join('\n'))

await browser.close()

