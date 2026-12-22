import puppeteer from 'puppeteer-core'

const EXEC = '/w/chrome/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell'
const base = process.env.BASE || 'http://127.0.0.1:3100'
const targets = process.argv.slice(2)
if (!targets.length) targets.push('/chart/bay-2')

const browser = await puppeteer.launch({
  executablePath: EXEC,
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--window-size=1280,900',
  ],
})

for (const path of targets) {
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 })
  const errors = []
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  page.on('pageerror', e => errors.push('pageerror: ' + String(e).slice(0, 300)))

  const tag = path.replace(/[^a-z0-9]+/gi, '_')
  await page.goto(base + path, { waitUntil: 'networkidle2', timeout: 90000 })

  // wait for the bedside footer to report a loaded model (meshes count)
  let status = null
  try {
    await page.waitForFunction(
      () => {
        const el = document.querySelector('.bedside-foot span')
        return el && /meshes/.test(el.textContent)
      },
      { timeout: 90000, polling: 500 },
    )
    status = await page.$eval('.bedside-foot span', el => el.textContent.trim())
  } catch {
    status = await page.$eval('.bedside-foot span', el => el.textContent.trim()).catch(() => 'no footer')
  }

  // give the renderer a few frames to draw
  await new Promise(r => setTimeout(r, 3500))
  await page.screenshot({ path: `/tmp/shot${tag}.png` })

  // webgl sanity + pixel variety check on the canvas
  const dbg = await page.evaluate(() => window.__fc3d || null)
  console.log('DEBUG', JSON.stringify(dbg))
  const canvasInfo = await page.evaluate(() => {
    const c = document.querySelector('.bedside-canvas canvas')
    if (!c) return { canvas: false }
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    return {
      canvas: true,
      w: c.width,
      h: c.height,
      gl: !!gl,
      renderer: gl ? gl.getParameter(gl.VERSION) : null,
    }
  })

  console.log(JSON.stringify({ path, status, canvasInfo, errors: errors.slice(0, 6), shot: `/tmp/shot${tag}.png` }, null, 2))
  await page.close()
}

await browser.close()

