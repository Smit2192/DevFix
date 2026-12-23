import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../src/app.ts'
import { loadRegistry } from '../src/registry.ts'
import { renderEntry, siteOrigin } from '../src/seo.ts'
import { DevFixClient, DevFixError } from '../packages/sdk/index.js'
const app=createApp()
test('all registry entries have indexable escaped HTML guides and sitemap urls',async()=>{
  const entries=loadRegistry(new URL('../registry',import.meta.url).pathname)
  assert(entries.length>=100)
  const sitemap=await (await app.request('/sitemap.xml')).text()
  assert.equal((sitemap.match(/<loc>/g)??[]).length,entries.length+3)
  for(const item of entries){
    const path='/errors/'+item.framework+'/'+item.code
    const response=await app.request(path)
    assert.equal(response.status,200)
    const body=await response.text()
    assert(body.includes(item.code))
    assert(body.includes('rel="canonical"'))
    assert(sitemap.includes(path))
  }
  assert.equal((await app.request('/errors')).status,200)
  assert.equal((await app.request('/errors/prisma/none')).status,404)
  assert.equal((await app.request('/errors/PRISMA/p1001')).status,301)
  assert.match(await (await app.request('/robots.txt')).text(),/Sitemap:/)
  assert.equal((await app.request('/favicon.svg')).status,200)
  assert(!renderEntry({...entries[0],title:'<img src=x onerror=alert(1)>'},'https://example.com').includes('<img src=x'))
  assert.throws(()=>siteOrigin('https://secret@example.com'))
})
test('SDK uses the live API contract and handles errors',async()=>{
  const client=new DevFixClient({baseUrl:'https://test.invalid',fetch:async(input,init)=>app.request(input,init)})
  assert.equal((await client.lookup('prisma','P1001')).code,'P1001')
  assert.equal((await client.health()).status,'ok')
  assert.equal((await client.frameworks()).length,5)
  const found=await client.search({framework:'prisma',limit:3})
  assert.equal(found.data.length,3)
  assert(found.meta.total>3)
  await assert.rejects(client.lookup('prisma','missing'),(e:unknown)=>e instanceof DevFixError&&e.status===404)
  await assert.rejects(client.search({limit:51}), (e:unknown)=>e instanceof DevFixError&&e.status===400)
  assert.throws(()=>client.lookup('../x','P1001'))
  assert.throws(()=>new DevFixClient({baseUrl:'file:///tmp'}))
})
