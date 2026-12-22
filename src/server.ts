import { serve } from '@hono/node-server'
import { createApp } from './app.ts'
const port = Number(process.env.PORT ?? 3000)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT')
const app = createApp()
const server = serve({fetch:app.fetch, port, hostname:process.env.HOST ?? '127.0.0.1'}, info => console.info('DevFix listening on port',info.port))
for (const signal of ['SIGINT','SIGTERM'] as const) process.once(signal, () => { server.close() })
