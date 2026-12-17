import http from 'node:http'
import {readFile} from 'node:fs/promises'
const html=await readFile(new URL('./examples/demo.html',import.meta.url))
const server=http.createServer((req,res)=>{
 if(req.method!=='GET'||req.url!=='/'){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 res.end(html)
})
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))
