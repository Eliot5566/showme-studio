import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const b=await chromium.launch({channel:'chromium'})
try{
 const p=await b.newPage({locale:'zh-TW',viewport:{width:1440,height:960}})
 p.setDefaultTimeout(18000)
 p.on('pageerror',console.error)
 p.on('dialog',d=>d.accept())
 const $=s=>p.locator(s)
 await p.context().setOffline(true)
 await p.goto(pathToFileURL('Studio.html').href)
 await $('.duration').first().selectOption('1')
 await $('.effect').first().selectOption('still')
 await $('.duration').nth(1).selectOption('4')
 await $('.effect').nth(1).selectOption('zoom')
 await $('#check').check()
 async function download(id){
  const [d]=await Promise.all([p.waitForEvent('download'),$('#'+id).click()])
  return fs.readFile(await d.path())
 }
 const data=await download('saveFile')
 await $('#picker').setInputFiles({name:'example.json',mimeType:'application/json',buffer:data})
 await p.getByText('草稿已還原').waitFor()
 assert.equal(await $('.effect').nth(1).inputValue(),'zoom')
 await $('#check').check()
 await $('#movie').click()
 await $('#segments button').nth(1).click()
 assert.equal(await $('#seek').inputValue(),'1')
 assert.equal(await $('#seek').getAttribute('max'),'7')
 await $('#speed').selectOption('3')
 await $('#segments button').last().click()
 assert.equal(await $('#seek').inputValue(),'5')
 assert.equal(await $('#seek').getAttribute('max'),'8')
 await $('#motion').screenshot({path:'Timeline.png'})
 const gif=await download('gif')
 const count=await p.evaluate(async src=>{
 const d=new ImageDecoder({type:'image/gif',data:Uint8Array.from(atob(src),x=>x.charCodeAt(0))})
 await d.tracks.ready;return d.tracks.selectedTrack.frameCount
 },gif.toString('base64'))
 assert.equal(count,80)
 const mp4=await download('mp4')
 const duration=await p.evaluate(async src=>{
 const video=document.createElement('video')
 video.muted=true;video.playbackRate=4
 video.src=URL.createObjectURL(new Blob([Uint8Array.from(atob(src),x=>x.charCodeAt(0))],{type:'video/mp4'}))
 await video.play();await new Promise(r=>video.onended=r)
 return video.currentTime
 },mp4.toString('base64'))
 console.log({duration,count})
 assert(duration>7.4&&duration<8.6)
 await fs.writeFile('timeline.mp4',mp4)
 console.log('PASS')
}finally{await b.close()}
