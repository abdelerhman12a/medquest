import os from 'node:os'
import puppeteer from 'puppeteer-core'
const CHROME = `${os.homedir()}/.cache/puppeteer/chrome/linux-148.0.7778.97/chrome-linux64/chrome`
const sleep = ms => new Promise(r => setTimeout(r, ms))
const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'] })
const p = await b.newPage()
await p.setViewport({ width: 1400, height: 1000 })
p.on('response', async r => {
  if (r.url().includes('/api/chart') && r.request().method() === 'POST') {
    try { const j = await r.json(); console.log('RESP open.phase=', j?.result?.open?.phase?.id, 'tick=', j?.result?.open?.state?.tick, 'hr=', JSON.stringify(j?.result?.open?.vitals?.[0])) } catch (e) { console.log('RESP parse fail', e.message) }
  }
})
p.on('pageerror', e => console.log('PAGEERROR:', e.message.slice(0,200)))
await p.goto('http://127.0.0.1:3100/chart/bay-2', { waitUntil: 'domcontentloaded' })
await sleep(12000)
await p.evaluate(() => { const btns=[...document.querySelectorAll('button.obtn')]; const h=btns.find(x=>/oral antibiotic/i.test(x.innerText)); h && h.click(); return 1 })
await sleep(5000)
const t = await p.evaluate(() => ({ step: (document.body.innerText.match(/STEP \d \/ 4 · T\d/g)||[])[0], hr: (document.body.innerText.match(/108|122/g)||[]).slice(0,3), tl: document.querySelector('.tl')?.innerText?.slice(0,120) || 'no timeline' }))
console.log(JSON.stringify(t))
await b.close()

