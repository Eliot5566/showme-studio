import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const b=await chromium.launch({channel:'chromium'})
try{
const p=await b.newPage({locale:'zh-TW',viewport:{width:1360,height:880}})
p.setDefaultTimeout(12000)
const errors=[]
p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
await p.context().setOffline(true)
await p.goto(pathToFileURL('Studio.html').href)
assert.equal(await p.locator('article').count(),3)
await p.screenshot({path:'Studio.png'})
await p.locator('#title').fill('我的教學')
await p.locator('#language').click()
assert.equal(await p.locator('#title').inputValue(),'我的教學')
await p.locator('#check').check()
for(const id of ['saveFile','zip','gif']){
 if(id==='gif')await p.locator('#movie').click()
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#'+id).click()])
 const buf=await fs.readFile(await d.path())
 if(id==='gif')assert.equal(buf.subarray(0,3).toString(),'GIF')
 if(id==='saveFile')assert.equal(JSON.parse(buf).title,'我的教學')
 console.log(d.suggestedFilename(),buf.length)
}
assert.deepEqual(errors,[])
}finally{await b.close()}
