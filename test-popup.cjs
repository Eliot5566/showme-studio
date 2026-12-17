const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path')
const dir=fs.mkdtempSync(path.resolve('popup-check-'))
fs.cpSync('extension',dir,{recursive:true})
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')))
if(manifest.host_permissions)throw Error('Unexpected host permissions')
fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(manifest))
;(async()=>{
const ctx=await chromium.launchPersistentContext('',{channel:'chromium',headless:true,args:['--load-extension='+dir,'--disable-extensions-except='+dir]})
try{
const sw=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker',{timeout:5000})
const page=ctx.pages()[0]
await page.route('https://demo.test/',r=>r.fulfill({contentType:'text/html',body:'<button>Go</button>'}))
await page.goto('https://demo.test/')
const session=await ctx.newCDPSession(page)
async function popup(){
  const browserSession=await ctx.browser().newBrowserCDPSession()
 const targetInfo=(await browserSession.send('Target.getTargets',{filter:[{type:'tab'}]})).targetInfos.find(t=>t.url.includes('demo.test'))
 await browserSession.send('Extensions.triggerAction',{id:new URL(sw.url()).hostname,targetId:targetInfo.targetId})
 await page.waitForTimeout(500)
 const target=(await session.send('Target.getTargets')).targetInfos.find(t=>t.url.endsWith('/popup.html'))
 if(!target)throw Error('Missing popup')
 const {sessionId}=await session.send('Target.attachToTarget',{targetId:target.targetId})
 const before=await sw.evaluate(async()=>!!(await chrome.storage.session.get('active')).active)
 async function evaluate(expression){
   const id=++seq
   const answer=new Promise((resolve,reject)=>{
     const event='Target.receivedMessageFromTarget'
     const timeout=setTimeout(()=>{session.off(event,handler);reject(Error('No popup response'))},4000)
     function handler(msg){
       if(msg.sessionId!==sessionId)return
       const data=JSON.parse(msg.message)
       if(data.id!==id)return
       clearTimeout(timeout);session.off(event,handler);resolve(data.result?.result?.value)
     }
     session.on(event,handler)
   })
   await session.send('Target.sendMessageToTarget',{sessionId,message:JSON.stringify({id,method:'Runtime.evaluate',params:{expression,returnByValue:true}})})
   return answer
 }
 let seq=0
 for(let n=0;n<50;n++){
   const title=await evaluate('(()=>{const b=document.querySelector("#export");if(!b||b.disabled||!b.onclick)return "";const title=b.textContent;b.click();return title})()')
   if(title){console.log(title);break}
   await page.waitForTimeout(100)
 }
 for(let n=0;n<50;n++){
   const active=await sw.evaluate(async()=>!!(await chrome.storage.session.get('active')).active)
   if(active!==before)return
   await page.waitForTimeout(100)
 }
 throw Error('Toolbar action did not change the recording state')
}
await popup()
console.log(await sw.evaluate(async()=> (await chrome.storage.session.get('active')).active))
await page.getByText('Go').click()
await page.waitForTimeout(800)
await popup()
const state=await sw.evaluate(async()=>{const {active,guide}=await chrome.storage.session.get(['active','guide']);return [active,guide?.steps.length,guide?.steps[0]?.src.length]})
console.log(state)
if(state[0]||state[1]!==1||!state[2])throw Error('Capture failed')
}finally{await ctx.close()}
})()







