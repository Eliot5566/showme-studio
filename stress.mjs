import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {unzipSync} from 'fflate'
import assert from 'node:assert/strict'
const base=fs.mkdtempSync('stress-'),out=path.resolve(base,'result'),input=path.join(base,'flow.json')
const flow=JSON.parse(fs.readFileSync('examples/digest.json'))
flow.steps=Array.from({length:25},(_,i)=>({...flow.steps[i%3],text:'步驟 '+(i+1)+' · '+flow.steps[i%3].text}))
fs.writeFileSync(input,JSON.stringify(flow))
console.time('render')
execFileSync(process.execPath,['cli.mjs',input,out],{stdio:'inherit'})
console.timeEnd('render')
assert.equal(Object.keys(unzipSync(fs.readFileSync(out+'/guide.zip'))).length,27)
const b=await chromium.launch({channel:'chromium'})
try{
 const page=await b.newPage()
 await page.goto(pathToFileURL(out+'/guide.html').href)
 assert(await page.evaluate(()=>document.images.length===25&&Array.from(document.images).every(i=>i.naturalWidth===1280)))
 const gif=fs.readFileSync(out+'/demo.gif')
 const frames=await page.evaluate(async data=>{
 const decoder=new ImageDecoder({data:Uint8Array.from(atob(data),c=>c.charCodeAt(0)),type:'image/gif'})
 await decoder.tracks.ready
 return decoder.tracks.selectedTrack.frameCount
 },gif.toString('base64'))
 assert.equal(frames,500)
 await page.goto(pathToFileURL(out+'/demo.webm').href)
 const video=await page.evaluate(async()=>{
 const v=document.querySelector('video');v.muted=true;v.playbackRate=8
 await v.play()
 await new Promise(r=>{v.onended=r})
 return [v.currentTime,v.videoWidth,v.videoHeight]
 })
 console.log({frames,video,bytes:gif.length})
 assert(video[0]>48&&video[1]===1280&&video[2]===720)
 console.log('PASS')
}finally{await b.close()}
