import {chromium} from 'playwright-core'
import {unzipSync} from 'fflate'
import assert from 'node:assert/strict'
import fs from 'node:fs'
if(!process.argv.includes('--download-model'))throw Error('Pass --download-model to test the hosted voice with network downloads.')
const b=await chromium.launch({channel:'chromium'})
try{
 const p=await b.newPage({locale:'zh-TW'})
 await p.goto('https://eliot5566.github.io/showme-studio/Studio.html?lang=zh-TW&narrate=zh')
 assert.equal(await p.locator('#reader').inputValue(),'zh')
 assert(await p.locator('#pack').isDisabled())
 const format=process.argv.includes('--mp4')?'mp4':'webm'
 await p.locator('#packFormat').selectOption(format)
 await p.locator('#check').check()
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:270000}),p.locator('#pack').click()])
 const files=unzipSync(fs.readFileSync(await d.path()))
 for(const f of ['guide.html','README.md','showme.gif','captions.srt','handbook.html','showme.'+format])assert(files[f].length)
 const video=Buffer.from(files['showme.'+format])
 assert(video.includes(format==='mp4'?'mp4a':'A_OPUS'))
 if(format==='mp4')assert(video.includes('avc1'))
 assert.equal(Buffer.from(files['captions.srt']).toString().split('-->').length,4)
 console.log('PASS',Object.keys(files))
}finally{await b.close()}
