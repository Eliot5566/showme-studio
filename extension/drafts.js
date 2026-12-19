function localizeSample(next){
 next.title="安排專注時段"
 next.steps.forEach((step,i)=>step.text=["選擇 25 分鐘的專注時段","關閉通知","啟動計時器"][i])
}
const openDraft=$('openDraft'), saveFile=$('saveFile'), picker=$('picker')
const prefix='data:image/jpeg;base64,'
const say=msg=>{$('status').textContent=msg;$('tip').textContent=msg}
function draftButtons(){
 saveFile.disabled=!guide?.steps.length||!$('check').checked
 openDraft.disabled=!!guide?.steps.length
 if(offline){openDraft.disabled=false;$('welcome').hidden=true}
}
saveFile.onclick=()=>{
 if(saveFile.disabled)return

 const a=document.createElement('a')
 const blob=new Blob([JSON.stringify(fileDraft())],{type:'application/json'})
 if(blob.size>8000000)return say(tr('Draft exceeds 8 MB. Export a ZIP or reduce image count.'))
 a.href=URL.createObjectURL(blob)
 a.download='walkthrough.showme.json';a.click();dirty=false;sampleGuide=null;updateSummary()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
openDraft.onclick=()=>picker.click()
async function readDraft(file){
 if(file.size>8000000)throw Error('Draft exceeds the 8 MB import limit.')
 const invalid=()=>{throw Error('Invalid ShowMe draft. No changes made.')}
 let data
 try{data=JSON.parse(await file.text())}catch{invalid()}
 if(!data||data.format!=='showme/1'||typeof data.title!=='string'||(typeof data.style!=='string'||(!Object.hasOwn(mats,data.style)&&!isColor(data.style)))||
    !Array.isArray(data.steps)||!data.steps.length||data.steps.length>25)invalid()
 const steps=[]
 for(const item of data.steps){
   if(!item||typeof item.text!=='string'||typeof item.src!=='string')invalid()
   const {src,text,x,y}=item
   const step={src,text}
   if(item.script!==undefined){
     if(typeof item.script!=='string'||item.script.length>110)invalid()
     if(item.script.trim())step.script=item.script
   }
   if(item.duration!==undefined){
     if(![1,2,3,4,5].includes(item.duration))invalid()
     step.duration=item.duration
   }
   if(item.effect!==undefined){
     if(!['still','zoom'].includes(item.effect))invalid()
     step.effect=item.effect
   }
   if(x!==undefined||y!==undefined){
     if(![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=1))invalid()
     Object.assign(step,{x,y})
   }
   if(src){
     if(!src.startsWith(prefix)||/[^A-Za-z0-9+/=]/.test(src.slice(prefix.length)))invalid()
     try{
       const raw=atob(src.slice(prefix.length))
       if(!raw.startsWith('\xff\xd8\xff'))invalid()
       const image=await createImageBitmap(new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:'image/jpeg'}))
       const pixels=image.width*image.height
       image.close()
       if(pixels>10000000)invalid()
     }catch{invalid()}
   }
   steps.push(step)
 }
 return {id:crypto.randomUUID(),title:data.title,style:data.style,steps}
}
picker.onchange=()=>loadDraft(picker.files[0])
async function loadDraft(file,example=false){
 picker.value=''
 if(!file)return
 openDraft.disabled=true
 try{
   const next=await readDraft(file)
   if(example&&chinese())localizeSample(next)
   if(offline){
     if(guide.steps.length&&!confirm(tr('Replace current edits with this draft?')))return
     guide=next;dirty=false;draw(false);$('status').textContent=tr('Draft restored');return
   }
   await writes
   const {guide:current,active}=await chrome.storage.session.get(['guide','active'])
   if(active||current?.steps.length||current?.id!==guide?.id)throw Error('Finish or discard the current recording before opening a file.')
   await chrome.storage.session.set({guide:next})
   guide=next;draw(false)
   $('status').textContent=tr(example?'Example ready':'Draft restored')
 }catch(e){say(tr(e.message))}
 finally{draftButtons()}
}


$('sample').onclick=async()=>{
 $('sample').disabled=true
 try{await loadDraft(await (await fetch('sample.json')).blob(),true)}
 catch(e){say(e.message)}
 finally{$('sample').disabled=false}
}
