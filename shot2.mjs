import puppeteer from 'puppeteer-core';
const BIN = '/w/hosts/3/u/6b0f9790dfbb75d46abf48a1/home/.cache/puppeteer/chrome-headless-shell/linux-148.0.7778.97/chrome-headless-shell-linux64/chrome-headless-shell';
const B = 'https://allied-optics-spray-molecules.trycloudflare.com';
const browser = await puppeteer.launch({ executablePath: BIN,
  args: ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
  defaultViewport: { width: 1280, height: 900 } });
const page = await browser.newPage();
const fails = [];
page.on('requestfailed', r => fails.push('FAIL ' + r.url().slice(-70) + ' :: ' + (r.failure()||{}).errorText));
page.on('response', r => { const u = r.url(); if (/\.(gltf|glb|bin|jpg|png)$/.test(u) && r.status() >= 400) fails.push('HTTP' + r.status() + ' ' + u.slice(-70)); });
await page.goto(B + '/chart/bay-2', { waitUntil: 'networkidle2', timeout: 60000 });
const webgl = await page.evaluate(() => {
  const c = document.createElement('canvas');
  return { webgl2: !!c.getContext('webgl2'), webgl1: !!c.getContext('webgl') };
});
let state = '';
for (let i = 0; i < 6; i++) {
  await new Promise(r => setTimeout(r, 7000));
  state = await page.evaluate(() => (document.body.innerText.match(/loading the exported[^\n]*/i) || [''])[0] || 'no-loading-text');
  const px = await page.evaluate(() => {
    const cv = document.querySelector('canvas'); if (!cv) return 'nocanvas';
    try { const g = cv.getContext('webgl2') || cv.getContext('webgl'); return g ? 'ctx-ok' : 'no-ctx'; } catch(e) { return 'err'; }
  });
  console.log('t+' + ((i+1)*7) + 's  state="' + state + '" canvas=' + px);
  if (!state) break;
}
console.log('webgl support: ' + JSON.stringify(webgl));
console.log('fails: ' + (fails.length ? fails.slice(0,10).join(' | ') : 'none'));
await page.screenshot({ path: 'tunnel-bay-2-late.png' });
await browser.close();

