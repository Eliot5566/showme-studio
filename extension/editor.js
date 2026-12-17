let guide,removed,dirty=false,sampleGuide
const fileDraft=()=>({format:'showme/1',title:guide.title,style:guide.style||'iris',steps:guide.steps})
function updateSummary(){
 const a=guide.steps
 const seconds=a.reduce((total,step)=>total+(step.duration||Number($('speed').value)),0)
 const bytes=a.reduce((sum,step)=>sum+step.src.length,0)+new TextEncoder().encode(JSON.stringify({...fileDraft(),steps:a.map(s=>({...s,src:''}))})).length
 $('summary').textContent=chinese()?a.length+' / 25 步 · '+seconds+' 秒':a.length+' / 25 steps · '+seconds+'s'
 $('capacity').textContent=(bytes/1e6).toFixed(2)+' / 8 MB'
 $('meter').value=bytes
 $('notice').textContent=tr(bytes>8000000?'Over 8 MB. Remove images to save a draft. ZIP is still available.':!a.length?'Add an image or a text step to begin.':offline&&!dirty&&guide===sampleGuide?'Start with New guide or edit the sample below.':'Review screenshots and captions before export.')
 $('undoStep').hidden=!removed||removed.guide!==guide||a.length>=25
}
$('undoStep').onclick=()=>{
 if(!removed||removed.guide!==guide||guide.steps.length>=25)return
 const {step,index}=removed;removed=null
 guide.steps.splice(index,0,step);draw()
}
$('speed').addEventListener('change',updateSummary)
if(offline)window.addEventListener('beforeunload',e=>{
 if(dirty&&guide.steps.length){e.preventDefault();e.returnValue=true}
})

const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function slides(){
 return '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>'+esc(guide.title)+'</title><style>body{margin:0;background:'+palette(guide.style).background+';color:'+palette(guide.style).ink+';font:18px system-ui;text-align:center}section{padding:4vh 6%;min-height:100vh;box-sizing:border-box;overflow-wrap:anywhere}img{max-width:100%;max-height:60vh;border-radius:12px}a{color:inherit;padding:16px;display:inline-block}@media print{section{break-after:page;min-height:0}a{display:none}body{color:black;background:white}}</style>'+guide.steps.map((s,i,a)=>
 '<section id="s'+i+'">'+esc(guide.title)+' · '+(i+1)+' / '+a.length+'<h2>'+esc(s.text)+'</h2>'+(s.src?'<img alt="Step '+(i+1)+'" src="'+s.src+'">':'')+'<div>'+(i?'<a href="#s'+(i-1)+'">'+tr('← Back')+'</a>':'')+'<a href="#s'+((i+1)%a.length)+'">'+tr(i===a.length-1?'Restart':'Next →')+'</a></div></section>').join('')
}
function gate(){
 draftButtons()
 $('movie').disabled=$('zip').disabled=$('print').disabled=!$('check').checked||!guide.steps.length
}
function change(persist=true){
 if(persist){dirty=true;sampleGuide=null;saveDraft()}
 updateSummary()
 $('check').checked=false;gate()
}
function draw(persist=true){
 const a=guide.steps
 if(removed&&removed.guide!==guide)removed=null
 $('welcome').hidden=!!a.length
 $('title').value=guide.title
 $('count').textContent=chinese()?'操作教學 / '+a.length+' 步':'WALKTHROUGH   /   '+a.length+' STEPS'
 $('preview').disabled=!a.length
 $('tip').textContent=tr(a.length?'Retake replaces a screenshot using a tab you choose. Mask area permanently covers pixels. Check captions separately.':'Open a saved .showme.json file, or use the toolbar to record a demo page. Discard an empty session before recording.')
 if(offline)$('tip').textContent=tr('Offline demo · Save a draft before closing or refreshing.')
 $('list').replaceChildren()
 a.forEach((s,i)=>{
   const el=document.createElement('article')
   el.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span><input aria-label="Step caption"><button title="Move up">↑</button><button>Delete</button>'
   el.querySelector('button').title=tr('Move up')
   el.querySelectorAll('button')[1].textContent=tr('Delete')
   el.querySelector('input').setAttribute('aria-label',tr('Step caption'))
   const input=el.querySelector('input')
   input.value=s.text;input.oninput=()=>{s.text=input.value;document.getElementById('rail').children[i].lastChild.textContent=(i+1)+'  '+s.text;change()}
   const [up,del]=el.querySelectorAll('button')
   up.disabled=!i;up.onclick=()=>reorder(i,i-1)
   const down=document.createElement('button');down.textContent='↓';down.disabled=i===a.length-1;down.title=chinese()?'向下移動':'Move down';down.onclick=()=>reorder(i,i+1);up.after(down)
   del.onclick=()=>{removed={step:s,index:i,guide};a.splice(i,1);draw()}
   if(s.src){const img=new Image();img.src=s.src;el.append(img)}
   else el.append(offline?(chinese()?'純文字':'Text only'):tr('Text only · capture missed or rate limited'))
   toolsFor(el,s);timingControls(el,s)
   $('list').append(el)
 })
 rail()
 change(persist)
}
$('title').oninput=e=>{guide.title=e.target.value;change()}
$('check').onchange=gate
async function show(print){
 const win=window.open('','_blank')
 if(!win){say(chinese()?'請允許此頁開啟預覽視窗。':'Allow popups to preview the guide.');return}
 try{
   const doc=win.document
   const parsed=new DOMParser().parseFromString(slides(),'text/html')
   const head=parsed.head,body=parsed.body
   doc.documentElement.replaceChildren(doc.adoptNode(head),doc.adoptNode(body))
   doc.documentElement.lang=document.documentElement.lang
   if(print){
     await Promise.all([...doc.images].map(img=>img.decode()))
     await doc.fonts.ready
     if(!win.closed)win.print()
   }
 }catch{
   say(chinese()?'無法完成預覽，請重新開啟或下載 HTML。':'Preview failed. Try again or download HTML.')
 }
}
$('preview').onclick=()=>show(false)
$('print').onclick=()=>show(true)
$('zip').onclick=()=>{
 const md=s=>esc(s.replace(/\s+/g,' ')).replace(/([\\`*_{}\[\]()#+.!|~-])/g,'\\$1')
 let readme='# '+md(guide.title)+'\n'
 const files={'guide.html':fflate.strToU8(slides())}
 guide.steps.forEach((s,i)=>{
   readme+='\n## '+(i+1)+'. '+md(s.text)+'\n'
   if(!s.src)return
   const path='images/step-'+(i+1)+'.jpg'
   files[path]=Uint8Array.from(atob(s.src.split(',')[1]),c=>c.charCodeAt(0))
   readme+='\n![Step '+(i+1)+']('+path+')\n'
 })
 files['README.md']=fflate.strToU8(readme)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([fflate.zipSync(files,{level:0})],{type:'application/zip'}))
 link.download='showme-guide.zip';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('clear').onclick=async()=>{
 if(offline){if(confirm(tr('Reset all edits to the example?'))){dirty=false;location.reload()};return}
 if(confirm(tr('Delete this recording and close the editor?'))){
   await writes
   if((await chrome.storage.session.get('guide')).guide?.id===guide.id)await chrome.storage.session.remove('guide')
   window.close()
 }
}
if(offline){
 guide=JSON.parse(document.getElementById('offline-guide').textContent)
 sampleGuide=guide
 if(chinese())localizeSample(guide)
 const chosen=new URLSearchParams(location.search).get('style')
 if(new URLSearchParams(location.search).has('blank'))guide={title:tr('Untitled guide'),steps:[],style:'iris'}
 if(typeof chosen==='string'&&(isColor(chosen)||Object.hasOwn(mats,chosen)))guide.style=chosen
 draw(false)
}else if(location.origin==='https://studio.invalid' && window.draft){guide=window.draft;draw(false);document.getElementById('check').parentNode.lastChild.textContent=' Generate local drafts for later review.'}
else chrome.storage.session.get(['guide','active']).then(data=>{
 if(data.active){$('tip').textContent=tr('Recording. Click the extension again to finish.');return}
 guide=data.guide||{title:'ShowMe',steps:[]};draw(false)
})








bindLanguage(()=>{
 theme(document.body.classList.contains('dark'))
 if(guide){$('status').textContent='';draw(false)}
})
