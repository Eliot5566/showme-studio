const cdn='https://cdn.jsdelivr.net/npm/'
const voiceBase='https://huggingface.co/diffusionstudio/piper-voices/resolve/main/'
const assets={
 ph:[cdn+'@mintplex-labs/piper-tts-web@1.0.5/dist/piper-o91UDS6e.js','b5ac96981729547606fd026b8e3829aad81e9e3c22308869d50473259c563283'],
 data:[cdn+'@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.data','29f1025eb23a5b5c192cd14a6efbce4509402ff265405072ee6f7d1a09b78f8c'],
 wasm:[cdn+'@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.wasm','b777cd107a91d2bcc6a1ea46f2c26a662a7407394fe84589198aeaa83dd7a9d6'],
 runtime:[cdn+'onnxruntime-web@1.18.0/dist/ort.wasm.min.js','90533a3fd7006df7f897c0d63c468996da5c8e430e39964d92ebe586c4996614'],
 simd:[cdn+'onnxruntime-web@1.18.0/dist/ort-wasm-simd.wasm','f533b5f21790563d7556c611c3835ac65848ee326da2689aac54ed7d9cc8c6a4'],
 zh:[voiceBase+'zh/zh_CN/huayan/medium/zh_CN-huayan-medium.onnx','9929917bf8cabb26fd528ea44d3a6699c11e87317a14765312420be230be0f3d'],
 en:['https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/ljspeech/medium/en_US-ljspeech-medium.onnx','6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22']
}
async function load(key){
 const [url,digest]=assets[key]
 const cache=await caches.open('showme-voice-v1').catch(()=>null)
 const cached=await cache?.match(url)
 const response=cached||await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error(key+' HTTP '+response.status)
 const bytes=await response.arrayBuffer()
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
 if(hash!==digest){
   await cache?.delete(url)
   throw Error('Integrity check failed: '+key)
 }
 if(!cached)await cache?.put(url,new Response(bytes)).catch(()=>{})
 return bytes
}
const asURL=(bytes,type)=>URL.createObjectURL(new Blob([bytes],{type}))
// Speech-only punctuation and letter names. Keep exported captions untouched.
function spoken(text,lang){
 const names={PDF:'P D F',API:'A P I',AI:'A I',MP4:lang==='zh'?'M P 四':'M P four'}
 const line=text.replace(/\b(PDF|API|AI|MP4)\b/g,k=>names[k])
   .replace(/\s*(?:→|➜|›)\s*/g,lang==='zh'?'，接著，':', then ')
 return /[。！？.!?]$/.test(line)?line:line+(lang==='zh'?'。':'.')
}
self.onmessage=async({data:{texts,lang,pace=1}})=>{
 try{
   let loaded=0
   const [js,data,wasm,rt,simd,model]=await Promise.all(['ph','data','wasm','runtime','simd',lang].map(async key=>{
     const bytes=await load(key)
     postMessage({loaded:++loaded})
     return bytes
   }))
   importScripts(asURL(rt,'text/javascript'))
   ort.env.wasm.numThreads=1
   ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':asURL(simd,'application/wasm')}
   const session=await ort.InferenceSession.create(new Uint8Array(model),{executionProviders:['wasm']})
   const {createPiperPhonemize}=await import(asURL(js,'text/javascript'))
   let ids=[]
   const module=await createPiperPhonemize({
     wasmBinary:new Uint8Array(wasm),getPreloadedPackage:()=>data,
     print:line=>ids.push(...JSON.parse(line).phoneme_ids),printErr:()=>{}
   })
   const clips=[]
   for(const [index,text] of texts.entries()){
     postMessage({step:index+1})
     ids=[]
     module.callMain(['-l',lang==='zh'?'cmn':'en','--input',JSON.stringify([{text:spoken(text,lang)}]),'--espeak_data','/espeak-ng-data'])
     if(!ids.length||ids.length>420)throw Error('Check caption '+(index+1))
     const {output}=await session.run({
       input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),
       input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),
       scales:new ort.Tensor('float32',Float32Array.of(.667,[1.12,.91].includes(pace)?pace:1,.8),[3])
     })
     const pcm=output.data
     if(!pcm.length||pcm.length>22050*16||!pcm.some(x=>Math.abs(x)>.001))throw Error('Check caption '+(index+1))
     // Match phrase levels without amplifying quiet tails or clipping peaks.
     let peak=0,power=0,count=0
     for(const v of pcm){
       peak=Math.max(peak,Math.abs(v))
       if(Math.abs(v)>.01){power+=v*v;count++}
     }
     const gain=Math.min(.92/peak,1.6,.16/Math.sqrt(power/(count||1)))
     for(let i=0;i<pcm.length;i++)pcm[i]*=gain*Math.min(1,i/110,(pcm.length-1-i)/110)
     clips.push(pcm)
   }
   postMessage({clips},clips.map(c=>c.buffer))
 }catch(e){postMessage({error:String(e.message||e).slice(0,120)})}
}
