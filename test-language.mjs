import {chromium} from 'playwright-core'
import {unzipSync} from 'fflate'
import path from 'node:path'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir=path.resolve('extension')
const ctx=await chromium.launchPersistentContext('',{channel:'chromium',locale:'zh-TW',headless:true,args:['--load-extension='+dir,'--disable-extensions-except='+dir]})
try{
 const sw=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker')
 const p=ctx.pages()[0]
 p.setDefaultTimeout(5000)
 p.on('pageerror',console.error)
 await p.goto(new URL('editor.html',sw.url()).href)
 await p.getByText('載入範例').click()
 await p.locator('article').last().waitFor()
 assert.equal(await p.locator('article').count(),3)
 await p.locator('article input').first().fill('保留我的文字')
 await p.locator('#language').click()
 await p.getByText('Download ZIP').waitFor()
 assert.equal(await p.locator('article input').first().inputValue(),'保留我的文字')
 await p.evaluate(()=>writes)
 await p.reload()
 await p.getByText('Download ZIP').waitFor()
 assert.equal(await p.locator('article input').first().inputValue(),'保留我的文字')
 await p.locator('#language').click()
 await p.locator('#check').check()
 const next=p.waitForEvent('download')
 await p.locator('#zip').click()
 const files=unzipSync(await fs.readFile(await (await next).path()))
 assert(Buffer.from(files['guide.html']).toString().includes('下一步 →'))
 assert(Buffer.from(files['README.md']).toString().includes('保留我的文字'))
 for(const width of [390,1360]){
 await p.setViewportSize({width,height:880})
 await p.evaluate(()=>scrollTo(0,0))
 const w=await p.evaluate(()=>document.documentElement.scrollWidth)
 console.log(width,w)
 await p.screenshot({path:'../studio-'+width+'.png'})
 assert.equal(w,width)
 }
 console.log('PASS')
}finally{await ctx.close()}
