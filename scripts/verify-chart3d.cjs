const puppeteer = require('puppeteer-core')

const CHROME =
  '/w/hosts/3/u/6b0f9790dfbb75d46abf48a1/home/.cache/puppeteer/chrome-headless-shell/linux-131.0.6778.204/chrome-headless-shell-linux64/chrome-headless-shell'

const URL = process.argv[2] || 'http://127.0.0.1:3100/chart/bay-2'
const OUT = process.argv[3] || '/tmp/chart-bay2.png'

;(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'shell',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--window-size=1440,1200',
    ],
  })
  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 1200 })

  const logs = []
  page.on('console', m => logs.push(`[${m.type()}] ${m.text()}`))
  page.on('pageerror', e => logs.push(`[pageerror] ${e.message}`))
  page.on('requestfailed', r => logs.push(`[reqfail] ${r.url()} ${r.failure()?.errorText}`))
  page.on('response', r => {
    if (r.url().includes('fullcode3d')) logs.push(`[asset] ${r.status()} ${r.url().replace('http://127.0.0.1:3100', '')}`)
  })

  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 })
  await new Promise(r => setTimeout(r, 14000))

  const info = await page.evaluate(() => {
    const canvases = [...document.querySelectorAll('canvas')].map(c => ({
      w: c.width,
      h: c.height,
      cw: c.clientWidth,
      ch: c.clientHeight,
    }))
    const bodyText = document.body.innerText.replace(/\n{2,}/g, '\n').slice(0, 4000)
    let pixels = null
    const c = document.querySelector('canvas')
    if (c) {
      try {
        const gl = c.getContext('webgl2') || c.getContext('webgl')
        const buf = new Uint8Array(c.width * c.height * 4)
        gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, buf)
        let nonBlack = 0
        for (let i = 0; i < buf.length; i += 4) {
          if (buf[i] > 12 || buf[i + 1] > 12 || buf[i + 2] > 12) nonBlack++
        }
        pixels = { totalPx: buf.length / 4, nonBlackPx: nonBlack }
      } catch (e) {
        pixels = { error: String(e) }
      }
    }
    return { canvases, bodyText, pixels, webglRenderer: (() => {
      try {
        const c = document.createElement('canvas')
        const gl = c.getContext('webgl')
        const d = gl && gl.getExtension('WEBGL_debug_renderer_info')
        return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl ? 'webgl-no-ext' : 'no-webgl'
      } catch (e) { return 'err' }
    })() }
  })

  await page.screenshot({ path: OUT, fullPage: false })

  const canvasBox = await page.evaluate(() => {
    const c = document.querySelector('canvas')
    if (!c) return null
    const r = c.getBoundingClientRect()
    return { x: r.x, y: r.y, width: r.width, height: r.height }
  })
  let canvasShot = null
  if (canvasBox && canvasBox.width > 10) {
    canvasShot = OUT.replace(/\.png$/, '-canvas.png')
    await page.screenshot({ path: canvasShot, clip: canvasBox })
  }

  console.log(JSON.stringify({ url: URL, ...info, logs: logs.slice(0, 60) }, null, 2))
  await browser.close()
})().catch(e => {
  console.error('FAIL', e)
  process.exit(1)
})

