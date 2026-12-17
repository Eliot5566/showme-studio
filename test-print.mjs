import {chromium} from 'playwright-core'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {unzipSync} from 'fflate'
import path from 'node:path'
const dir=path.resolve('extension')
const ext=process.argv.includes('--extension')
const b=ext?await chromium.launchPersistentContext('',{headless:true,channel:'chromium',locale:'en-US',args:['--load-extension='+dir,'--disable-extensions-except='+dir]}):await chromium.launch({channel:'chromium'})
try{
 const ctx=ext?b:await b.newContext({offline:true,locale:'en-US'})
 await ctx.addInitScript(()=>{window.print=()=>window.printRequested=true})
 const p=await ctx.newPage()
 p.setDefaultTimeout(8000)
 p.on('dialog',d=>d.accept())
 if(ext){
   const sw=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker',{timeout:6000})
   await p.goto(new URL('editor.html',sw.url()).href)
   await p.waitForFunction(()=>!document.getElementById('openDraft').disabled)
 }else await p.goto(pathToFileURL('Studio.html').href)
 const sample=JSON.parse(await fs.readFile('examples/sample.showme.json'))
 const images=sample.steps
 sample.steps=Array.from({length:25},(_,i)=>({...images[i%3],text:'Step '+(i+1)+' · '+'驗證匯出 '.repeat(8)}))
 await p.locator('#picker').setInputFiles({name:'25.showme.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))})
 await p.locator('article').nth(24).waitFor({state:'attached'})
 await p.locator('article').first().getByText('Mask area').click()
 const img=p.locator('article img').first()
 await img.evaluate(i=>i.decode());await img.scrollIntoViewIfNeeded()
 const r=await img.boundingBox()
 await p.mouse.move(r.x+r.width*.33,r.y+r.height*.33)
 await p.mouse.down()
 await p.mouse.move(r.x+r.width*.67,r.y+r.height*.67)
 await p.mouse.up()
 await p.locator('#check').check()
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#zip').click()])
 const files=unzipSync(await fs.readFile(await d.path()))
 assert.equal(Object.keys(files).length,27)
 const html=Buffer.from(files['guide.html']).toString()
 assert(html.includes(Buffer.from(files['images/step-1.jpg']).toString('base64')))
 const [preview]=await Promise.all([p.waitForEvent('popup'),p.locator('#print').click()])
 await preview.waitForLoadState()
 await preview.waitForFunction(()=>window.printRequested===true,null,{timeout:6000})
 const result=await preview.evaluate(async()=>{
 await Promise.all([...document.images].map(im=>im.decode()))
 const im=document.images[0],c=document.createElement('canvas').getContext('2d')
 c.drawImage(im,-im.naturalWidth/2,-im.naturalHeight/2)
 return {count:document.images.length,center:[...c.getImageData(0,0,1,1).data],printed:!!window.printRequested}
 })
 const pdf=await preview.pdf({format:'A4'})
 const pages=pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
 console.log({result,pages})
 assert.equal(result.count,25)
 assert(result.center.slice(0,3).every(v=>v<8))
 assert.equal(pages,25)
 assert(result.printed)
}finally{await b.close()}

