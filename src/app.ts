import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { loadRegistry, keyOf, querySchema, searchEntries, type Entry } from './registry.ts'
import { openapi } from './openapi.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const failure = (code: string, message: string) => ({ error: { code, message } })

export function createApp(entries: Entry[] = loadRegistry(join(root, 'registry'))) {
  const app = new Hono()
  const byKey = new Map(entries.map(e => [keyOf(e.framework,e.code), e]))
  const counts = new Map<string, number>()
  for (const entry of entries) counts.set(entry.framework, (counts.get(entry.framework) ?? 0) + 1)
  app.use('*', secureHeaders({ contentSecurityPolicy: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'"], imgSrc: ["'self'"], connectSrc: ["'self'"], objectSrc: ["'none'"], baseUri: ["'none'"], frameAncestors: ["'none'"] }, referrerPolicy:'no-referrer' }))
  app.use('/v1/*', cors({ origin: '*', allowMethods: ['GET', 'HEAD', 'OPTIONS'], maxAge: 600 }))
  app.get('/health', c => c.json({ status: 'ok', entries: entries.length }))
  app.get('/openapi.json', c => c.json(openapi))
  app.get('/v1/frameworks', c => { c.header('Cache-Control','public, max-age=60'); return c.json({ data: [...counts].sort().map(([framework,count]) => ({framework,count})) }) })
  app.get('/v1/errors', c => {
    const params = new URL(c.req.url).searchParams
    if ([...params.keys()].some(k => params.getAll(k).length !== 1)) return c.json(failure('INVALID_QUERY','Duplicate parameters are not allowed.'),400)
    const query = querySchema.safeParse(Object.fromEntries(params))
    if (!query.success) return c.json(failure('INVALID_QUERY','Use supported search parameters within their documented bounds.'),400)
    c.header('Cache-Control','public, max-age=60')
    return c.json(searchEntries(entries,query.data))
  })
  app.get('/v1/errors/:framework/:code', c => {
    const item = byKey.get(keyOf(c.req.param('framework'),c.req.param('code')))
    if (!item) return c.json(failure('NOT_FOUND','No matching error entry.'),404)
    c.header('Cache-Control','public, max-age=60')
    return c.json({data:item})
  })
  for (const [path, file, contentType] of [
    ['/', 'index.html','text/html; charset=utf-8'], ['/docs','docs.html','text/html; charset=utf-8'],
    ['/styles.css','styles.css','text/css; charset=utf-8'], ['/app.js','app.js','text/javascript; charset=utf-8'],
    ['/docs.js','docs.js','text/javascript; charset=utf-8'],
  ]) {
    const content = readFileSync(join(root,'public',file),'utf8')
    app.get(path, c => c.body(content,200,{'Content-Type':contentType,'Cache-Control':'no-cache'}))
  }
  app.notFound(c => c.json(failure('NOT_FOUND','Route not found.'),404))
  app.onError((_error,c) => c.json(failure('INTERNAL_ERROR','Unexpected server error.'),500))
  return app
}
