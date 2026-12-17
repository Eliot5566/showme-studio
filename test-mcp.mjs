import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import fs from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'
const root=await fs.mkdtemp(path.resolve('mcp-check-'))
const client=new Client({name:'integration',version:'1'})
await client.connect(new StdioClientTransport({command:process.execPath,args:[path.resolve('server.mjs')],env:{...process.env,SHOWME_OUTPUT:root,SHOWME_ORIGIN:''}}))
const call=(key,args)=>client.callTool({name:'showme_'+key,arguments:args})
const read=r=>JSON.parse(r.content[0].text)
try{
 const tools=(await client.listTools()).tools.map(t=>t.name)
 console.log(tools)
 assert.equal(tools.length,3)
 const flow=JSON.parse(await fs.readFile('examples/digest.json'))
 Object.assign(flow.steps[0],{duration:1,effect:'still'})
 Object.assign(flow,{style:'#16604e',mp4:true,ratio:'tall',frame:'plain'})
 assert((await call('validate',{...flow,ratio:'invalid'})).isError)
 assert((await call('generate',{...flow,url:'https://example.com'})).isError)
 assert((await call('validate',{...flow,url:'http://localhost:3000'})).isError)
 assert((await call('validate',{...flow,steps:[]})).isError)
 assert(read(await call('validate',flow)).valid)
 const {id}=read(await call('generate',flow))
 assert(id)
 assert((await call('generate',flow)).isError)
 for(let i=0;i<100;i++){
   await new Promise(r=>setTimeout(r,1000))
   const r=await call('status',{id,preview:2}),s=read(r)
   if(s.state==='running')continue
   assert.equal(s.state,'complete',s.message)
   assert.equal(r.content[1].mimeType,'image/jpeg')
   for(const name of ['guide.html','demo.webm','demo.mp4','demo.gif','guide.zip','README.md'])
     assert((await fs.stat(path.join(s.out,name))).size>100)
   assert((await call('status',{id,preview:4})).isError)
   const draft=JSON.parse(await fs.readFile(path.join(s.out,'walkthrough.showme.json')))
   assert.equal(draft.steps[0].effect,'still')
   assert.equal(draft.steps[0].duration,1)
   console.log('PASS',s.out);break
 }
 assert.equal(read(await call('status',{id})).state,'complete')
}finally{await client.close()}
