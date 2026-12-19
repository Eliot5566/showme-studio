import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {unzipSync} from 'fflate'
if(!process.argv.includes('--download-model'))throw Error('Use --download-model to run this network test')
const b=await chromium.launch({channel:'chromium'})
try{
 const p=await b.newPage({locale:'zh-TW'})
 p.on('pageerror',e=>console.log(e.message))
 p.on('dialog',d=>d.accept())
 await p.context().route('**/*',r=>{
   const u=new URL(r.request().url());assert(!u.href.includes('example.com'))
   assert.equal(r.request().method(),'GET')
   assert(['eliot5566.github.io','cdn.jsdelivr.net'].includes(u.hostname))
   if(process.argv.includes('--local')&&u.hostname==='eliot5566.github.io')return r.fulfill({path:'docs/'+u.pathname.split('/').at(-1)})
   return r.continue()
 })
 await p.goto('https://eliot5566.github.io/showme-studio/Studio.html?blank=1&lang=zh-TW')
 const png=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=800;c.height=400
   const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,800,400);ctx.fillStyle='#111';ctx.font='34px Arial'
   ;['Download Invoice','alex@example.com','0912-345-678','確認下載'].forEach((s,i)=>ctx.fillText(s,60,70+85*i))
   return c.toDataURL().split(',')[1]
 })
 const sample={name:'demo.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')}
 await p.locator('#images').setInputFiles([sample,sample])
 await p.locator('article').nth(1).waitFor()
 await p.locator('article input').first().fill('保留原有說明')
 await p.locator('#flowScan').click()
 await p.locator('#applyFlow').waitFor({timeout:90000})
 console.log(await p.locator('#flowReview p').textContent())
 assert.equal(await p.locator('#flowReview .scanMark').count(),4)
 assert.equal(await p.inputValue('#flowGoal'),'')
 assert.equal(await p.locator('#flowGoal option').count(),2)
 await p.selectOption('#flowGoal',{index:1})
 const boxes=p.locator('#flowReview input[type=checkbox]')
 assert.equal(await boxes.count(),2)
 await boxes.first().check()
 await p.locator('#applyFlow').click()
 assert.equal(await p.inputValue('#title'),'下載發票')
 assert.equal(await p.locator('article input').first().inputValue(),'保留原有說明')
 assert.match(await p.locator('article input').nth(1).inputValue(),/Download Invoice|確認下載/)
 assert(await p.locator('#risk').isVisible())
 assert(!await p.locator('#check').isChecked())
 await p.locator('#check').check()
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#zip').click()])
 const files=unzipSync(fs.readFileSync(await d.path()))
 const html=Buffer.from(files['handbook.html']).toString()
 assert(html.includes('保留原有說明')&&html.includes('href="#step-2"')&&html.includes('images/step-2.jpg'))
 const rgb=await p.evaluate(async base64=>{
   const img=new Image();img.src='data:image/jpeg;base64,'+base64;await img.decode()
   const c=document.createElement('canvas');c.width=800;c.height=400
   const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
   return [145,225,360].map(y=>ctx.getImageData(100,y,1,1).data[0])
 },Buffer.from(files['images/step-1.jpg']).toString('base64'))
 console.log(rgb)
 assert(rgb[0]<8&&rgb[1]<8&&rgb[2]>242)
 console.log('PASS')
}finally{await b.close()}
