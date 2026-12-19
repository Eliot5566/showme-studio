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
 const zh=chinese(),empty=!guide.steps.length
 $('exportHelp').textContent=empty?(zh?'先加入圖片或文字。':'Add an image or text first.'):$('check').checked?(zh?'只要 GIF？按「動畫工作室」，再按 GIF。':'For a GIF only, open Motion studio and choose GIF.'):(zh?'請先逐步檢查，再勾選上方方框來啟用下載。':'Review each step, then tick the checkbox above to unlock downloads.')
 const risks=[guide.title,...guide.steps.map(s=>s.text+' '+(s.script||''))].map((s,i)=>/[\w.+-]+@[\w.-]+\.[a-z]{2,}|09\d{2}[- ]?\d{3}[- ]?\d{3}|(?:password|密碼|token)\s*[:=：]\s*\S/i.test(s)?(i|| (zh?'標題':'title')):null).filter(Boolean)
 $('risk').textContent=risks.length?(zh?'文字可能含個資或密碼，請檢查標題或步驟 ':'Possible private text. Check title or step ')+risks.join(', ')+(zh?'。此檢查不包含圖片。':' (images not scanned).'):''
 const flagged=guide.steps.flatMap((step,i)=>step.src&&scanFlags.has(step)?[i+1]:[])
 if(flagged.length)$('risk').textContent+=(zh?' 請複查截圖步驟 '+flagged.join('、')+'。橘框不會出現在匯出檔。':' Review image steps '+flagged.join(', ')+'. Outlines do not hide data in exports.')
 $('risk').hidden=!risks.length&&!flagged.length
 draftButtons()
 $('pack').disabled=$('movie').disabled=$('zip').disabled=$('print').disabled=!$('check').checked||!guide.steps.length
}
function change(persist=true){
 if(persist){dirty=true;if(sampleGuide){sampleGuide=null;setupStart()}saveDraft()}
 updateSummary()
 $('check').checked=false;gate()
}
function setupStart(){
 const t=(en,zh)=>chinese()?zh:en
 const demo=guide===sampleGuide,empty=!guide.steps.length
 $('startHere').hidden=!offline
 $('startTag').textContent=t('01   IMAGES     /     02   CAPTIONS     /     03   EXPORT','01　選圖片　 /　 02　寫說明　 /　 03　匯出')
 $('startTitle').textContent=demo?t('Make your first guide','第一次用？先做一份圖解教學'):empty?t('Choose your screenshots','先選幾張操作截圖'):t('Edit your steps','編輯你的教學')
 $('startHint').textContent=demo?t('The three steps below are examples. Choose your own screenshots to replace them, or try editing the first caption.','下方三張圖是範例。選自己的截圖就會換掉範例，或先試著修改第一步。'):empty?t('Select PNG, JPEG or WebP files in order.','依序選取 PNG、JPEG 或 WebP 圖片。'):t('Edit the text above each image. Review all steps before exporting.','點圖片上方的文字就能修改。檢查完每一步，再按右上方匯出。')
 $('myPictures').textContent=demo||empty?t('Use my screenshots','用自己的截圖'):t('Add images','再加入圖片')
 $('trySteps').textContent=demo?t('Try the example','跟著範例試做'):t('Edit step 1','修改第一步')
 $('trySteps').hidden=empty
 $('resumeDraft').textContent=t('Open draft','開啟草稿')
 $('resumeDraft').onclick=()=>$('picker').click()
 $('trySteps').onclick=()=>focusStep(0)
 if(offline&&location.hostname==='eliot5566.github.io'){
   const invoice=$('invoice')
   invoice.hidden=(!demo&&!empty)||new URLSearchParams(location.search).get('example')==='invoice'
   invoice.textContent=t('Try a billing tutorial with narration','試做發票教學與旁白')
   invoice.href=chinese()?'?example=invoice&lang=zh-TW&narrate=zh':'?example=invoice&lang=en&narrate=en'
   $('flowScan').hidden=!guide.steps.some(s=>s.src)
   $('flowScan').textContent=t('Analyze all steps','分析全部步驟')
   $('flowScan').onclick=async()=>{
     if(!window.showMeScanConsent&&!confirm(t('Download about 9 MB of OCR tools from jsDelivr? Images stay on this device. Check results before applying.','從 jsDelivr 下載約 9 MB 辨識工具？圖片留在本機，套用前可逐步檢查。')))return
     window.showMeScanConsent=true
     $('flowScan').disabled=true
     const original=guide
     const inputs=guide.steps.map((s,i)=>({step:s,src:s.src,img:$('list').children[i].querySelector('img')}))
     const valid=()=>original===guide&&inputs.length===guide.steps.length&&inputs.every(({step,src},i)=>step===guide.steps[i]&&src===step.src)
     try{
       const {flow}=await import('./scan.js')
       if(valid())await flow(inputs,chinese(),valid,(items,apply,title)=>{
         if(!valid())return
         if(apply&&title)guide.title=title
         for(const r of items){
           if(r.hits.length&&!r.masked)scanFlags.set(r.step,true)
           if(!apply)continue
           if(r.masked){r.step.src=r.masked;scanFlags.delete(r.step)}
           if(r.caption)r.step.text=r.caption
         }
         $('check').checked=false
         if(apply)draw()
         else gate()
       })
     }catch{say(t('Analysis unavailable. Try Scan image.','分析失敗，請改用單張掃描。'))}
     finally{$('flowScan').disabled=false}
   }
   $('watch').hidden=false
   $('watchLabel').textContent=t('Watch the walkthrough · Mandarin','▶ 看操作示範（中文旁白）')
   $('watch').ontoggle=()=>{
     if(!$('watch').open)$('lesson').pause()
     else if(!$('lesson').src){
       const track=document.createElement('track')
       Object.assign(track,{kind:'captions',srclang:'zh-TW',label:'繁體中文',src:'quickstart.vtt'})
       $('lesson').append(track)
       $('lesson').src='quickstart.mp4'
     }
   }
 }
 $('recordHint').textContent=t('Want to record clicks? Use the Chrome extension. This editor starts with screenshots.','想自動記錄滑鼠操作？請先安裝 Chrome 擴充功能。這裡可直接用截圖製作。')
 if(offline&&location.hostname==='eliot5566.github.io')$('recordHint').textContent+=t(' Use Scan image under a screenshot for caption suggestions and privacy checks.',' 圖片下方的「掃描截圖」可建議說明、標出疑似個資。')
 $('pack').textContent=t('Download guide + GIF + video','一次下載教學、GIF 和影片')
 $('trial').hidden=!(offline&&location.hostname==='eliot5566.github.io')
 $('trial').textContent=t('Did the export work? Share feedback on GitHub (public, no screenshots needed).','匯出順利嗎？到 GitHub 公開回饋，無需提供截圖。')
 $('lookTitle').textContent=t('Video and GIF style','影片與 GIF 模板')
 ;[t('Classic','經典漸層'),t('Midnight demo','深色產品展示'),t('Paper tutorial','白底教學')].forEach((name,i)=>$('look').options[i].textContent=name)
 const reader=$('reader')
 $('speechOptions').hidden=!(offline&&location.hostname==='eliot5566.github.io'&&window.Worker&&window.AudioContext)
 $('readerTitle').textContent=t('Video narration','影片旁白')
 if(!reader.dataset.initialized){
   const preset=new URLSearchParams(location.search).get('narrate')
   if(!$('speechOptions').hidden&&['zh','en'].includes(preset))reader.value=preset
   reader.dataset.initialized='1'
 }
 const choices=[t('Silent or use my audio','無聲或使用自己的音檔'),t('Read captions · Mandarin','自動朗讀步驟 · 中文'),t('Read captions · English','自動朗讀步驟 · 英文')]
 choices.forEach((label,i)=>reader.options[i].textContent=label)
 $('modelNote').textContent=t('Automatic narration runs here. First use downloads about 93 MB from jsDelivr and Hugging Face. Captions and images stay on this device.','自動旁白在此瀏覽器合成。首次使用從 jsDelivr 和 Hugging Face 下載約 93 MB，文字與圖片留在本機。')
 const format=$('packFormat')
 $('formatLabel').textContent=t('Video format','影片格式')
 const supported=globalThis.MediaRecorder?.isTypeSupported('video/mp4;codecs=avc1.42001f,mp4a.40.2')
 format.options[1].disabled=!supported
 if(!format.dataset.initialized){
   if(supported&&offline&&location.hostname==='eliot5566.github.io')format.value='mp4'
   format.dataset.initialized='1'
 }
 format.onchange=()=>reader.onchange()
 reader.onchange=()=>{
   $('pack').textContent=reader.value==='off'?t('Download guide + GIF + video','一次下載教學、GIF 和影片'):t('Generate guide + GIF + narrated video','生成教學、GIF 和旁白影片')
   const auto=reader.value!=='off'
   $('paceLabel').textContent=t('Speaking speed','旁白語速')
   $('paceLabel').hidden=$('pace').hidden=!auto
   $('voice').disabled=auto
   $('voice').hidden=auto
   $('audioTitle').hidden=auto
   $('packHint').textContent=auto?t('One ZIP with HTML, Markdown, GIF, subtitles and narrated WebM. Stay on this tab.','整包包含圖文教學、GIF、字幕與旁白 WebM。請留在此分頁，語音較長的步驟會自動延長。'):t('One ZIP with HTML, Markdown, GIF, subtitles and WebM. Stay on this tab. Without an audio file the video is silent.','一個 ZIP 包含 HTML、Markdown、GIF、字幕與 WebM。請留在此分頁。未選音檔時，影片沒有聲音。')
   if(format.value==='mp4')$('packHint').textContent=$('packHint').textContent.replace('WebM','MP4')
   if(!supported)$('packHint').textContent+=t(' This browser lacks H.264 + AAC recording.',' 此瀏覽器不支援 H.264 加 AAC 錄製。')
 }
 reader.onchange()
 $('audioTitle').textContent=t('Optional narration file','選用旁白音檔')
}
function focusStep(i){
 const step=$('list').children[i]
 if(!step)return
 step.scrollIntoView({block:'center'})
 const field=step.querySelector('input')
 field.focus({preventScroll:true});field.select()
}
let lastGuide
function draw(persist=true){
 if(guide!==lastGuide){$("voice").value="";lastGuide=guide}
 const a=guide.steps
 setupStart()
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
   if(offline){
     const next=document.createElement('button')
     next.className='nextStep'
     next.textContent=i+1<a.length?(chinese()?'下一步 →':'Next step →'):(chinese()?'檢查並匯出 →':'Review & export →')
     next.onclick=()=>i+1<a.length?focusStep(i+1):$('export').click()
     el.append(next)
   }
   if(!$('speechOptions').hidden||s.script){
     const details=document.createElement('details')
     details.style.cssText='grid-column:1/-1;flex-basis:100%;min-width:0'
     const summary=document.createElement('summary')
     const script=document.createElement('textarea')
     script.rows=2;script.maxLength=110;script.style.cssText='width:100%;box-sizing:border-box;font:inherit'
     script.value=s.script||''
     script.setAttribute('aria-label',(chinese()?'旁白稿 ':'Voiceover ')+(i+1))
     const refresh=()=>{
       summary.textContent=(chinese()?'旁白稿與字幕':'Voiceover and subtitles')+(s.script?' · '+s.script.length+'/110':chinese()?' · 沿用步驟說明':' · Same as caption')
       script.placeholder=s.text
     }
     refresh()
     input.addEventListener('input',refresh)
     script.oninput=()=>{
       if(script.value.trim())s.script=script.value
       else delete s.script
       refresh();change()
     }
     details.append(summary,document.createTextNode(chinese()?'自動旁白與 SRT 使用這段文字。留空沿用步驟說明。草稿會保留旁白稿。':'Used for automatic narration and SRT. Leave blank to read the caption. Drafts retain this text.'),script)
     el.append(details)
   }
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
function handbook(){
 const zh=chinese()
 const title=esc(guide.title)
 const index=guide.steps.map((step,i)=>`<li><a href="#step-${i+1}">${esc(step.text)}</a></li>`).join('')
 const steps=guide.steps.map((step,i)=>`<section id="step-${i+1}">
 <small>${String(i+1).padStart(2,'0')} / ${guide.steps.length}</small><h2>${esc(step.text)}</h2>
 ${step.src?'<img loading="lazy" src="images/step-'+(i+1)+'.jpg" alt="'+(zh?'步驟':'Step ')+(i+1)+'">':''}
 <a href="#contents">${zh?'回到目錄':'Back to contents'} ↑</a></section>`).join('')
 return `<!doctype html><html lang="${zh?'zh-Hant':'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${title}</title><style>
 *{box-sizing:border-box}body{margin:0;background:#f5f6fa;color:#18223c;font:17px/1.6 system-ui;overflow-wrap:anywhere}
 main{margin:auto;max-width:960px;padding:4vw}header{padding:34px;background:#1e2444;color:#fff;border-radius:18px}h1,h2{line-height:1.3;margin:.5em 0}
 nav,section{background:white;padding:clamp(18px,4vw,40px);margin-top:22px;border:1px solid #e0e4ed;border-radius:16px}
 small{color:#5441b4;letter-spacing:2px;font-weight:700}header small{color:#a8f6dc}
 a{color:#48379e;text-underline-offset:4px}li{padding:.3em}img{display:block;max-width:100%;margin:20px auto;border:1px solid #dde0ed;border-radius:8px}
 @media print{body{background:white}main,section,header{padding:0;color:black;background:white;border:0}section{break-before:page}section a{display:none}img{max-height:75vh}a{color:inherit}}
 </style><main><header><small>SHOWME · ${guide.steps.length} ${zh?'步':'STEPS'}</small><h1>${title}</h1></header>
 <nav id="contents"><h2>${zh?'操作目錄':'Contents'}</h2><ol>${index}</ol></nav>${steps}</main></html>`
}

function guideFiles(){
 const md=s=>esc(s.replace(/\s+/g,' ')).replace(/([\\`*_{}\[\]()#+.!|~-])/g,'\\$1')
 let readme='# '+md(guide.title)+'\n'
 const files={'guide.html':fflate.strToU8(slides()),'handbook.html':fflate.strToU8(handbook())}
 guide.steps.forEach((s,i)=>{
   readme+='\n## '+(i+1)+'. '+md(s.text)+'\n'
   if(!s.src)return
   const path='images/step-'+(i+1)+'.jpg'
   files[path]=Uint8Array.from(atob(s.src.split(',')[1]),c=>c.charCodeAt(0))
   readme+='\n![Step '+(i+1)+']('+path+')\n'
 })
 files['README.md']=fflate.strToU8(readme)
 return files
}
$('zip').onclick=()=>{
 const files=guideFiles()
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
 const invoice=location.hostname==='eliot5566.github.io'&&new URLSearchParams(location.search).get('example')==='invoice'&&!new URLSearchParams(location.search).has('blank')
 if(invoice)guide={title:tr('Untitled guide'),steps:[],style:'iris'}
 draw(false)
 if(invoice){
   const initial=guide
   $('status').textContent=chinese()?'正在載入發票範例…':'Loading invoice example…'
   fetch('sample/Invoice.json').then(r=>r.blob()).then(async file=>{
     const next=await readDraft(file)
     if(guide!==initial||dirty||guide.steps.length)return
     if(chinese()){
       next.title='下載十一月的發票'
       next.steps.forEach((s,i)=>s.text=['先打開帳單頁面。','找到十一月的發票，點選右側的 PDF。','確認右下角顯示下載完成。'][i])
     }
     else next.steps[2].text='Check for the download confirmation in the lower right.'
     Object.assign(next.steps[0],{x:.11,y:.52})
     Object.assign(next.steps[1],{x:.935,y:.44})
     Object.assign(next.steps[2],{x:.79,y:.87,effect:'zoom'})
     guide=sampleGuide=next
     draw(false)
     $('status').textContent=chinese()?'修改第一步，逐張檢查，再到匯出區勾選確認並生成旁白影片。':'Edit step one, review each image, then confirm under Export and generate the narrated video.'
   }).catch(()=>{if(guide===initial)say(chinese()?'無法載入範例，請重新整理。':'Reload to retry the example.')})
 }
}else if(location.origin==='https://studio.invalid' && window.draft){guide=window.draft;draw(false);document.getElementById('check').parentNode.lastChild.textContent=' Generate local drafts for later review.'}
else chrome.storage.session.get(['guide','active']).then(data=>{
 if(data.active){$('tip').textContent=tr('Recording. Click the extension again to finish.');return}
 guide=data.guide||{title:'ShowMe',steps:[]};draw(false)
})








bindLanguage(()=>{
 theme(document.body.classList.contains('dark'))
 if(guide){$('status').textContent='';draw(false)}
})
