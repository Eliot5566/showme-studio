import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'

import {unzipSync} from 'fflate'
const [input,out,flag]=process.argv.slice(2)
if(!input||!out||flag!=='--reviewed')throw Error('Review all images and captions first. Run node narrate.mjs draft.showme.json output.zip --reviewed')
if(fs.existsSync(out)||fs.statSync(input).size>8000000)throw Error('Choose a new output file and a draft up to 8 MB.')
const b=await chromium.launch({channel:'chromium'})
try{
 const p=await b.newPage()
 await p.context().setOffline(true)
 await p.goto(new URL('Studio.html?blank=1',import.meta.url).href)
 await p.locator('#picker').setInputFiles(input)
 await p.locator('article').first().waitFor({timeout:6000})
 const steps=await p.locator('article input').evaluateAll(fields=>fields.map(f=>f.value))
 if(steps.some(s=>!s.trim()||s.length>300))throw Error('Write a short caption for each step.')
 const command=`
 $ErrorActionPreference='Stop'
 Add-Type -AssemblyName System.Speech
 $s=New-Object System.Speech.Synthesis.SpeechSynthesizer
 $format=New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000,[System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,[System.Speech.AudioFormat.AudioChannel]::Mono)
 $lines=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String([Console]::ReadLine())) | ConvertFrom-Json
 foreach($line in $lines){
   $culture=if($line -match '[一-鿿]'){'zh-TW'}else{'en-US'}
   $voice=$s.GetInstalledVoices() | Where-Object {$_.Enabled -and $_.VoiceInfo.Culture.Name -eq $culture} | Select-Object -First 1
   if(!$voice){throw "Install a desktop voice for $culture"}
   $s.SelectVoice($voice.VoiceInfo.Name)
   $ms=New-Object IO.MemoryStream
   $s.SetOutputToAudioStream($ms,$format)
   $s.Speak([string]$line)
   $s.SetOutputToNull()
   [Convert]::ToBase64String($ms.ToArray())
   $ms.Dispose()
 }
 $s.Dispose()`
 const pcm=execFileSync('pwsh.exe',['-NoProfile','-NonInteractive','-OutputFormat','Text','-EncodedCommand',Buffer.from(command,'utf16le').toString('base64')],{windowsHide:true,input:Buffer.from(JSON.stringify(steps)).toString('base64')+'\n',maxBuffer:16000000}).toString().trim().split(/\s+/).map(v=>Buffer.from(v,'base64'))
 if(pcm.length!==steps.length)throw Error('Missing narration')
 const chunks=[]
 for(const [i,data] of pcm.entries()){
   if(!data.length||!data.some(v=>v))throw Error('Silent voice')
   const seconds=Math.max(2,Math.ceil(data.length/32000+.35))
   if(seconds>5)throw Error('Shorten the caption for step '+(i+1)+' to fit 5 seconds.')
   const block=Buffer.alloc(seconds*32000)
   data.copy(block,3200)
   chunks.push(block)
   await p.locator('article').nth(i).locator('select').first().selectOption(String(seconds))
 }
 const audio=Buffer.concat(chunks)
 const h=Buffer.alloc(44)
 h.write('RIFF');h.writeUInt32LE(audio.length+36,4);h.write('WAVEfmt ',8)
 h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(16000,24);h.writeUInt32LE(32000,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(audio.length,40)
 await p.locator('#voice').setInputFiles({name:'voice.wav',mimeType:'audio/wav',buffer:Buffer.concat([h,audio])})
 await p.locator('#check').check()
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:360000}),p.locator('#pack').click()])
 const zip=fs.readFileSync(await d.path())
 const files=unzipSync(zip)
 for(const name of ['showme.gif','showme.webm','guide.html','captions.srt','README.md'])if(!files[name]?.length)throw Error(name)
 if(!Buffer.from(files['showme.webm']).includes('A_OPUS'))throw Error('No Opus track')
 fs.writeFileSync(out,zip,{flag:'wx'})
 console.log(steps.length,'steps',audio.length/32000,'seconds',Object.keys(files))
}finally{await b.close()}
