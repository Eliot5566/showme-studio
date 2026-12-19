import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'
const dir=await fs.mkdtemp('motion-')
console.log(dir)
const b=await chromium.launch({channel:'chromium'})
try{
const p=await b.newPage({locale:'zh-TW',viewport:{width:1440,height:960}})
p.setDefaultTimeout(45000)
p.on('pageerror',console.error)
await p.context().setOffline(true)
await p.goto(pathToFileURL('Studio.html').href)
await p.locator('#check').check()
await p.locator('#movie').click()
for(const [ratio,w,h] of [['tall',720,1280],['wide',1280,720],['square',960,960]]){
 await p.selectOption('#look',ratio==='tall'?'paper':ratio==='wide'?'night':'classic',{force:true})
 await p.locator('#ratio').selectOption(ratio)
 await p.waitForTimeout(1050)
 await p.locator('#film').screenshot({path:dir+'/'+ratio+'.png'})
 for(const format of ['mp4','gif',...(ratio==='square'?['webm']:[])]){
 if(ratio==='tall'&&format==='mp4')await p.evaluate(()=>{
   const original=MediaRecorder.prototype.start
   window.recordings=0
   MediaRecorder.prototype.start=function(...args){
     original.apply(this,args)
     if(++window.recordings===1)setTimeout(()=>{
       const until=performance.now()+750
       while(performance.now()<until){}
     },200)
   }
 })
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#'+format).click()])
 if(ratio==='tall'&&format==='mp4')assert.equal(await p.evaluate(()=>window.recordings),2)
 const file=path.resolve(dir,ratio+'.'+format)
 await d.saveAs(file)
 const bytes=await fs.readFile(file)
 console.log(ratio,format,bytes.length)
 if(format==='gif'){
 assert.equal(bytes.readUInt16LE(6),w/2);assert.equal(bytes.readUInt16LE(8),h/2)
 }else{
 if(format==='mp4'){assert(bytes.includes('avc1'));assert(bytes.includes('ftyp'))}
 const v=await b.newPage()
 await v.goto(pathToFileURL(file).href)
 const dims=await v.evaluate(async()=>{
 const vid=document.querySelector('video')
 vid.muted=true;vid.playbackRate=4
 await vid.play()
 await new Promise((r,j)=>{vid.onended=r;setTimeout(()=>j(Error('Playback stalled')),9000)})
 return [vid.videoWidth,vid.videoHeight,vid.currentTime]
 })
 console.log(dims)
 assert(dims[0]===w&&dims[1]===h&&dims[2]>5.5)
 await v.close()
 await p.bringToFront()
 }
 }
}
console.log('PASS')
}finally{await b.close()}
