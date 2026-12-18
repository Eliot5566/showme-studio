const scanFlags=new WeakMap()
let writes=Promise.resolve()
function saveDraft(){
 if(offline){$('status').textContent=tr('Changes in memory only');return}
 const draft={...guide,steps:guide.steps.map(step=>({...step}))}
 writes=writes.then(async()=>{
   const current=(await chrome.storage.session.get('guide')).guide
   if(!draft.id||draft.id!==current?.id)return
   await chrome.storage.session.set({guide:draft})
   $('status').textContent=tr('Saved in this browser session')
 }).catch(()=>{$('status').textContent=tr('Unsaved changes. Export before closing.')})
}

async function retake(){
 const stream=await navigator.mediaDevices.getDisplayMedia({
   video:{displaySurface:'browser'},audio:false,selfBrowserSurface:'exclude',surfaceSwitching:'exclude'
 })
 const video=document.createElement('video')
 try{
   if(stream.getVideoTracks()[0].getSettings().displaySurface!=='browser')
     throw Error('Select a browser tab, not a screen or window.')
   video.muted=true
   video.srcObject=stream
   await video.play()
   const canvas=document.createElement('canvas')
   canvas.width=Math.min(video.videoWidth,1440)
   canvas.height=Math.round(video.videoHeight*canvas.width/video.videoWidth)
   canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height)
   return canvas.toDataURL('image/jpeg',.9)
 }finally{
   stream.getTracks().forEach(track=>track.stop())
   video.srcObject=null
 }
}
function toolsFor(el,s){
 const bar=document.createElement('footer')
 el.append(bar)
 function button(label,action){
   const b=document.createElement('button')
   b.textContent=tr(label);b.onclick=action;bar.append(b)
   return b
 }
 if(!offline)button('Retake tab',async()=>{
   try{
     const src=await retake()
     if(!guide.steps.includes(s))return
     if(s.src&&!confirm(tr('Replace this image? All previous masks on this step will be lost.')))return
     delete s.x;delete s.y;s.src=src;draw()
   }catch(e){if(e.name!=='NotAllowedError')alert(tr(e.message))}
 })
 const img=el.querySelector('img')
 if(!img)return
 const frame=document.createElement('div')
 frame.className='frame'
 img.replaceWith(frame);frame.append(img);img.draggable=false
 if(offline&&location.hostname==='eliot5566.github.io'){
   const zh=chinese()
   const note=document.createElement('span')
   note.setAttribute('role','status')
   const report=text=>{note.textContent=text}
   const scan=button(zh?'掃描截圖':'Scan image',async()=>{
     if(el.querySelector('.scanResults')){el.querySelector('.scanResults').scrollIntoView({block:'center'});return}
     if(!window.showMeScanConsent){
       if(!confirm(zh?'首次從 jsDelivr 下載約 9 MB 繁中與英文辨識工具。圖片留在本機。結果可能遺漏，請自行核對。':'Download about 9 MB of English and Chinese OCR tools from jsDelivr? Images stay local. Check for missed text.'))return
       window.showMeScanConsent=true
     }
     scan.disabled=true
     scanFlags.set(s,true)
     $('check').checked=false
     gate()
     const before=s.src
     const valid=()=>el.isConnected&&s.src===before
     report(zh?'辨識中…':'Reading image…')
     try{
       const {review}=await import('./scan.js')
       await review({step:s,img,frame,el,valid,zh,report,dismiss:()=>{scanFlags.delete(s);gate()},commit:src=>{
         scanFlags.delete(s);s.src=src
         const i=guide.steps.indexOf(s)
         draw()
         $('list').children[i]?.scrollIntoView({block:'center'})
       }})
       if(valid()){
         if(!el.querySelector('.scanMark'))scanFlags.delete(s)
         $('check').checked=false;gate()
       }
     }catch{if(valid()){scanFlags.delete(s);gate()}report(zh?'辨識失敗，請改用手動遮罩。':'Scan failed. Use Mask area instead.')}
     finally{scan.disabled=false}
   })
   bar.append(note)
 }
 const toggle=button('Mask area',()=>{
   toggle.textContent=tr(frame.classList.toggle('masking')?'Drag to cover · Cancel':'Mask area')
 })
 button('Remove image',()=>{s.src='';draw()})
 let origin,box
 const point=e=>{
   const r=frame.getBoundingClientRect()
   return [Math.max(0,Math.min(r.width,e.clientX-r.left)),Math.max(0,Math.min(r.height,e.clientY-r.top))]
 }
 frame.onpointerdown=e=>{
   if(!frame.classList.contains('masking')||!img.naturalWidth||origin||e.button)return
   frame.setPointerCapture(e.pointerId)
   origin=point(e)
   box=document.createElement('div');box.className='box';frame.append(box)
 }
 function rect(e){
   const [x,y]=point(e),[a,b]=origin
   return [Math.min(a,x),Math.min(b,y),Math.abs(a-x),Math.abs(b-y)]
 }
 frame.onpointermove=e=>{
   if(!origin||!frame.hasPointerCapture(e.pointerId))return
   const [x,y,w,h]=rect(e)
   Object.assign(box.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
 }
 frame.onpointercancel=()=>{box?.remove();origin=null}
 frame.onpointerup=e=>{
   if(!origin||!frame.hasPointerCapture(e.pointerId))return
   const [x,y,w,h]=rect(e)
   frame.onpointercancel()
   if(w<3||h<3||!confirm(tr('Permanently cover this area in the current step?')))return
   const c=document.createElement('canvas')
   c.width=img.naturalWidth;c.height=img.naturalHeight
   const ctx=c.getContext('2d'),r=frame.getBoundingClientRect()
   ctx.drawImage(img,0,0)
   ctx.fillStyle='#000'
   ctx.fillRect(Math.floor(x*c.width/r.width)-2,Math.floor(y*c.height/r.height)-2,
     Math.ceil(w*c.width/r.width)+5,Math.ceil(h*c.height/r.height)+5)
   scanFlags.delete(s);s.src=c.toDataURL('image/jpeg',.93)
   const top=frame.getBoundingClientRect().top
   draw()
   const next=$('list').children[guide.steps.indexOf(s)].querySelector('img')
   next.onload=()=>window.scrollBy(0,next.getBoundingClientRect().top-top)
 }
}
