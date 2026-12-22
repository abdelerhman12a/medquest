import puppeteer from 'puppeteer-core'
import os from 'node:os'
const CHROME = `${os.homedir()}/.cache/puppeteer/chrome/linux-148.0.7778.97/chrome-linux64/chrome`
const b = await puppeteer.launch({ executablePath: CHROME, headless:'new', args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'] })
const p = await b.newPage()
await p.setViewport({width:1280,height:1000})
const t0=Date.now()
await p.goto('http://127.0.0.1:3312/case/quantaray-14',{waitUntil:'domcontentloaded',timeout:60000})
console.log('dcl', Date.now()-t0)
await new Promise(r=>setTimeout(r,15000))
console.log('fc3d', JSON.stringify(await p.evaluate(()=>window.__fc3d||null)))
console.log('fit', JSON.stringify(await p.evaluate(()=>window.__fc3dfit||null)))
await b.close()

