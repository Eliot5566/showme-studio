const paths=[
 'tesseract.js@6.0.1/dist/tesseract.min.js',
 'tesseract.js@6.0.1/dist/worker.min.js',
 'tesseract.js-core@6.0.0/tesseract-core-simd-lstm.wasm.js',
 '@tesseract.js-data/eng@1.0.0/4.0.0_best_int/eng.traineddata.gz',
 '@tesseract.js-data/chi_tra@1.0.0/4.0.0_best_int/chi_tra.traineddata.gz'
]
const checks=["10fff78484067759c43028a02a72d76d0b90eb17302bb23b58a9ec5410bc928b","38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842","9d7c43fb206dc9f48475228b46bf35f888fa9e6259da2e67d5a75c77049f2dc7","45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91","11fe2610dab05d8a880d02f193ce70203f4c4bbe061b987d5529a2c038a22743"]
async function load(path,i){
 const url='https://cdn.jsdelivr.net/npm/'+path
 const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'force-cache',signal:AbortSignal.timeout(60000)})
 if(!res.ok)throw Error('HTTP '+res.status)
 const bytes=await res.arrayBuffer()
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
 if(hash!==checks[i])throw Error('Integrity check failed')
 return new Uint8Array(bytes)
}
const url=data=>URL.createObjectURL(new Blob([data],{type:'text/javascript'}))
export async function engine(){
 const [main,worker,core,en,zh]=await Promise.all(paths.map(load))
 const urls=[main,worker,core,en,zh].map(url)
 const localWorker=url("const read=fetch.bind(self);self.fetch=(p,o)=>read(String(p).endsWith('/eng.traineddata.gz')?"+JSON.stringify(urls[3])+":String(p).endsWith('/chi_tra.traineddata.gz')?"+JSON.stringify(urls[4])+":p,o);importScripts("+JSON.stringify(urls[1])+")")
 urls.push(localWorker)
 try{
   if(!window.Tesseract)await new Promise((resolve,reject)=>{
     const s=document.createElement('script')
     s.onload=resolve;s.onerror=reject;s.src=urls[0];document.head.append(s)
   })
   const w=await window.Tesseract.createWorker('eng+chi_tra',1,{
     workerPath:localWorker,langPath:location.origin+'/ocr',workerBlobURL:false,corePath:urls[2]+'#core.js',cacheMethod:'none'
   })
   await w.setParameters({tessedit_pageseg_mode:'11'})
   return w
 }finally{urls.forEach(u=>URL.revokeObjectURL(u))}
}
export async function lines(w,img){
 await img.decode()
 const r=await w.recognize(img,{}, {blocks:true,text:true})
 return (r.data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines)).map(l=>({box:l.bbox,text:l.text.trim(),confidence:l.confidence}))
}

function analyze(lines,step,img){
 const hits=[],labels=[]
 for(const {box,text,confidence} of lines){
   const label=text.replace(/(?<=[\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g,'')
   const compact=label.normalize('NFKC').replace(/\s/g,'')
   if(/@|(?:\+?886[-.]?9|09)\d{2}[-.]?\d{3}[-.]?\d{3}|(?:password|密碼|token|api[_-]?key|身分證|身份證)|[A-Z][12]\d{8}|(?:\d[-.]?){13,19}/i.test(compact)){
     hits.push(box)
     continue
   }
   if(confidence<58||label.length<2||label.length>40||/https?:|\d{5}/i.test(compact))continue
   const x=step.x*img.naturalWidth,y=step.y*img.naturalHeight
   const close=x>=box.x0-16&&x<=box.x1+16&&y>=box.y0-12&&y<=box.y1+12
   const action=/download|save|export|submit|confirm|settings|next|login|sign in|create|continue|下載|儲存|確認|登入|新增|匯出|設定|下一步/i.test(label)
   labels.push({label,close,score:(close?1000:0)+(action?100:0)+confidence-box.y0/img.naturalHeight*15})
 }
 return {hits,labels:labels.sort((a,b)=>b.score-a.score).slice(0,5)}
}

export async function review({step,img,frame,el,valid,commit,zh,report,dismiss}){
 const t=(en,tw)=>zh?tw:en
 let timeout,expired=false
 const init=engine().then(w=>{if(expired)w.terminate();return w})
 const w=await Promise.race([init,new Promise((_,reject)=>{
   timeout=setTimeout(()=>{expired=true;reject(Error('Timeout'))},90000)
 })]).finally(()=>clearTimeout(timeout))
 try{
   if(!valid())return
   const {hits,labels}=analyze(await lines(w,img),step,img)
   if(!valid())return
   const panel=document.createElement('section')
   panel.className='scanResults'
   const add=(tag,text)=>{
     const node=document.createElement(tag)
     node.textContent=text;panel.append(node)
     return node
   }
   const marks=[]
   const clear=()=>{panel.remove();marks.forEach(m=>m.remove());dismiss();report('')}
   if(labels.length){
     const options=add('select','')
     options.setAttribute('aria-label',t('Suggested caption','建議說明'))
     for(const {label,close} of labels){
       const caption=zh?(close?'點選':'查看')+'「'+label+'」':(close?'Click “':'Review “')+label+'”'
       options.add(new Option(caption,caption))
     }
     add('button',t('Use caption','套用說明')).onclick=()=>{
       if(!valid())return
       const input=el.querySelector('input')
       if(input.value&&input.value!==options.value&&!confirm(t('Replace this caption?','要取代這一步原本的說明嗎？')))return
       input.value=options.value
       input.dispatchEvent(new Event('input',{bubbles:true}))
       input.focus()
     }
   }
   for(const {x0,y0,x1,y1} of hits){
     const mark=document.createElement('div')
     mark.className='scanMark'
     const pct=(n,dim)=>100*n/dim+'%'
     Object.assign(mark.style,{left:pct(x0,img.naturalWidth),top:pct(y0,img.naturalHeight),width:pct(x1-x0,img.naturalWidth),height:pct(y1-y0,img.naturalHeight)})
     frame.append(mark);marks.push(mark)
   }
   add('p',hits.length?t(hits.length+' possible private lines. Outlines are not masks.','發現 '+hits.length+' 行可能含私人資料。橘框只是提醒，尚未遮蔽。'):t('No matching lines detected. Check the image yourself.','未找到符合規則的文字。辨識可能遺漏，請自行檢查。'))
   if(hits.length)add('button',t('Mask outlined lines','遮蔽標示的整行')).onclick=()=>{
     if(!valid()||!confirm(t('Permanently cover the outlined lines in this step? Earlier files will not change.','永久遮蔽這一步標示的整行？此操作無法復原，已下載的檔案不會改變。')))return
     const canvas=document.createElement('canvas')
     canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
     const c=canvas.getContext('2d')
     c.drawImage(img,0,0)
     c.fillStyle='#000'
     for(const b of hits)c.fillRect(b.x0-7,b.y0-5,b.x1-b.x0+14,b.y1-b.y0+10)
     commit(canvas.toDataURL('image/jpeg',.93))
   }
   add('button',t('Dismiss','關閉建議')).onclick=clear
   frame.after(panel)
   report('')
 }finally{await w.terminate()}
}
