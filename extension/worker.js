const db=chrome.storage.session
let pending=Promise.resolve()
function queue(fn){
 pending=pending.then(fn).catch(async e=>{
   console.warn(e.message)
   await detach()
   await db.set({active:null})
   await badge('!')
   await review()
 })
}
const badge=text=>chrome.action.setBadgeText({text})
async function review(){
 const url=chrome.runtime.getURL('editor.html')
 const [editor]=await chrome.runtime.getContexts({contextTypes:['TAB'],documentUrls:[url]})
 if(editor){
   await chrome.tabs.update(editor.tabId,{active:true})
   await chrome.windows.update(editor.windowId,{focused:true})
   return chrome.tabs.reload(editor.tabId)
 }
 return chrome.tabs.create({url})
}
async function detach(){
 const {active}=await db.get('active')
 if(active)await chrome.tabs.sendMessage(active.id,{command:'detach'},{documentId:active.doc}).catch(()=>{})
}
async function stop(){
 await detach()
 await db.set({active:null})
 await badge('')
 await review()
}
function listen(){
 if(window.__showMe)return
 window.__showMe=true
 const control=new AbortController()
 function detach(m){
   if(m.command!=="detach")return
   control.abort()
   window.__showMe=false
   chrome.runtime.onMessage.removeListener(detach)
 }
 chrome.runtime.onMessage.addListener(detach)
 document.addEventListener('pointerdown',e=>{
   if(!e.isTrusted||e.button||document.hidden)return
   const t=e.target.closest('input,textarea,select,[contenteditable],button,a,[role=button]')||e.target
   if(t.matches('input,textarea,select,[contenteditable]'))return
   chrome.runtime.sendMessage({x:e.clientX/innerWidth,y:e.clientY/innerHeight,
     label:(t.getAttribute('aria-label')||(t.matches('button,a,[role=button]')&&t.innerText)||'').trim().slice(0,60)})
 },{capture:true,signal:control.signal})
}
async function start(tab,zh=false){
 const {active,guide}=await db.get(['active','guide'])
 if(active)return stop()
 if(guide)return review()
 if(!/^https?:/.test(tab.url))return review()
 const [doc]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:listen})
 await db.set({active:{id:tab.id,doc:doc.documentId},guide:{id:crypto.randomUUID(),zh,title:zh?'未命名教學':'Untitled walkthrough',steps:[]}})
 await badge('REC')
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(s.url!==chrome.runtime.getURL('popup.html')||m.command!=='toggle')return
 queue(async()=>start(await chrome.tabs.get(m.id),m.zh))
 pending.finally(()=>reply(true))
 return true
})
let viewportEpoch=0
chrome.tabs.onActivated.addListener(()=>{viewportEpoch++})
for(const event of [chrome.tabs.onRemoved,chrome.tabs.onUpdated]){
 event.addListener((id,info)=>{if(info.status==='loading'||info.isWindowClosing!==undefined){
   viewportEpoch++
   queue(async()=>{
   if((await db.get('active')).active?.id===id)await stop()
 })}})
}
chrome.runtime.onMessage.addListener((m,s)=>{
 if(!s.tab||m.command)return
 const epoch=viewportEpoch
 queue(async()=>{
 const {active,guide}=await db.get(['active','guide'])
 if(!s.tab||!active||active.doc!==s.documentId||active.id!==s.tab.id)return
 const visible=async()=> (await chrome.tabs.query({active:true,windowId:s.tab.windowId}))[0]?.id===active.id
 if(!await visible()||viewportEpoch!==epoch)return
 let src=''
 if(Date.now()-(guide.last||0)>550){
   guide.last=Date.now()
   try{src=await chrome.tabs.captureVisibleTab(s.tab.windowId,{format:'jpeg',quality:75})}catch{}
 }
 if(!await visible()||viewportEpoch!==epoch)return
 if(src){
   const bitmap=await createImageBitmap(await (await fetch(src)).blob())
   const w=Math.min(bitmap.width,1440),h=Math.round(bitmap.height*w/bitmap.width)
   const canvas=new OffscreenCanvas(w,h),c=canvas.getContext('2d')
   c.drawImage(bitmap,0,0,w,h)
   bitmap.close()
   for(const [r,color] of [[18,'white'],[15,'#ff4935']]){
     c.beginPath();c.arc(w*m.x,h*m.y,r,0,7);c.strokeStyle=color;c.lineWidth=4;c.stroke()
   }
   const bytes=new Uint8Array(await (await canvas.convertToBlob({type:'image/jpeg',quality:.8})).arrayBuffer())
   let raw=''
   for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
   src='data:image/jpeg;base64,'+btoa(raw)
 }
 if(viewportEpoch!==epoch)return
 guide.steps.push({x:m.x,y:m.y,text:guide.zh?(m.label?'點選「'+m.label+'」':'點選標示區域'):m.label?'Click “'+m.label+'”':'Click the highlighted area',src})
 await db.set({guide})
 if(guide.steps.length>=25||await db.getBytesInUse(null)>7500000)await stop()
 })
})

