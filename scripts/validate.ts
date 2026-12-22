import { loadRegistry } from '../src/registry.ts'
import { fileURLToPath } from 'node:url'
const entries = loadRegistry(fileURLToPath(new URL('../registry/',import.meta.url)))
console.log('Validated', entries.length, 'source-reviewed entries.')
