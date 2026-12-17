import fs from 'node:fs'
import crypto from 'node:crypto'
import {zipSync,unzipSync} from 'fflate'
import assert from 'node:assert/strict'
import './build-demo.mjs'
const read=p=>fs.readFileSync(p)
const manifest=JSON.parse(read('extension/manifest.json'))
const version=JSON.parse(read('package.json')).version
assert.equal(manifest.version,version)
assert.equal(JSON.parse(read('package-lock.json')).version,version)
assert.deepEqual(manifest.permissions,['activeTab','scripting','storage'])
assert(!manifest.host_permissions)
assert(read('server.mjs').toString().includes("version:'"+version+"'"))
const files={}
const add=p=>{
 if(fs.lstatSync(p).isSymbolicLink())throw Error('Unexpected link '+p)
 if(fs.statSync(p).isDirectory())for(const file of fs.readdirSync(p).sort())add(p+'/'+file)
 else files[p]=read(p)
}
for(const item of ['.github','.gitignore','.gitattributes','examples','extension','Studio.html','package.json','package-lock.json','benchmark.mjs','narrate.mjs','build-demo.mjs','bundle.mjs','cli.mjs','config.mjs','practice.mjs','server.mjs','stress.mjs','verify.mjs','AGENTS.md','CLAUDE.md','CONTRIBUTING.md','DISTRIBUTION.md','PRIVACY.md','QA.md','README.md','RELEASE.md','SECURITY.md','SETUP.md'])add(item)
for(const item of fs.readdirSync('.').sort())if(/^test-[a-z-]+\.[cm]js$/.test(item))add(item)
const out='release-out/'
fs.mkdirSync(out,{recursive:true})
const hashes=[]
function save(name,data){
 fs.writeFileSync(out+name,data)
 hashes.push(crypto.createHash('sha256').update(data).digest('hex')+'  '+name)
}
function zip(name,data){
 const bytes=zipSync(data,{mtime:new Date(2026,0,1)})
 const unpacked=unzipSync(bytes)
 for(const key of Object.keys(data))assert(Buffer.from(unpacked[key]).equals(data[key]),key)
 save('ShowMe-'+name+'-'+version+'.zip',bytes)
}
zip('Chrome',Object.fromEntries(Object.entries(files).filter(([k])=>k.startsWith('extension/')).map(([k,v])=>[k.slice(10),v])))
zip('Toolkit',files)
save('Studio.html',files['Studio.html'])
fs.writeFileSync(out+'SHA256SUMS.txt',hashes.join('\n')+'\n')
console.log(hashes.join('\n'))
