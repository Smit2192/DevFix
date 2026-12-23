import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { loadRegistry, entrySchema, querySchema, searchEntries, keyOf } from '../src/registry.ts'
const entries = loadRegistry(new URL('../registry', import.meta.url).pathname)
const example = entries[0]

test('all entries valid, unique and source-reviewed', () => {
  assert.ok(entries.length >= 100)
  assert.equal(new Set(entries.map(e => keyOf(e.framework,e.code))).size, entries.length)
  for (const e of entries) assert.equal(entrySchema.safeParse(e).success,true)
})
test('rejects unsafe source links and invalid verification claims', () => {
  for (const url of ['javascript:alert(1)','http://example.com','https://secret@example.com']) assert.equal(entrySchema.safeParse({...example,sources:[url]}).success,false)
  assert.equal(entrySchema.safeParse({...example,verification:'tested'}).success,false)
})
test('loader checks directory and filename match', () => {
  const root=mkdtempSync(join(tmpdir(),'devfix-'))
  try { mkdirSync(join(root,example.framework));writeFileSync(join(root,example.framework,'wrong.json'),JSON.stringify(example));assert.throws(()=>loadRegistry(root),/Path mismatch/) } finally { rmSync(root,{recursive:true,force:true}) }
})
test('loader rejects duplicate case-insensitive identities', () => {
  const root=mkdtempSync(join(tmpdir(),'devfix-'))
  try { const dir=join(root,'test');mkdirSync(dir);for(const code of ['ABC','abc'])writeFileSync(join(dir,code+'.json'),JSON.stringify({...example,framework:'test',code}));assert.throws(()=>loadRegistry(root),/Duplicate entry/) } finally { rmSync(root,{recursive:true,force:true}) }
})
test('query bounds and unknown parameters rejected', () => {
  for(const q of [{limit:'51'},{page:'0'},{q:'x'.repeat(161)},{extra:'x'},{limit:'1.5'},{category:'bad'}]) assert.equal(querySchema.safeParse(q).success,false)
})
test('search matches error code case-insensitively', () => {
  const result=searchEntries(entries,querySchema.parse({q:'p1001'}))
  assert.equal(result.data[0].code,'P1001')
})
test('search uses all terms and intersects filters', () => {
  const result=searchEntries(entries,querySchema.parse({q:'connection',framework:'prisma',category:'network'}))
  assert.ok(result.meta.total>0)
  assert.ok(result.data.every(e=>e.framework==='prisma'&&e.category==='network'))
})
test('pagination stable and empty results distinct', () => {
  const a=searchEntries(entries,querySchema.parse({limit:'2',page:'1'}))
  const b=searchEntries(entries,querySchema.parse({limit:'2',page:'2'}))
  assert.equal(a.meta.total,entries.length);assert.equal(a.data.length,2);assert.equal(b.data.length,2)
  assert.notEqual(keyOf(a.data[0].framework,a.data[0].code),keyOf(b.data[0].framework,b.data[0].code))
  assert.deepEqual(searchEntries(entries,querySchema.parse({q:'unfindable-12345'})).data,[])
})
