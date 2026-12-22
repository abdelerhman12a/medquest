// Grab just the 3D viewport at 2x so the pose can be read without the panel around it.
import fs from 'node:fs'
import puppeteer from 'puppeteer-core'

const BIN = '/w/hosts/3/u/6b0f9790dfbb75d46abf48a1/home/.cache/puppeteer/chrome/linux-148.0.7778.97/chrome-linux64/chrome'
const BASE = process.argv[2] || 'http://127.0.0.1:3413'
const CASE = process.argv[3] || 'quantaray-14'
const OUT = process.argv[4] || '/tmp/canvas.png'

const browser = await puppeteer.launch({
  executablePath: BIN, headless: 'new',
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 1000, deviceScaleFactor: 2 })
await page.goto(`${BASE}/case/${CASE}`, { waitUntil: 'domcontentloaded', timeout: 90000 })
await page.waitForFunction(() => window.__fc3d && window.__fc3dfit, { timeout: 90000 })
await new Promise(r => setTimeout(r, 3000))
const el = await page.$('.viewport3d')
await el.screenshot({ path: OUT })
console.log(JSON.stringify({ out: OUT, fc3d: await page.evaluate(() => window.__fc3d) }, null, 1))
await browser.close()

