import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

test('MCP stdio handshake, list tools, read-only lookups and errors',async()=>{
  const http=createServer((req,res)=>{
    res.setHeader('Content-Type','application/json')
    const path=new URL(req.url,'http://localhost').pathname
    if(path==='/v1/errors')res.end(JSON.stringify({data:[{code:'P1001'}],meta:{total:1}}))
    else if(path==='/v1/errors/prisma/P1001')res.end(JSON.stringify({data:{code:'P1001'}}))
    else if(path==='/v1/frameworks')res.end(JSON.stringify({data:[{framework:'prisma',count:1}]}))
    else {res.statusCode=404;res.end(JSON.stringify({error:{code:'NOT_FOUND'}}))}
  })
  http.listen(0,'127.0.0.1');await once(http,'listening')
  const transport=new StdioClientTransport({command:process.execPath,args:[fileURLToPath(new URL('./server.js',import.meta.url))],env:{DEVFIX_API_URL:'http://127.0.0.1:'+http.address().port}})
  const client=new Client({name:'test',version:'0.2.0'})
  try {
    await client.connect(transport)
    const {tools}=await client.listTools()
    assert.deepEqual(tools.map(t=>t.name).sort(),['get_error','list_frameworks','search_errors'])
    assert(tools.every(t=>t.annotations.readOnlyHint))
    const result=await client.callTool({name:'get_error',arguments:{framework:'prisma',code:'P1001'}})
    assert.equal(result.structuredContent.data.code,'P1001')
    const search=await client.callTool({name:'search_errors',arguments:{q:'connection'}})
    assert.equal(search.structuredContent.data.meta.total,1)
    const list=await client.callTool({name:'list_frameworks',arguments:{}})
    assert.equal(list.structuredContent.data[0].framework,'prisma')
    const missing=await client.callTool({name:'get_error',arguments:{framework:'prisma',code:'missing'}})
    assert.equal(missing.isError,true)
  } finally {
    await client.close()
    await new Promise(resolve=>http.close(resolve))
  }
})
