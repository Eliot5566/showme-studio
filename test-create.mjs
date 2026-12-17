import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chromium'})
try{
const p=await b.newPage({locale:'en-US',viewport:{width:1360,height:880}})
p.setDefaultTimeout(6500);p.on('dialog',d=>d.accept());p.on('pageerror',console.error)
await p.context().setOffline(true)
await p.goto(pathToFileURL('Studio.html').href)
const $=s=>p.locator(s)
await $('#blank').click()
assert.equal(await $('article').count(),0)
const jpeg=JSON.parse(await fs.readFile('examples/sample.showme.json')).steps[0].src
const sample={name:'one.jpg',mimeType:'image/jpeg',buffer:Buffer.from(jpeg.split(',')[1],'base64')}
await $('#images').setInputFiles([sample,{name:'bad.png',mimeType:'image/png',buffer:Buffer.from('bad')}])
await p.getByText(/No images added/).first().waitFor()
assert.equal(await $('article').count(),0)
await $('#images').setInputFiles([sample,{name:'two.png',mimeType:'image/png',buffer:await p.screenshot({type:'png'})}])
await $('article').nth(1).waitFor()
await $('article input').first().fill('First')
await $('article input').nth(1).fill('Second')
await $('#rail button').first().dragTo($('#rail button').nth(1))
assert.equal(await $('article input').first().inputValue(),'Second')
await $('#addText').click()
await $('article input').last().fill('Done')
await $('#check').check()
const [d]=await Promise.all([p.waitForEvent('download'),$('#saveFile').click()])
const content=await fs.readFile(await d.path())
assert.deepEqual(JSON.parse(content).steps.map(s=>s.text),['Second','First','Done'])
await $('#blank').click()
await $('#picker').setInputFiles({name:'flow.showme.json',mimeType:'application/json',buffer:content})
await $('article').nth(2).waitFor()
assert.equal(await $('article input').first().inputValue(),'Second')
console.log('PASS')
}finally{await b.close()}

