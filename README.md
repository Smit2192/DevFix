# DevFix

**Find the error. Understand it. Fix it faster.**

DevFix is a community-maintained, source-reviewed developer error registry with a searchable website and a read-only REST API. Browse error codes by framework, find troubleshooting steps, and contribute missing entries through GitHub.

[![CI](https://github.com/Techyaro-Solutions/DevFix/actions/workflows/ci.yml/badge.svg)](https://github.com/Techyaro-Solutions/DevFix/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Contribute](https://img.shields.io/badge/contributions-welcome-brightgreen.svg)](CONTRIBUTING.md)

## Try DevFix online

- [Browse the error registry](https://devfix-06f28332.modrix.online/)
- [Interactive API documentation](https://devfix-06f28332.modrix.online/docs)
- [OpenAPI 3.1 specification](https://devfix-06f28332.modrix.online/openapi.json)

Version 0.2.0 includes 100 source-reviewed entries across five ecosystems. The hosted preview may lag behind the latest GitHub release until redeployed. No account or API key is needed. Please use the shared service responsibly; self-host for heavy or production workloads.

```sh
curl 'https://devfix-06f28332.modrix.online/v1/errors/prisma/P1001'
```

## Developer integrations

- [npm SDK](packages/sdk/README.md): dependency-free client with TypeScript declarations. Install the packed tarball from a GitHub clone; not yet on npm.
- [MCP server](packages/mcp/README.md): local stdio integration for compatible AI coding clients, with three read-only tools.
- [Error directory](https://devfix-06f28332.modrix.online/errors): shareable guides and search-engine friendly pages (available once v0.2.0 is deployed).

## What makes DevFix useful?

- Search by code, cause, category, or framework.
- Explicit version scope and official source links for every entry.
- Public, versioned JSON API and OpenAPI 3.1 specification.
- No API key, database, or account needed for self-hosting.
- Simple JSON contributions with automated schema and duplicate checks.
- Responsive registry and an interactive API playground.

The initial registry covers Prisma ORM 6, Node.js 24, PostgreSQL SQLSTATE, Next.js, and React. Entries are **source-reviewed guidance**, not claims that a fix was reproduced on every supported version. Do not paste credentials or private logs into search queries.

## Quick start

Requires Node.js 22.16+ and npm.

```sh
git clone https://github.com/Techyaro-Solutions/DevFix.git
cd DevFix
npm ci
npm run check
npm start
```

Open <http://127.0.0.1:3000> for the registry, <http://127.0.0.1:3000/docs> for the playground, and <http://127.0.0.1:3000/openapi.json> for the machine-readable specification.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/v1/errors` | Search and list entries |
| GET | `/v1/errors/:framework/:code` | Look up a specific error |
| GET | `/v1/frameworks` | List frameworks and counts |
| GET | `/health` | Readiness and registry size |
| GET | `/openapi.json` | OpenAPI specification |

```sh
curl 'http://127.0.0.1:3000/v1/errors?q=connection&framework=prisma&limit=5'
curl 'http://127.0.0.1:3000/v1/errors/prisma/P1001'
```

List responses use `{data,meta}`; individual lookups use `{data}`. See [API details](docs/API.md).

Successful main-branch CI on Node 24 also packages the SDK and compiled native deployment as downloadable GitHub Actions artifacts (requires GitHub sign-in). VPS activation remains manual.

## Testing and performance

Run `npm run check && npm run build && npm run test:build && npm run benchmark`. The benchmark sends 1,000 requests to a local compiled server with 20 concurrent workers and reports latency percentiles and errors. Results depend on the machine; this is not a production capacity guarantee.

Run `npm ci --prefix packages/mcp --ignore-scripts && npm --prefix packages/mcp test` for a real MCP stdio protocol test.

## Deploy

For a Docker-free VPS, run `npm run build` and launch `node dist/src/server.js`. The `dist` directory contains the compiled server, website, registry, and runtime dependencies. See the [native Node deployment guide](docs/DEPLOYMENT.md#native-node-deployment-vps-panel) for VPS Panel settings.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Techyaro-Solutions/DevFix)

The optional Render Blueprint deploys the same Docker image on a free demo instance, with manual deploys. Review Render’s quotas and cold-start limitations before approving.

```sh
docker build -t devfix .
docker run --rm -p 127.0.0.1:3000:3000 devfix
```

Or run `docker compose up -d --build` for a local reverse-proxy target on port 3080. See [deployment notes](docs/DEPLOYMENT.md) before exposing it to the internet.

## Contribute

We welcome small, well-sourced contributions from developers at every experience level. Start with [CONTRIBUTING.md](CONTRIBUTING.md), then [open an issue](https://github.com/Techyaro-Solutions/DevFix/issues/new/choose) or submit a focused pull request.

```text
registry/<framework>/<code>.json
src/                 API, schema, OpenAPI
public/              Search UI and API playground
test/                Registry and API tests
.github/             CI and community templates
```

See [roadmap](ROADMAP.md) and [security reporting](SECURITY.md).

## License

DevFix code and original registry summaries are available under the [MIT License](LICENSE). Linked third-party documentation remains under its respective terms. DevFix is independent and is not affiliated with the frameworks it indexes.
