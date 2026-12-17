import path from 'node:path'
const command=process.execPath,args=[path.join(import.meta.dirname,'server.mjs')]
const env={SHOWME_OUTPUT:path.join(import.meta.dirname,'drafts')}
console.log('[mcp_servers.showme]\ncommand = '+JSON.stringify(command)+'\nargs = '+JSON.stringify(args)+'\n[mcp_servers.showme.env]\nSHOWME_OUTPUT = '+JSON.stringify(env.SHOWME_OUTPUT))
console.log('\n'+JSON.stringify({mcpServers:{showme:{type:'stdio',command,args,env}}},null,2))
