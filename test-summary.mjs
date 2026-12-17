import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs/promises'
const b=await chromium.launch({channel:'chromium'})
try{
const p=await b.newPage({locale:'en-US'})
p.setDefaultTimeout(5000)
const $=s=>p.locator(s)
await p.goto(pathToFileURL('Studio.html').href)
assert.equal(await $('#summary').textContent(),'3 / 25 steps · 6s')
await $('.duration').first().selectOption('5')
await $('article input').first().fill('🟢 會議記錄')
const first=await $('#meter').evaluate(el=>el.value)
await $('article').first().getByText('Delete',{exact:true}).click()
assert.equal(await $('#summary').textContent(),'2 / 25 steps · 4s')
await $('#undoStep').click()
assert.equal(await $('#summary').textContent(),'3 / 25 steps · 9s')
assert.equal(await $('article input').first().inputValue(),'🟢 會議記錄')
assert.equal(await $('#meter').evaluate(el=>el.value),first)
assert(await $('#undoStep').isHidden())
const warning=()=>p.evaluate(()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true})))
assert(await warning())
await $('#check').check()
const [d]=await Promise.all([p.waitForEvent('download'),$('#saveFile').click()])
assert.equal((await fs.stat(await d.path())).size,first)
assert.equal(await warning(),false)
console.log('PASS',first)
}finally{await b.close()}
