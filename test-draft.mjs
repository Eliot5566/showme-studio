import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import fs from 'node:fs/promises'
import path from 'node:path'
const dir=path.resolve('extension')
const tmp=await fs.mkdtemp('restore-')
let file=path.resolve(process.argv[2]||'examples/sample.showme.json')
for(let i=0;i<2;i++){
 const b=await chromium.launchPersistentContext('',{channel:'chromium',headless:true,locale:'en-US',args:['--load-extension='+dir,'--disable-extensions-except='+dir]})
 try{
 const sw=b.serviceWorkers()[0]||await b.waitForEvent('serviceworker')
 const p=b.pages()[0]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>console.log(e.message))
 await p.goto(new URL('editor.html',sw.url()).href)
 await p.waitForFunction(()=>!document.querySelector('#openDraft').disabled)
 await p.locator('#picker').setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'showme/1',style:'iris',title:'bad',steps:[{text:'x',src:'https://example.invalid/image'}]}))})
 await p.getByText('Invalid ShowMe draft. No changes made.').first().waitFor()
 assert.equal(await p.locator('article').count(),0)
 await p.locator('#picker').setInputFiles(file)
 await p.getByText('Draft restored').waitFor()
 assert.equal(await p.locator('article').count(),3)
 assert(await p.locator('#openDraft').isDisabled())
 assert(await p.locator('#saveFile').isDisabled())
 if(!i){
   await p.locator('#title').fill('重新編輯 · draft')
   await p.locator('#style').selectOption('ink')
   await p.locator('#check').check()
   const next=p.waitForEvent('download')
   await p.locator('#saveFile').click()
   file=path.resolve(tmp,'new.showme.json')
   await (await next).saveAs(file)
 }else{
   assert.equal(await p.locator('#title').inputValue(),'重新編輯 · draft')
   assert.equal(await p.locator('#style').inputValue(),'ink')
   assert(await p.evaluate(()=>Array.from(document.querySelectorAll('article img')).every(im=>im.naturalWidth>0)))
 }
 }finally{await b.close()}
}
console.log('Draft round trip PASS')

