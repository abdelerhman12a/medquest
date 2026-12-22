import puppeteer from 'puppeteer-core'
const EXEC = '/w/chrome/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell'
const browser = await puppeteer.launch({ executablePath: EXEC, headless: 'shell',
  args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 1000 })
const r400 = [], errs = [], reqs = []
page.on('response', r => { if (r.status() >= 400) r400.push(r.status() + ' ' + r.url().slice(0, 160)) })
page.on('pageerror', e => errs.push('pageerror: ' + e.message.slice(0, 300)))
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)) })
page.on('requestfinished', r => { if (/fullcode3d|_next\/static/.test(r.url())) reqs.push(r.url().slice(-60)) })
await page.goto('http://127.0.0.1:3100/chart/bay-2', { waitUntil: 'networkidle2', timeout: 90000 })
await new Promise(r => setTimeout(r, 12000))
const dom = await page.evaluate(() => {
  const t = document.body.innerText.slice(0, 400)
  return { canvas: !!document.querySelector('canvas'), text: t, html: document.querySelectorAll('*').length }
})
console.log(JSON.stringify({ dom, r400: [...new Set(r400)].slice(0, 10), errs: [...new Set(errs)].slice(0, 10), reqs: reqs.slice(0, 8) }, null, 1))
await browser.close()

