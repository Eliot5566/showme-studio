import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs/promises'
import crypto from 'node:crypto'
const html=await fs.readFile(process.argv[2]||'Studio.html','utf8')
const measured=html.replace("if(n%3===0)await delay(1)","window.peak=Math.max(window.peak||0,encoder.buffer.byteLength);if(n%3===0)await delay(1)")
const tmp=await fs.mkdtemp('bench-')
await fs.writeFile(tmp+'/measure.html',measured)
const b=await chromium.launch({channel:'chromium'})
try{
const p=await b.newPage({locale:'en-US'})
p.setDefaultTimeout(120000)
await p.goto(pathToFileURL(tmp+'/measure.html').href)
await p.evaluate(()=>{
 const seed=guide.steps
 guide.steps=Array.from({length:25},(_,i)=>({...seed[i%3],text:'Step '+(i+1)+' · '+seed[i%3].text}))
 draw(false)
})
await p.locator('#check').check()
await p.locator('#movie').click()
const start=Date.now()
const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#gif').click()])
const buf=await fs.readFile(await d.path())
const peak=await p.evaluate(()=>window.peak)
assert(peak>0)
console.log(JSON.stringify({ms:Date.now()-start,encoderBytes:peak,outputBytes:buf.length,sha256:crypto.createHash('sha256').update(buf).digest('hex')}))
}finally{await b.close()}
