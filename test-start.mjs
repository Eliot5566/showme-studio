import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {unzipSync} from 'fflate'
const b=await chromium.launch({channel:'chromium'})
try{
const p=await b.newPage({locale:'zh-TW'})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.setDefaultTimeout(10000)
await p.goto(process.argv[2]||new URL('Studio.html',import.meta.url).href)
const $=s=>p.locator(s)
for(const width of [390,1360]){
 await p.setViewportSize({width,height:850})
 console.log(width,await p.evaluate(()=>document.body.scrollWidth),await $('#myPictures').innerText())
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
}
await $('#trySteps').click()
assert(await $('article input').first().evaluate(el=>el===document.activeElement))
const file=await p.screenshot()
const upload=async files=>{
 const [pick]=await Promise.all([p.waitForEvent('filechooser'),$('#myPictures').click()])
 await pick.setFiles(files)
}
await upload([{name:'bad.jpg',mimeType:'image/jpeg',buffer:Buffer.from('bad')}])
await p.waitForFunction(()=>!document.querySelector('#create').inert)
assert.equal(await $('article').count(),3)
await upload([{name:'ok.png',mimeType:'image/png',buffer:file}])
await p.waitForFunction(()=>document.querySelectorAll('article').length===1)
await $('article input').first().fill('test@example.com')
assert(await $('#risk').isVisible())
await $('article input').first().fill('打開設定')
assert(await $('#risk').isHidden())
await $('.nextStep').click()
assert(await $('#pack').isDisabled())
await $('#packFormat').selectOption('webm')
await $('#check').check()
p.on('console',msg=>console.log(msg.text()))
await p.evaluate(()=>{const el=document.querySelector('#progress');new MutationObserver(()=>{if(!el.textContent.includes('·'))console.log(el.textContent)}).observe(el,{childList:true})})
const [d]=await Promise.all([p.waitForEvent('download',{timeout:45000}),$('#pack').click()])
const files=unzipSync(fs.readFileSync(await d.path()))
assert(Buffer.from(files['captions.srt']).toString().includes('打開設定'))
assert.equal(Buffer.from(files['showme.gif']).subarray(0,3).toString(),'GIF')
assert(files['showme.webm'].length>1000)
assert.deepEqual(errors,[])
console.log('PASS',Object.keys(files))
}finally{await b.close()}
