import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { DevFixClient } from '../sdk/index.js'

const client = new DevFixClient({baseUrl:process.env.DEVFIX_API_URL ?? 'https://devfix-06f28332.modrix.online',timeoutMs:10000})
const server = new McpServer({name:'devfix',version:'0.2.0'})
const framework = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/)
const category = z.enum(['database','network','configuration','filesystem','dependency','rendering'])
const code = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/)
const annotations = {readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:true}
const answer = async (fn) => {
  try {
    const data = await fn()
    return {content:[{type:'text',text:JSON.stringify(data)}],structuredContent:{data}}
  } catch {
    return {isError:true,content:[{type:'text',text:'DevFix request failed. Verify the error identifier and configured API availability.'}]}
  }
}
server.registerTool('search_errors',{description:'Search source-reviewed troubleshooting guidance, not independently reproduced fixes. Never include credentials or private logs.',inputSchema:{q:z.string().max(160).optional(),framework:framework.optional(),category:category.optional(),page:z.number().int().min(1).max(999999).optional(),limit:z.number().int().min(1).max(20).optional()},annotations}, input=>answer(()=>client.search({...input,limit:input.limit??5})))
server.registerTool('get_error',{description:'Look up one error by framework and code; includes version scope and official sources.',inputSchema:{framework,code},annotations},input=>answer(()=>client.lookup(input.framework,input.code)))
server.registerTool('list_frameworks',{description:'List framework names and error counts.',inputSchema:{},annotations},()=>answer(()=>client.frameworks()))
await server.connect(new StdioServerTransport())
