import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js'
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js'
import {z} from 'zod'
import {execFile} from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {randomUUID} from 'node:crypto'

const server=new McpServer({name:'showme',version:'1.0.0'})
const demo='https://example.invalid/'
const origin=process.env.SHOWME_ORIGIN
const root=path.resolve(process.env.SHOWME_OUTPUT||path.join(os.homedir(),'Documents','ShowMe'))
const runs=new Map()
let active=false
const text=value=>({type:'text',text:JSON.stringify(value)})
const result=value=>({content:[text(value)]})
const fail=message=>({...result({error:message}),isError:true})
const field=z.string().trim().min(1).max(240)
const schema={
 url:z.string().max(1024).default(demo),title:field,
 style:z.union([z.enum(['iris','sand','ink','mint','lagoon','berry']),z.string().regex(/^#[a-f0-9]{6}$/i)]).default('iris'),
 ratio:z.enum(['wide','square','tall']).default('wide'),
 frame:z.enum(['plain','browser']).default('browser'),
 mp4:z.boolean().default(false),
 steps:z.array(z.object({text:field,duration:z.number().int().min(1).max(5).optional(),effect:z.enum(["still","zoom"]).optional(),click:field,mask:z.array(field).max(24).optional()}).strict()).min(1).max(25)
}
function allowed(value){
 const url=new URL(value)
 if(url.href===demo)return
 if(url.protocol!=='http:'||!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||
    url.origin!==origin||url.username||url.password)throw Error('Only the built-in demo or configured local origin is allowed')
}
server.registerTool('showme_validate',{description:'Check a flow without opening a browser. Does not test selector matches.',inputSchema:schema,annotations:{readOnlyHint:true}},async flow=>{
 try{allowed(flow.url);return result({valid:true,steps:flow.steps.length})}catch(e){return fail(e.message)}
})
server.registerTool('showme_generate',{description:'Start real browser clicks on trusted synthetic demo data. Captures before each click. Returns a job ID. Poll showme_status.',inputSchema:schema,annotations:{readOnlyHint:false,destructiveHint:true,idempotentHint:false}},async flow=>{
 if(active)return fail('Busy. Wait for the current job.')
 try{allowed(flow.url)}catch(e){return fail(e.message)}
 active=true
 const id=randomUUID(),dir=path.join(root,id),out=path.join(dir,'guide')
 const job={id,state:'running',steps:flow.steps.length}
 try{
   await fs.mkdir(root,{recursive:true})
   await fs.mkdir(dir,{mode:0o700})
   const input=path.join(dir,'flow.json')
   await fs.writeFile(input,JSON.stringify(flow),{flag:'wx',mode:0o600})
   runs.set(id,job)
   const child=execFile(process.execPath,[path.join(import.meta.dirname,'cli.mjs'),input,out],
    {timeout:600000,windowsHide:true},(error,stdout,stderr)=>{
     active=false
     if(error){job.state='failed';job.message=stderr.trim().slice(-800)||error.message;return}
     try{Object.assign(job,JSON.parse(stdout),{state:'complete'})}
     catch{job.state='failed';job.message='Invalid renderer response'}
   })
   child.stderr.on('data',data=>{job.progress=data.toString().trim().slice(-160)})
   return result(job)
 }catch(e){active=false;runs.delete(id);return fail(e.message)}
})
server.registerTool('showme_status',{description:'Read current session job status and local output paths. Optional preview returns one captured JPEG.',inputSchema:{id:z.string().uuid(),preview:z.number().int().min(1).max(25).optional()},annotations:{readOnlyHint:true}},async({id,preview})=>{
 const job=runs.get(id)
 if(!job)return fail('Unknown session job')
 if(!preview||job.state!=='complete')return result(job)
 if(preview>job.steps)return fail('No such step')
 const data=await fs.readFile(path.join(job.out,'images','step-'+preview+'.jpg'),'base64')
 return {content:[text(job),{type:'image',mimeType:'image/jpeg',data}]}
})
await server.connect(new StdioServerTransport())




