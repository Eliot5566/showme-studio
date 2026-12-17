import http from 'node:http'
import {spawn} from 'node:child_process'
import fs from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const server=http.createServer((req,res)=>{
 res.setHeader('Content-Type','text/html')
 res.end('<body style="margin:0"><div id="private" style="width:300px;height:200px;background:red">Private</div><button onclick="this.id=\'done\'" id="first">Next</button>')
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const dir=await fs.mkdtemp('check-')
async function run(){
 const child=spawn(process.execPath,['cli.mjs',dir+'/flow.json',dir+'/result'],{stdio:'inherit'})
 return new Promise(r=>child.on('exit',r))
}
try{
 const steps=['#first','#done'].map(click=>({text:'測試 <example>',click,mask:['#private']}))
 await fs.writeFile(dir+'/flow.json',JSON.stringify({title:'驗證',url:'http://127.0.0.1:'+server.address().port,steps}))
 assert.equal(await run(),0)
 assert.equal(await run(),1)
 const b=await chromium.launch({channel:'chromium'})
 try{
 const p=await b.newPage()
 await p.goto(pathToFileURL(dir+'/result/guide.html').href)
 assert.equal(await p.locator('h2').first().textContent(),'測試 <example>')
 const pixel=await p.evaluate(()=>{
 const c=document.createElement('canvas').getContext('2d')
 c.drawImage(document.images[0],0,0)
 return c.getImageData(100,100,1,1).data[0]
 })
 assert(pixel<10)
 await p.goto(pathToFileURL(dir+'/result/demo.webm').href)
 await p.evaluate(()=>{const v=document.querySelector('video');v.muted=true;return v.play()})
 await p.waitForFunction(()=>document.querySelector('video').currentTime>1)
 console.log('PASS')
 }finally{await b.close()}
}finally{server.close()}
