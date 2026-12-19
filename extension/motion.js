import {GIFEncoder,quantize,applyPalette} from './gifenc.mjs'
const film=$('film'), modal=$('motion'), info=$('progress')
const ctx=film.getContext('2d',{willReadFrequently:true})
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
let token=0,shots=[],rec
const sizes={wide:[1280,720],square:[960,960],tall:[720,1280]}
const mp4Type='video/mp4;codecs=avc1.42001f'
const canMP4=globalThis.MediaRecorder?.isTypeSupported(mp4Type)
if(!canMP4)$('mp4').title=tr('MP4 unavailable in this browser')
function schedule(){
 let length=0
 $('segments').replaceChildren()
 for(const [i,shot] of shots.entries()){
   shot.start=length
   shot.span=shot.duration||Number($('speed').value)
   length+=shot.span
   const btn=document.createElement('button')
   btn.style.flex=shot.span+' 1 0'
   btn.textContent=String(i+1)
   btn.title=(i+1)+' · '+shot.span+'s'
   btn.disabled=$('seek').disabled
   btn.onclick=()=>scrub(shot.start)
   $('segments').append(btn)
 }
 $('seek').max=length
 return length
}
function at(second){
 const length=Number($('seek').max)
 const i=Math.max(0,shots.findLastIndex(shot=>shot.start<=second))
 const shot=shots[i]
 const phase=Math.min(1,(second-shot.start)/shot.span)
 $('seek').value=second
 $('clock').textContent=(i+1)+' / '+shots.length+'   ·   '+second.toFixed(1)+'s / '+length+'s'
 for(const [n,b] of Array.from($('segments').children).entries())b.classList.toggle('current',n===i)
 paint(i+phase,second/length)
 return i
}
function scrub(second){
 if(!shots.length||$('seek').disabled)return
 token++
 at(second)
 info.textContent=''
}
$('seek').oninput=()=>scrub(Number($('seek').value))
function paint(time,progress){
 const i=Math.min(shots.length-1,Math.floor(time)), t=time-i
 const {img,x,y,text,effect}=shots[i],c=ctx
 const [W,H]=sizes[$('ratio').value], tall=W<H,wide=W>H
 const bar=$('frame').value==='browser'?36:0
 const factor=film.width/W
 c.setTransform(factor,0,0,factor,0,0)
 const look=$('look').value,night=look==='night',custom=look!=='classic'
 const accent=night?'#57e1c4':'#2656ce'
 const grad=c.createLinearGradient(0,0,W,H)
 palette(guide.style).background.match(/#[a-f0-9]{6}/gi).forEach((v,j)=>grad.addColorStop(j,v))
 c.fillStyle=custom?(night?'#101827':'#f4f6fa'):grad;c.fillRect(0,0,W,H)
 const ink=custom?(night?'#f5f8ff':'#172235'):palette(guide.style).ink
 function label(value,size,cx,cy,width,align='center',rows=1){
   c.fillStyle=ink;c.font='bold '+size+'px system-ui';c.textAlign=align
   const chars=Array.from(value.slice(0,512))
   for(let line=0;line<rows&&chars.length;line++){
     let part=''
     while(chars.length&&c.measureText(part+chars[0]).width<width)part+=chars.shift()
     if(chars.length&&line===rows-1)part=Array.from(part).slice(0,-2).join('')+'…'
     c.fillText(part.trim(),cx,cy+line*size*1.24)
   }
 }
 const pad=wide?52:36
 if(custom){
   c.fillStyle=accent
   c.fillRect(pad,wide?21:42,6,30)
   c.fillStyle=night?'#20364a':'#dce7ff'
   c.beginPath();c.roundRect(W-pad-118,wide?16:37,118,40,night?20:6);c.fill()
 }
 label(guide.title,tall?28:24,pad+(custom?20:0),wide?44:66,W-pad*2-155,'left')
 label((i+1)+' / '+shots.length,23,W-pad-(custom?59:0),wide?44:66,custom?102:120,custom?'center':'right')
 const intro=effect==="still"||i===0?1:ease(t/.12)
 c.save()
 c.globalAlpha=.78+.22*intro
 c.translate(0,16*(1-intro))
 const focus=Number.isFinite(x)&&Number.isFinite(y)
 const fx=focus?x:.5,fy=focus?y:.5
 // Keep the focus steady after the click, including during long sentences.
 const elapsed=t*shots[i].span
 const settle=Math.min(1.1,shots[i].span*.4)
 const amount=effect==="still"?0:focus?ease(elapsed/settle):ease(t)*.45
 function panel(left,top,w,h,header,zoom,detail){
   c.save();c.translate(left,top)
   c.beginPath();c.roundRect(0,-header,w,h+header,17)
   c.shadowColor='#12103344';c.shadowBlur=24*factor;c.shadowOffsetY=10*factor
   c.fillStyle='#fbfafc';c.fill();c.shadowColor='transparent';c.clip()
   if(header){
     for(const [j,color] of ['#fa736b','#f4ba4f','#58c38a'].entries()){
       c.fillStyle=color;c.beginPath();c.arc(21+j*18,-18,5,0,7);c.fill()
     }
     c.fillStyle='#eae9f0';c.beginPath();c.roundRect(w*.26,-25,w*.48,14,7);c.fill()
   }
   c.beginPath();c.rect(0,0,w,h);c.clip()
   const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom
   const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale
   const dx=Math.min(0,Math.max(w-iw,w/2-fx*iw))
   const dy=Math.min(0,Math.max(h-ih,h/2-fy*ih))
   c.drawImage(img,dx,dy,iw,ih)
   if(focus&&!effect){
     const a=dx+fx*iw,b=dy+fy*ih
     const prev=shots[i-1],move=1-ease(elapsed/settle),pulse=Math.max(0,(elapsed-settle)/Math.min(.52,shots[i].span*.4))
     if(pulse>0&&pulse<1){
       c.strokeStyle='rgba(98,55,230,'+(1-pulse)+')';c.lineWidth=5
       c.beginPath();c.arc(a,b,12+36*pulse,0,Math.PI*2);c.stroke()
     }
     if(!tall||detail){
       c.translate(a+((prev?.x??.75)*w-a)*move,b+((prev?.y??.75)*h-b)*move)
       if(a>w-35)c.scale(-1,1)
       if(b>h-40)c.scale(1,-1)
       c.fillStyle='#231745';c.strokeStyle='white';c.lineWidth=3
       const cursor=new Path2D('M0 0L10 36L16 24L26 39L33 34L22 20L36 18Z')
       c.fill(cursor);c.stroke(cursor)
     }else{
       c.strokeStyle='#6345ed';c.lineWidth=4;c.beginPath();c.arc(a,b,14,0,7);c.stroke()
     }
   }
   c.restore()
 }
 if(img){
   const maxHeight=tall&&focus?386:wide?534:615
   const scale=Math.min((W-2*pad)/img.naturalWidth,(maxHeight-bar)/img.naturalHeight)
   const w=img.naturalWidth*scale,h=img.naturalHeight*scale
   const middle=tall?(focus?334:505):wide?334:421
   panel((W-w)/2,middle+(bar-h)/2,w,h,bar,tall&&focus?1:1+(focus ? .32 : .07)*amount,false)
   if(tall&&focus)panel(pad,550,W-pad*2,389,0,1.85+.47*amount,true)
 }
 if(custom&&img){
   const top=tall?963:wide?610:743
   c.fillStyle=night?'#1b2b40':'#ffffff'
   c.beginPath();c.roundRect(pad-12,top,W-2*pad+24,H-top-18,night?18:6);c.fill()
   c.fillStyle=accent;c.fillRect(pad-4,top+14,5,H-top-46)
 }
 label(text,tall?44:wide?32:40,W/2,!img?H*.44:tall?1030:wide?648:795,W-2*pad-(custom?28:0),'center',tall?4:wide?2:3)
 c.restore()
 c.fillStyle=custom?accent:ink;c.fillRect(0,H-8,W*progress,8)
 if(custom){
   c.fillStyle=night?'#101827':'#f4f6fa'
   for(const s of shots.slice(1))c.fillRect(W*s.start/Number($('seek').max)-2,H-8,4,8)
 }
}

function save(blob,ext){
 const a=document.createElement('a')
 a.download='showme.'+ext;a.href=URL.createObjectURL(blob);a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function busy(on){
 $('seek').disabled=on
 for(const btn of $('segments').children)btn.disabled=on
 for(const id of ['gif','webm','mp4','play','speed','ratio','frame'])$(id).disabled=on||(id==='mp4'&&!canMP4)
}
// Inspect MediaRecorder's fragmented MP4 output. Unknown layouts are left alone.
function delayedVideo(buffer){
 const data=new DataView(buffer)
 const u=i=>data.getUint32(i)
 function* boxes(from,to,type){
   for(let p=from;p+8<=to;){
     const size=u(p)
     if(size<8||p+size>to)return
     if(u(p+4)===type)yield [p+8,p+size]
     p+=size
   }
 }
 const root=[0,buffer.byteLength],tracks=new Map()
 for(const movie of boxes(...root,0x6d6f6f76)){ // moov
   for(const track of boxes(...movie,0x7472616b)){ // trak
     const [header]=boxes(...track,0x746b6864) // tkhd
     if(!header||header[1]-header[0]<24)continue
     const id=u(header[0]+(data.getUint8(header[0])===1?20:12))
     for(const media of boxes(...track,0x6d646961)){ // mdia
       const [handler]=boxes(...media,0x68646c72),[clock]=boxes(...media,0x6d646864)
       if(!handler||handler[1]-handler[0]<12||u(handler[0]+8)!==0x76696465)continue
       if(clock&&clock[1]-clock[0]>=24)tracks.set(id,u(clock[0]+(data.getUint8(clock[0])===1?20:12)))
     }
   }
 }
 for(const fragment of boxes(...root,0x6d6f6f66)){ // moof
   for(const track of boxes(...fragment,0x74726166)){ // traf
     const [header]=boxes(...track,0x74666864)
     if(!header||header[1]-header[0]<8)continue
     const scale=tracks.get(u(header[0]+4))
     if(!scale)continue
     for(const [start,end] of boxes(...track,0x7472756e)){ // trun
       if(end-start<8)continue
       const flags=u(start)
       if(!(flags&256))continue
       const stride=4+4*[512,1024,2048].filter(bit=>flags&bit).length
       let pos=start+8+(flags&1?4:0)+(flags&4?4:0)
       for(let n=u(start+4);n&&pos+stride<=end;n--,pos+=stride){
         if(u(pos)>scale*.5)return true
       }
     }
   }
 }
 return false
}
async function run(mode,pack){
 const id=++token, gif=mode==='gif',video=mode==='webm'||mode==='mp4'
 busy(gif||video||!!pack)
 const [w,h]=sizes[$('ratio').value]
 film.width=gif?w/2:w;film.height=gif?h/2:h
 $('resolution').textContent=w+' × '+h+'  /  GIF '+(w/2)+' × '+(h/2)
 const length=schedule()
 let stream,recorder
 try{
   if(gif){
     const encoder=GIFEncoder()
     // Copy completed frames into immutable chunks without resetting GIF header state.
     const parts=[]
     function flush(){
       parts.push(new Blob([encoder.bytesView()]))
       encoder.stream.reset()
     }
     let palette,previous=-1
     for(let n=0;n<length*10;n++){
       if(token!==id)return
       const index=at(n/10)
       const pixels=ctx.getImageData(0,0,film.width,film.height).data
       if(previous!==index){palette=quantize(pixels,256);previous=index}
       encoder.writeFrame(applyPalette(pixels,palette),film.width,film.height,{palette,delay:100})
       info.textContent=tr('Encoding GIF · ')+Math.ceil((n+1)*10/length)+'%'
       if(encoder.bytesView().byteLength>=262144)flush()
       if(n%3===0)await delay(1)
     }
     encoder.finish();flush()
     const gifBlob=new Blob(parts,{type:'image/gif'})
     if(pack)return gifBlob
     save(gifBlob,'gif')
   }else{
     // A long main-thread stall can skip the very action being taught.
     for(let attempt=0;attempt<2;attempt++){
       let done,encoded=0,previousTime=0,stalled=false
       at(0)
       if(video){
         stream=film.captureStream(mode==='webm'?0:30)
         if(pack?.sound){
           const dest=pack.audio.createMediaStreamDestination()
           const source=pack.audio.createBufferSource()
           source.buffer=pack.sound;source.connect(dest)
           stream.addTrack(dest.stream.getAudioTracks()[0])
           pack.source=source
         }
         recorder=rec=new MediaRecorder(stream,{mimeType:mode==='mp4'?(pack?.sound?mp4Type+',mp4a.40.2':mp4Type):(pack?.sound?'video/webm;codecs=vp8,opus':'video/webm;codecs=vp8'),videoBitsPerSecond:4500000})
         if(mode==='mp4'&&pack?.sound&&!attempt){
           // A cold AAC encoder can drop the first seconds of video. Prime it
           // with the opening frame and silence before playing the actual track.
           info.textContent=chinese()?'準備影音編碼器…':'Preparing audio and video…'
           const warm=new MediaRecorder(stream,{mimeType:mp4Type+',mp4a.40.2'})
           warm.start()
           for(let n=0;n<40&&id===token;n++){at(0);await delay(100)}
           if(warm.state!=='inactive')warm.stop()
           if(id!==token)return
         }
         const chunks=[]
         done=new Promise(resolve=>{recorder.onstop=()=>resolve(new Blob(chunks,{type:'video/'+mode}))})
         recorder.ondataavailable=e=>{chunks.push(e.data);encoded+=e.data.size}
         recorder.onerror=()=>{if(id===token){token++;busy(false);info.textContent=tr('Encoding failed. Try WebM or GIF.')}}
         if(mode==='webm')recorder.start(500)
         else recorder.start()
         pack?.source?.start()
       }
       const start=performance.now()
       while(id===token){
         const elapsed=(performance.now()-start)/1000
         if(video&&elapsed-previousTime>.6){stalled=true;break}
         previousTime=elapsed
         at(Math.min(elapsed,length));if(video)stream.getVideoTracks()[0].requestFrame?.()
         info.textContent=(video?tr('Recording · keep this tab visible · '):tr('Preview · '))+elapsed.toFixed(1)+' / '+length+'s'
         if(elapsed>=length)break
         await delay(32)
       }
       if(id!==token)return
       if(video){
         if(stalled){
           recorder.stop()
           pack?.source?.stop()
           stream.getTracks().forEach(track=>track.stop())
           await done
           if(id!==token)return
           if(attempt)throw Error(chinese()?'錄影中斷，請保持分頁在前景並重試。':'Recording stalled. Keep the tab visible and retry.')
           info.textContent=chinese()?'畫面停頓，正在重新錄製…':'Frame delay detected. Recording again…'
           continue
         }
         if(mode==='webm'){
           for(let i=0;i<40&&encoded<512&&id===token;i++){
             at(length);stream.getVideoTracks()[0].requestFrame?.();await delay(50)
           }
         }
         if(id!==token)return
         recorder.stop()
         const blob=await done
         if(id!==token)return
         if(blob.size<512)throw Error(tr('No video frames. Try GIF.'))
         if(mode==='mp4'&&pack?.sound){
           const bytes=await blob.arrayBuffer()
           if(id!==token)return
           if(delayedVideo(bytes)){
             if(attempt)throw Error(chinese()?'影片有明顯停頓，請關閉其他工作或改用 WebM。':'Video frames stalled. Close other tasks or choose WebM.')
             info.textContent=chinese()?'偵測到影片停頓，正在重錄…':'Frame gap detected. Recording again…'
             continue
           }
         }
         if(pack)return blob
         save(blob,mode)
       }
       break
     }
   }
   info.textContent=(mode==='preview'?tr('Preview complete'):tr('Download requested'))+' · '+length+'s'
 }catch(e){if(pack)throw e;info.textContent=e.message}
 finally{
   stream?.getTracks().forEach(t=>t.stop())
   if(!pack&&id===token)busy(false)
 }
}
$('movie').onclick=()=>prepare(false)
$('pack').onclick=()=>prepare(true)
let speechJob
function narrate(ready,lang,pack){
 const zh=chinese()
 const texts=ready.map(step=>(step.script||step.text).trim())
 const bad=texts.findIndex(s=>!s||s.length>110)
 if(bad>=0)throw Error(zh?'請將第 '+(bad+1)+' 步改為 1 至 110 字。':'Use 1–110 characters in step '+(bad+1))
 return new Promise((resolve,reject)=>{
   const worker=new Worker('voice-worker.js')
   const fail=zh?'語音載入失敗，可改用無聲或自己的音檔。':'Voice unavailable. Choose silent or your own audio.'
   const timer=setTimeout(()=>finish(Error(fail)),240000)
   function finish(err){
     clearTimeout(timer)
     worker.terminate()
     if(speechJob===cancel)speechJob=null
     if(err)reject(err)
     else resolve()
   }
   const cancel=()=>finish(Error('Cancelled'))
   speechJob=cancel
   worker.onerror=()=>finish(Error(fail))
   worker.onmessage=({data})=>{
     if(data.error)return finish(Error(fail+' '+data.error))
     if(data.loaded)info.textContent=(zh?'準備語音資源 ':'Loading voice ')+data.loaded+'/6'
     if(data.step)info.textContent=(zh?'合成旁白 ':'Narrating ')+data.step+'/'+texts.length
     if(!data.clips)return
     try{
       const rate=22050
       let total=0
       const offsets=data.clips.map((clip,i)=>{
         const item=ready[i],start=total
         item.duration=Math.max(item.duration||Number($('speed').value),Math.ceil(clip.length/rate+.45))
         total+=item.duration
         return start*rate+Math.round(.12*rate)
       })
       if(total>125)throw Error(zh?'旁白超過 125 秒，請縮短文字或分成兩份。':'Shorten the narration to 125 seconds.')
       pack.sound=pack.audio.createBuffer(1,total*rate,rate)
       data.clips.forEach((clip,i)=>pack.sound.copyToChannel(clip,0,offsets[i]))
       finish()
     }catch(e){finish(e)}
   }
   info.textContent=zh?'正在下載或讀取本機語音模型…':'Loading voice model…'
   worker.postMessage({texts,lang,pace:Number($('pace').value)})
 })
}
async function prepare(all){
 if(modal.open)return
 const pack=all?{}:null
 if(!$('check').checked||!guide.steps.length)return
 modal.showModal();busy(true);info.textContent=tr('Preparing…')
 const id=++token
 try{
   const auto=all&&!$('speechOptions').hidden&&$('reader').value!=='off'
   if(auto){
     pack.audio=new AudioContext()
     await pack.audio.resume()
   }else if(all&&$('voice').files.length){
     const file=$('voice').files[0]
     if(file.size>25000000)throw Error(chinese()?'旁白音檔上限 25 MB':'Audio limit: 25 MB')
     pack.audio=new AudioContext()
     await pack.audio.resume()
     pack.sound=await pack.audio.decodeAudioData(await file.arrayBuffer())
   }
   const ready=[]
   for(const {src,text,x,y,duration,effect,script} of guide.steps){
     if(token!==id)return
     let img
     if(src){
       img=$('list').children[ready.length].querySelector('img')
       if(!img||img.src!==src){img=new Image();img.src=src}
       await img.decode()
     }
     ready.push({img,text,x,y,duration,effect,script:auto?script:undefined})
   }
   if(token!==id)return
   if(auto)await narrate(ready,$('reader').value,pack)
   if(token!==id)return
   shots=ready
   if(!all)return run('preview')
   const length=schedule()
   if(pack.sound&&pack.sound.duration>length){
     throw Error(chinese()?'旁白超過影片長度，請增加各步秒數。':'Narration exceeds video length. Increase step durations.')
   }
   const files=guideFiles()
   const stamp=n=>new Date(n*1000).toISOString().slice(11,23).replace('.',',')
   files['captions.srt']=fflate.strToU8(shots.map((s,i)=>[i+1,stamp(s.start)+' --> '+stamp(s.start+s.span),(s.script||s.text).trim().replace(/\s+/g,' '),''].join('\n')).join('\n'))
   for(const mode of [$('packFormat').value,'gif']){
     const expected=token+1
     const blob=await run(mode,pack)
     if(!blob||token!==expected)return
     files['showme.'+mode]=new Uint8Array(await blob.arrayBuffer())
     if(token!==expected)return
     if(mode==='mp4'&&pack.sound){
       const bytes=files['showme.mp4']
       const has=tag=>bytes.some((v,i)=>v===tag.charCodeAt(0)&&bytes[i+1]===tag.charCodeAt(1)&&bytes[i+2]===tag.charCodeAt(2)&&bytes[i+3]===tag.charCodeAt(3))
       if(!has('mp4a')||!has('avc1'))throw Error(chinese()?'MP4 編碼不完整，請改選 WebM。':'Incomplete MP4. Try WebM.')
     }
   }
   save(new Blob([fflate.zipSync(files,{level:0})],{type:'application/zip'}),'zip')
   info.textContent=chinese()?'已要求下載 showme.zip，請確認下載完成。':'Check your downloads for showme.zip.'
   busy(false)
 }catch(e){if(modal.open){info.textContent=e.message;busy(!shots.length)}}
 finally{if(pack?.audio)await pack.audio.close()}
}
$('play').onclick=()=>run('preview')
$('speed').onchange=()=>run('preview')
for(const setting of ['ratio','frame'])$(setting).onchange=()=>run('preview')
for(const mode of ['gif','webm','mp4'])$(mode).onclick=()=>run(mode)
$('closeFilm').onclick=()=>modal.close()
modal.onclose=()=>{
 token++;speechJob?.();shots=[]
 if(rec?.state==='recording')rec.stop()
 film.width=1
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&rec?.state==='recording'){
   token++;rec.stop();busy(false);info.textContent=tr('Recording cancelled. Keep this tab visible.')
 }
})
