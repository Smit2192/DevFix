import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'

export const categories = ['database', 'network', 'configuration', 'filesystem', 'dependency', 'rendering'] as const
const identifier = /^[a-z0-9][a-z0-9-]{0,63}$/
const codePattern = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/
const source = z.url().refine(value => {
  const url = new URL(value)
  return url.protocol === 'https:' && !url.username && !url.password
}, 'Use a public HTTPS source without credentials')
export const entrySchema = z.strictObject({
  framework: z.string().regex(identifier),
  code: z.string().regex(codePattern),
  versionScope: z.string().trim().min(1).max(80),
  category: z.enum(categories),
  title: z.string().trim().min(5).max(120),
  cause: z.string().trim().min(15).max(1000),
  solutions: z.array(z.string().trim().min(10).max(1000)).min(1).max(8),
  sources: z.array(source).min(1).max(8),
  verification: z.literal('source-reviewed'),
})
export type Entry = z.infer<typeof entrySchema>
export const keyOf = (framework: string, code: string) => framework.toLowerCase() + '/' + code.toLowerCase()

export function loadRegistry(root: string): Entry[] {
  const entries: Entry[] = []
  const keys = new Set<string>()
  for (const folder of readdirSync(root, { withFileTypes: true })) {
    if (!folder.isDirectory() || !identifier.test(folder.name)) throw new Error('Invalid registry directory: ' + folder.name)
    for (const file of readdirSync(join(root, folder.name), { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith('.json')) throw new Error('Invalid registry file: ' + file.name)
      const path = join(root, folder.name, file.name)
      const entry = entrySchema.parse(JSON.parse(readFileSync(path, 'utf8')))
      if (entry.framework !== folder.name || file.name !== entry.code + '.json') throw new Error('Path mismatch: ' + path)
      const key = keyOf(entry.framework, entry.code)
      if (keys.has(key)) throw new Error('Duplicate entry: ' + key)
      keys.add(key)
      entries.push(entry)
    }
  }
  if (!entries.length) throw new Error('Registry is empty')
  return entries.sort((a, b) => keyOf(a.framework, a.code).localeCompare(keyOf(b.framework, b.code), 'en'))
}

export const querySchema = z.strictObject({
  q: z.string().trim().max(160).default(''),
  framework: z.string().regex(identifier).optional(),
  category: z.enum(categories).optional(),
  page: z.string().regex(/^[1-9][0-9]{0,5}$/).default('1').transform(Number),
  limit: z.string().regex(/^[1-9][0-9]?$/).default('20').transform(Number).refine(n => n <= 50),
})
export type Query = z.infer<typeof querySchema>
export function searchEntries(entries: Entry[], query: Query) {
  const terms = query.q.toLowerCase().split(/\s+/).filter(Boolean)
  const matches = entries.filter(e => {
    if (query.framework && e.framework !== query.framework) return false
    if (query.category && e.category !== query.category) return false
    const haystack = [e.framework, e.code, e.title, e.cause, e.category, ...e.solutions].join(' ').toLowerCase()
    return terms.every(term => haystack.includes(term))
  }).sort((a, b) => {
    const exact = (e: Entry) => e.code.toLowerCase() === query.q.toLowerCase() ? 1 : 0
    return exact(b) - exact(a)
  })
  const start = (query.page - 1) * query.limit
  return { data: matches.slice(start, start + query.limit), meta: { total: matches.length, page: query.page, limit: query.limit, pages: Math.ceil(matches.length / query.limit) } }
}
