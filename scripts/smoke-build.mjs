import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const assertNoLinks = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    assert(!entry.isSymbolicLink(), 'Deployment artifact contains a symlink: ' + entry.name)
    if (entry.isDirectory()) assertNoLinks(join(dir, entry.name))
  }
}
assertNoLinks(dist)
const temp = mkdtempSync(join(tmpdir(), 'devfix-build-'))
let child
try {
  const release = join(temp, 'release')
  cpSync(dist, release, { recursive: true })
  const listener = createServer()
  listener.listen(0, '127.0.0.1')
  await once(listener, 'listening')
  const { port } = listener.address()
  await new Promise((resolve, reject) => listener.close(err => err ? reject(err) : resolve()))
  child = spawn(process.execPath, [join(release, 'src/server.js')], {
    cwd: temp,
    env: { ...process.env, NODE_ENV: 'production', HOST: '127.0.0.1', PORT: String(port) },
    stdio: 'inherit',
  })
  const base = 'http://127.0.0.1:' + port
  const get = async path => {
    const response = await fetch(base + path, { signal: AbortSignal.timeout(3000) })
    assert.equal(response.status, 200, path)
    return response
  }
  let ready = false
  for (let attempt = 0; attempt < 40; attempt++) {
    if (child.exitCode !== null) throw new Error('Built server exited: ' + child.exitCode)
    try {
      await get('/health')
      ready = true
      break
    } catch {
      await delay(250)
    }
  }
  assert(ready, 'Built server did not become ready')
  const health = await (await get('/health')).json()
  assert.equal(health.status, 'ok')
  assert(health.entries > 0)
  assert.match(await (await get('/')).text(), /DevFix/)
  assert.match(await (await get('/docs')).text(), /API documentation/)
  assert.equal((await (await get('/v1/errors/prisma/P1001')).json()).data.code, 'P1001')
  assert.equal((await (await get('/openapi.json')).json()).openapi, '3.1.0')
  assert.match(await (await get('/errors/prisma/P1001')).text(), /rel="canonical"/)
  assert.match(await (await get('/sitemap.xml')).text(), /errors\/prisma\/P1001/)
  console.info('Native deployment smoke test passed (isolated release, seven routes).')
} finally {
  if (child && child.exitCode === null && child.signalCode === null) {
    const exited = once(child, 'exit')
    child.kill('SIGKILL')
    await exited
  }
  rmSync(temp, { recursive: true, force: true })
}
