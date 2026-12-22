import puppeteer from 'puppeteer-core'
import os from 'node:os'
const CHROME = `${os.homedir()}/.cache/puppeteer/chrome/linux-148.0.7778.97/chrome-linux64/chrome`
const b = await puppeteer.launch({ executablePath: CHROME, headless:'new', args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'] })
const p = await b.newPage(); await p.setViewport({width:1280,height:1000})
await p.goto('http://127.0.0.1:3313/case/quantaray-14',{waitUntil:'domcontentloaded',timeout:60000})
await new Promise(r=>setTimeout(r,9000))
console.log('group', JSON.stringify(await p.evaluate(()=>{const g=document.querySelector('.stage3d');return g?{role:g.getAttribute('role'),label:(g.getAttribute('aria-label')||'').slice(0,140),posture:g.dataset.posture}:null})))
console.log('opts', JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.opt')].map(b=>(b.getAttribute('aria-label')||'').slice(0,80)))))
await b.close()

