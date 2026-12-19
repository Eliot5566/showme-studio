import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const source=readFileSync('extension/motion.js','utf8')
const check=runInNewContext(source.slice(source.indexOf('function delayedVideo'),source.indexOf('async function run'))+';delayedVideo')
const word=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function box(type,...items){
 const body=Buffer.concat(items)
 return Buffer.concat([word(body.length+8),Buffer.from(type),body])
}
function track(id,name){
 return box('trak',box('tkhd',Buffer.alloc(12),word(id),Buffer.alloc(8)),
   box('mdia',box('hdlr',Buffer.alloc(8),Buffer.from(name)),box('mdhd',Buffer.alloc(12),word(30000),Buffer.alloc(8))))
}
function fragment(id,duration){
 return box('moof',box('traf',box('tfhd',word(0),word(id)),box('trun',word(0x305),word(2),word(0),word(0),word(1000),word(62),word(duration),word(82))))
}
for(const ticks of [1000,15000,15001,30000]){
 const bytes=Buffer.concat([box('moov',track(1,'soun'),track(2,'vide')),fragment(1,60000),fragment(2,ticks)])
 assert.equal(check(Uint8Array.from(bytes).buffer),ticks>15000)
 assert.equal(check(Uint8Array.from(bytes.subarray(0,-1)).buffer),false)
}
const voice=readFileSync('docs/voice-worker.js','utf8')
const spoken=runInNewContext(voice.slice(voice.indexOf('function spoken'),voice.indexOf('self.onmessage='))+';spoken')
assert.equal(spoken('Open PDF → Save','en'),'Open P D F, then Save.')
assert.equal(spoken('設定 → 儲存。','zh'),'設定，接著，儲存。')
console.log('PASS')
