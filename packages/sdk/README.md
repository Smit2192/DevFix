# DevFix SDK

Dependency-free ESM client with TypeScript declarations, Node.js 22.16+.

From a clone of DevFix, run `npm pack ./packages/sdk` and install the generated tarball in your app with `npm install ./techyaro-devfix-sdk-0.2.0.tgz`. The package is not yet published to npm; this is a GitHub-distributed npm package.

```js
import { DevFixClient } from '@techyaro/devfix-sdk'
const client = new DevFixClient({ baseUrl: 'https://devfix-06f28332.modrix.online' })
const entry = await client.lookup('prisma', 'P1001')
const matches = await client.search({ q: 'connection', limit: 5 })
console.log(entry, matches.meta)
```

Also supports `frameworks()`, `health()`, abort signals and configurable request timeouts. HTTP errors expose status and error code on DevFixError; transport errors propagate. Use a trusted base URL and never send secrets in search queries.
