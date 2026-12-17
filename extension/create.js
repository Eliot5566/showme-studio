let dragging=null
function reorder(from,to){
 const a=guide.steps
 if(from===to||!a[from]||!a[to])return
 a.splice(to,0,...a.splice(from,1))
 draw()
 $('rail').children[to].focus({preventScroll:true})
 $('list').children[to].scrollIntoView({block:'start'})
}
function draggableStep(b,i){
 b.draggable=true
 b.title=tr('Drag to reorder')
 b.ondragstart=e=>{
   dragging=i;e.dataTransfer.effectAllowed='move'
   e.dataTransfer.setData('text/plain',String(i+1))
 }
 b.ondragover=e=>{if(dragging!==null){e.preventDefault();b.classList.add('target')}}
 b.ondragleave=()=>b.classList.remove('target')
 b.ondragend=()=>{dragging=null;document.querySelectorAll('.target').forEach(el=>el.classList.remove('target'))}
 b.ondrop=e=>{
   if(dragging===null)return
   e.preventDefault()
   const from=dragging;dragging=null;b.classList.remove('target')
   reorder(from,i)
 }
}
if(offline){
 const bar=$('create'),pick=$('images')
 bar.hidden=false
 function blank(){
   if(guide.steps.length&&!confirm(tr('Discard edits and start a new guide?')))return
   guide={title:tr('Untitled guide'),steps:[],style:guide.style}
   draw();$('title').select()
 }
 $('blank').onclick=blank
 $('addText').onclick=()=>{
   if(guide.steps.length>=25)return say(tr('Maximum 25 steps.'))
   guide.steps.push({text:tr('Describe this step'),src:''})
   draw();$('list').lastElementChild.querySelector('input').select()
 }
 let replacing=false
 $('myPictures').onclick=()=>{replacing=guide===sampleGuide;pick.click()}
 $('addImages').onclick=()=>{replacing=false;pick.click()}
 pick.onchange=()=>{const files=Array.from(pick.files);pick.value='';importFiles(files,replacing);replacing=false}
 bar.ondragover=e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();bar.classList.add('target')}}
 bar.ondragleave=()=>bar.classList.remove('target')
 bar.ondrop=e=>{e.preventDefault();bar.classList.remove('target');importFiles([...e.dataTransfer.files])}
 for(const name of ['dragover','drop'])window.addEventListener(name,e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()})
 async function importFiles(files,replace=false){
   if(!files.length||bar.inert)return
   const original=guide,base=replace?{title:tr('Untitled guide'),steps:[],style:guide.style}:guide
   if(files.length+base.steps.length>25)return say(tr('Maximum 25 steps.'))
   const current=base,added=[]
   bar.inert=true
   try{
     for(const f of files){
       if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>20000000)throw Error()
       const bitmap=await createImageBitmap(f)
       try{
         const scale=Math.min(1,1440/Math.max(bitmap.width,bitmap.height))
         const canvas=document.createElement('canvas')
         canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
         const c=canvas.getContext('2d')
         c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height)
         c.drawImage(bitmap,0,0,canvas.width,canvas.height)
         added.push({text:tr('Describe this step'),src:canvas.toDataURL('image/jpeg',.88)})
       }finally{bitmap.close()}
     }
     if(guide!==original||(replace&&guide!==sampleGuide))return
     if(new Blob([JSON.stringify({...base,steps:base.steps.concat(added)})]).size>7999000)return say(tr('Draft exceeds the 8 MB import limit.'))
     guide=base;const index=guide.steps.length
     guide.steps.push(...added)
     draw();focusStep(index)
   }catch{say(tr('Use valid PNG, JPEG or WebP images up to 20 MB each. No images added.'))}
   finally{bar.inert=false}
 }
}
function timingControls(el,step){
 const group=document.createElement('div')
 group.className='timing'
 function choice(key,label,items){
   const select=document.createElement('select')
   select.className=key
   select.setAttribute('aria-label',label)
   for(const [value,text] of items)select.add(new Option(text,value))
   select.value=step[key]??''
   select.onchange=()=>{
     if(!select.value)delete step[key]
     else step[key]=key==='duration'?Number(select.value):select.value
     change()
   }
   group.append(select)
 }
 choice('duration',chinese()?'步驟時間':'Step duration',[['',chinese()?'預設秒數':'Default duration'],...[1,2,3,4,5].map(n=>[n,n+(chinese()?' 秒':'s')])])
 choice('effect',chinese()?'動畫':'Animation',[['',chinese()?'自動運鏡':'Auto motion'],['still',chinese()?'靜態畫面':'Still frame'],['zoom',chinese()?'只縮放':'Zoom only']])
 el.append(group)
}
