import puppeteer from 'puppeteer-core';

const BIN = '/w/hosts/3/u/6b0f9790dfbb75d46abf48a1/home/.cache/puppeteer/chrome-headless-shell/linux-148.0.7778.97/chrome-headless-shell-linux64/chrome-headless-shell';
const B = 'https://allied-optics-spray-molecules.trycloudflare.com';
const targets = [
  ['/chart/bay-2', 'tunnel-bay-2.png'],
  ['/audit', 'tunnel-audit.png'],
];

const browser = await puppeteer.launch({
  executablePath: BIN,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
  defaultViewport: { width: 1280, height: 900 },
});

for (const [path, out] of targets) {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message.slice(0, 160)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 160)); });
  const resp = await page.goto(B + path, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 5000));
  const info = await page.evaluate(() => ({
    title: document.title,
    text: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 900),
    canvas: document.querySelectorAll('canvas').length,
    canvasSizes: [...document.querySelectorAll('canvas')].map(c => c.width + 'x' + c.height),
    buttons: [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean).slice(0, 14),
  }));
  await page.screenshot({ path: out, fullPage: false });
  console.log('=== ' + path + ' status=' + (resp && resp.status()));
  console.log(JSON.stringify(info, null, 1));
  console.log('errors: ' + (errs.length ? errs.join(' | ') : 'none'));
  await page.close();
}
await browser.close();

