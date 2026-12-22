import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../src/app.ts'
const app=createApp()
test('health and framework counts agree',async()=>{
  const health=await app.request('/health'), frameworks=await app.request('/v1/frameworks')
  assert.equal(health.status,200)
  const h=await health.json(), f=await frameworks.json()
  assert.equal(h.status,'ok');assert.equal(f.data.reduce((n:number,x:{count:number})=>n+x.count,0),h.entries)
})
test('lookup returns expected source-reviewed entry and cache controls',async()=>{
  const r=await app.request('/v1/errors/PRISMA/p1001')
  assert.equal(r.status,200);assert.equal((await r.json()).data.code,'P1001')
  assert.equal(r.headers.get('cache-control'),'public, max-age=60')
})
test('search pagination returns expected envelope',async()=>{
  const r=await app.request('/v1/errors?framework=prisma&limit=2&page=2')
  assert.equal(r.status,200);const body=await r.json();assert.equal(body.data.length,2);assert.equal(body.meta.page,2);assert.ok(body.meta.total>=2)
})
test('unknown entry and route produce stable JSON 404',async()=>{
  for(const path of ['/v1/errors/prisma/no-such-code','/unknown','/v1/errors/prisma/%3Cscript%3E']){const r=await app.request(path);assert.equal(r.status,404);assert.equal((await r.json()).error.code,'NOT_FOUND')}
})
test('invalid, repeated and unknown query fields return 400',async()=>{
  for(const query of ['limit=0','limit=51','page=-1','q=a&q=b','unknown=1','category=bogus','q='+ 'x'.repeat(161)]){const r=await app.request('/v1/errors?'+query);assert.equal(r.status,400);assert.equal((await r.json()).error.code,'INVALID_QUERY')}
})
test('CORS enabled for API and security headers set',async()=>{
  const r=await app.request('/v1/errors',{headers:{origin:'https://example.org'}})
  assert.equal(r.headers.get('access-control-allow-origin'),'*')
  assert.match(r.headers.get('content-security-policy')??'',/default-src 'self'/)
  assert.equal(r.headers.get('x-content-type-options'),'nosniff')
})
test('preflight succeeds',async()=>{
  const r=await app.request('/v1/errors',{method:'OPTIONS',headers:{origin:'https://example.org','access-control-request-method':'GET'}})
  assert.equal(r.status,204);assert.match(r.headers.get('access-control-allow-methods')??'',/GET/)
})
test('unknown write does not modify registry',async()=>{
  const r=await app.request('/v1/errors',{method:'POST',body:'{}'});assert.ok(r.status>=400);assert.equal((await (await app.request('/health')).json()).entries,(await (await createApp().request('/health')).json()).entries)
})
test('OpenAPI describes all API routes and entry schema',async()=>{
  const r=await app.request('/openapi.json');assert.equal(r.status,200);const doc=await r.json();assert.equal(doc.openapi,'3.1.0');for(const path of ['/v1/errors','/v1/errors/{framework}/{code}','/v1/frameworks','/health'])assert.ok(doc.paths[path].get);assert.ok(doc.components.schemas.Entry.properties.code)
})
test('website, docs and assets served with appropriate content types',async()=>{
  for(const [path,type] of [['/','text/html'],['/docs','text/html'],['/styles.css','text/css'],['/app.js','text/javascript'],['/docs.js','text/javascript']]){const r=await app.request(path);assert.equal(r.status,200);assert.ok(r.headers.get('content-type')?.startsWith(type))}
})
