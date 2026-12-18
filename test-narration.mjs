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
 await p.locator('#check').check()
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:270000}),p.locator('#pack').click()])
 const files=unzipSync(fs.readFileSync(await d.path()))
 for(const f of ['guide.html','README.md','showme.gif','captions.srt','showme.webm'])assert(files[f].length)
 assert(Buffer.from(files['showme.webm']).includes('A_OPUS'))
 assert.equal(Buffer.from(files['captions.srt']).toString().split('-->').length,4)
 console.log('PASS',Object.keys(files))
}finally{await b.close()}
