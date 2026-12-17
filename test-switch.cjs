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
const other=await ctx.newPage()
await other.setContent('<button>Other tab</button>')
await other.getByText('Other tab').click()
await page.bringToFront()
await page.waitForTimeout(200)
const count=async()=>sw.evaluate(async()=> (await chrome.storage.session.get('guide')).guide.steps.length)
if(await count()!==0)throw Error('Unexpected step from another tab')
await sw.evaluate(()=>{
 const capture=chrome.tabs.captureVisibleTab.bind(chrome.tabs)
 chrome.tabs.captureVisibleTab=async(...args)=>{
   self.inFlight=true
   await new Promise(resolve=>setTimeout(resolve,800))
   const src=await capture(...args)
   self.inFlight=false
   return src
 }
})
await page.getByText('Go').click()
await page.waitForTimeout(120)
if(!await sw.evaluate(()=>self.inFlight))throw Error('Expected pending capture')
await other.bringToFront()
await page.bringToFront()
await page.waitForTimeout(1200)
if(await count()!==0)throw Error('Kept screenshot despite tab switch')
await page.getByText('Go').click()
await page.waitForTimeout(1500)
if(await count()!==1)throw Error('Normal capture failed')
await page.reload()
await page.waitForTimeout(700)
const state=await sw.evaluate(async()=> (await chrome.storage.session.get('active')).active)
if(state!==null)throw Error('Did not stop on navigation')
console.log('PASS')
}finally{await ctx.close()}
})()






