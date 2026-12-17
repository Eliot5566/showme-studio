import {chromium} from 'playwright-core'
import path from 'node:path'
import assert from 'node:assert/strict'
const dir=path.resolve('extension')
const ctx=await chromium.launchPersistentContext('',{channel:'chromium',headless:true,locale:'en-US',args:['--load-extension='+dir,'--disable-extensions-except='+dir,'--auto-select-tab-capture-source-by-title=ShowMeSyntheticTest']})
try{
 const sw=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker',{timeout:5000})
 const p=ctx.pages()[0]
 await p.route('https://demo.test/',r=>r.fulfill({contentType:'text/html',body:'<title>ShowMeSyntheticTest</title><body style="background:#008800">Sample</body>'}))
 await p.goto('https://demo.test/')
 await sw.evaluate(()=>chrome.storage.session.set({guide:{id:'test',title:'Retake',steps:[{text:'sample',src:''}]}}))
 const e=await ctx.newPage()
 e.on('dialog',d=>{console.log(d.message());d.accept()})
 await e.goto(new URL('editor.html',sw.url()).href)
 await e.getByText('Retake tab').click()
 await e.locator('article img').waitFor({timeout:8000})
 const pixel=await e.evaluate(async()=>{
 const img=document.querySelector('article img');await img.decode()
 const c=document.createElement('canvas').getContext('2d')
 c.drawImage(img,0,0)
 return [...c.getImageData(120,100,1,1).data]
 })
 console.log(pixel)
 assert(pixel[0]<15&&pixel[1]>110&&pixel[2]<15)
 console.log('PASS')
}finally{await ctx.close()}

