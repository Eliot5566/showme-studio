#!/usr/bin/env node
import {chromium} from 'playwright-core'
import {unzipSync} from 'fflate'
import fs from 'node:fs/promises'
import path from 'node:path'
const root=import.meta.dirname
const valid=s=>typeof s==='string'&&s.trim().length>0
async function main(){
 const [file,folder='showme-output',...extra]=process.argv.slice(2)
 if(!file||file==='--help')return console.log('node cli.mjs <flow.json> [new-output-folder]')
 if(extra.length)throw Error('Unexpected arguments')
 const flow=JSON.parse(await fs.readFile(file,'utf8'))
 const url=new URL(flow.url)
 const demo=url.href==='https://example.invalid/'
 if(!demo&&!(url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname)))throw Error('Use a local HTTP demo site only')
 const {title,steps,style='iris',ratio='wide',frame='browser',mp4=false}=flow
 if(!['wide','square','tall'].includes(ratio)||!['browser','plain'].includes(frame)||typeof mp4!=='boolean')throw Error('Invalid ratio, frame or mp4 option')
 if(!valid(title)||!(typeof style==='string'&&(['iris','ink','sand','mint','lagoon','berry'].includes(style)||/^#[a-f0-9]{6}$/i.test(style)))||!Array.isArray(steps)||!steps.length||steps.length>25)throw Error('Expected title, style and 1–25 steps')
 for(const s of steps)if((s.duration!==undefined&&![1,2,3,4,5].includes(s.duration))||(s.effect!==undefined&&!["still","zoom"].includes(s.effect))||!valid(s.text)||!valid(s.click)||!Array.isArray(s.mask??[])||!(s.mask??[]).every(valid))throw Error('Each step needs text, click and optional mask selectors')
 const out=path.resolve(folder)
 await fs.mkdir(out)
 const browser=await chromium.launch({channel:'chromium',headless:true})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720},serviceWorkers:'block',acceptDownloads:false})
 page.setDefaultTimeout(8000)
 await page.route('**/*',r=>{
   const target=new URL(r.request().url())
   if(target.origin!==url.origin)return r.abort()
   if(demo)return r.fulfill({path:path.join(root,'examples/demo.html'),contentType:'text/html'})
   return r.continue()
 })
 await page.goto(url.href,{waitUntil:'domcontentloaded'})
 const draft={title,style,steps:[]}
 for(const [i,s] of steps.entries()){
   console.error('Capturing '+(i+1)+'/'+steps.length)
   const button=page.locator(s.click)
   await button.click({trial:true})
   await page.evaluate(()=>document.fonts.ready)
   const rect=await button.boundingBox()
   if(!rect)throw Error('Target disappeared')
   const mask=(s.mask??[]).map(selector=>page.locator(selector))
   for(const m of mask)await m.first().waitFor({state:'visible'})
   const img=await page.screenshot({type:'jpeg',quality:90,mask,maskColor:'#000000',animations:'disabled'})
   draft.steps.push({duration:s.duration,effect:s.effect,text:s.text,x:(rect.x+rect.width/2)/1280,y:(rect.y+rect.height/2)/720,src:'data:image/jpeg;base64,'+img.toString('base64')})
   await button.click()
 }
 await page.context().close()
 const portable=JSON.stringify({format:'showme/1',...draft})
 if(Buffer.byteLength(portable)<=8000000)await fs.writeFile(path.join(out,'walkthrough.showme.json'),portable)
 else console.error('Portable draft skipped: over 8 MB')
 const studio=await browser.newPage({locale:'en-US'})
 studio.setDefaultTimeout(180000)
 studio.on('pageerror',e=>console.error(e.message))
 await studio.route('**/*',r=>{
   const name=new URL(r.request().url()).pathname.slice(1)
   if(!/^[a-z0-9.-]+\.(js|mjs|css|html|svg)$/.test(name))return r.abort()
   return r.fulfill({path:path.join(root,'extension',name),...(/\.m?js$/.test(name)?{contentType:'text/javascript'}:{})})
 })
 await studio.addInitScript(data=>{window.draft=data},draft)
 await studio.goto('https://studio.invalid/editor.html')
 async function download(id,name){
   console.error('Generating '+name)
   const [d]=await Promise.all([studio.waitForEvent('download'),studio.locator('#'+id).click()])
   await d.saveAs(path.join(out,name))
 }
 await studio.locator('#check').check()
 await download('zip','guide.zip')
 const files=unzipSync(await fs.readFile(path.join(out,'guide.zip')))
 await fs.mkdir(path.join(out,'images'))
 for(const [name,data] of Object.entries(files)){
   if(!/^(README\.md|guide\.html|images\/step-\d+\.jpg)$/.test(name))throw Error('Unexpected archive entry')
   await fs.writeFile(path.join(out,name),data)
 }
 await studio.locator('#movie').click()
 await studio.locator('#ratio').selectOption(ratio)
 await studio.locator('#frame').selectOption(frame)
 await download('gif','demo.gif')
 await download('webm','demo.webm')
 if(mp4){
   if(!await studio.evaluate(()=>MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42001f')))throw Error('H.264 unavailable. WebM is saved.')
   await download('mp4','demo.mp4')
 }
 await fs.appendFile(path.join(out,'README.md'),'\n## Demo\n\n![Walkthrough](demo.gif)\n')
 console.log(JSON.stringify({out,steps:steps.length,reviewRequired:true,files:await fs.readdir(out)}))
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1})



