import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = join(root, 'dist')
rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })

// Compile to ordinary JavaScript: production needs no TypeScript loader.
execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.build.json'], {
  cwd: root,
  stdio: 'inherit',
})
for (const name of ['public', 'registry']) {
  cpSync(join(root, name), join(dist, name), { recursive: true })
}

// npm ci at the source already verified the lockfile and installed packages.
// Include the locked runtime dependency tree, not development tools or .bin links.
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'))
for (const [path, info] of Object.entries(lock.packages)) {
  if (!path || info.dev) continue
  if (!path.startsWith('node_modules/')) throw new Error('Unexpected dependency path: ' + path)
  const target = join(dist, path)
  mkdirSync(join(target, '..'), { recursive: true })
  cpSync(join(root, path), target, { recursive: true, dereference: true })
}
writeFileSync(join(dist, 'package.json'), JSON.stringify({
  name: 'devfix', private: true, type: 'module', scripts: { start: 'node src/server.js' },
}, null, 2) + '\n')
cpSync(join(root, 'LICENSE'), join(dist, 'LICENSE'))
console.info('Native Node deployment artifact: dist/src/server.js')
