import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const src=readFileSync('docs/scan.js','utf8')+'\nexport {rank,chooseLocal,suggest}'
const {rank,chooseLocal,suggest}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
const label=(label,score,close=false)=>({label,score,close})
const rows=[
 {labels:[label('Settings',100),label('Download',1000,true)]},
 {labels:[label('Settings',100),label('Download complete',70),label('Invoice',120)]}
]
rows.forEach((row,i)=>row.best=rank(rows,i))
assert.equal(suggest(rows[0],false),'Click “Download”')
assert.equal(suggest(rows[1],false),'Check that you see “Download complete”')
assert.equal(suggest({best:label('已儲存',100,true)},true),'確認畫面顯示「已儲存」')
let answer='[1,1]',closed=0
globalThis.LanguageModel={availability:async()=>'available',create:async()=>({
 prompt:async prompt=>{assert.match(prompt,/"repeated":true/);return answer},
 destroy:()=>closed++
})}
assert(await chooseLocal(rows))
assert.equal(rows[0].best.label,'Download')
assert.equal(rows[1].best.label,'Invoice')
answer='[0,"untrusted"]'
assert.equal(await chooseLocal(rows),false)
assert.equal(rows[1].best.label,'Invoice')
assert.equal(closed,2)
console.log('PASS')
