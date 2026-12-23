# Deploying DevFix

Node.js 22.16+ is required for source development and builds. Install locked dependencies using `npm ci --ignore-scripts`.

- HOST defaults to 127.0.0.1; PORT defaults to 3000.
- The Dockerfile runs as a non-root user and uses a read-only JSON registry loaded at startup.
- Use the health endpoint for readiness.
- Set optional `PUBLIC_SITE_URL` to your own HTTP(S) origin for canonical pages, sitemap and robots.txt. The default is the official preview origin.
- Public deployments should place the service behind HTTPS, configure request size and rate limits, set timeouts, and monitor CPU/memory/availability.
- Avoid logging raw query strings (users may accidentally paste secrets).
- Restart or redeploy after registry changes. There is no live write API or database.
- Do not disable TLS checks or expose container management sockets.

CI checks each push and pull request and builds and smoke-tests the production container. This source repository intentionally does not deploy to an unknown hosting provider or require cloud credentials. Deploy using Docker or a Node-compatible host after choosing the infrastructure and reviewing its costs and settings.


## Render demo deployment

The root `render.yaml` describes a single Docker web service with `plan: free`, a /health readiness check, and auto-deploy disabled. Open the README deployment button, authenticate to Render, review the plan and approve. The provider assigns a public HTTPS URL after a successful deploy.

The free service can sleep when idle and is subject to usage quotas; it is not intended for always-on production. See [Render Free limitations](https://render.com/docs/free). Do not upgrade or add paid resources without explicit budget approval.

For a maintainer-owned deployment, configure the linked main branch's auto-deploy trigger to **After CI Checks Pass** if that behavior is desired. The shared Blueprint keeps automatic deployments off so upstream pushes do not redeploy independent users' instances.

## Native Node deployment (VPS Panel)

Use this option on a host that runs Node.js directly without Docker or Podman.
Install Node.js 22.16+ (Node.js 24 recommended), then:

```sh
npm ci --ignore-scripts
npm run check
npm run build
npm run test:build
NODE_ENV=production HOST=127.0.0.1 PORT=5082 node dist/src/server.js
```

The generated `dist/` directory is a self-contained deployment artifact, including runtime dependencies, the website, and the registry. Its entry point relative to that directory is `src/server.js`. The host needs no TypeScript loader or second dependency installation.

For VPS Panel's **Node.js** project preset:

| Setting | Value |
| --- | --- |
| Repository | Techyaro-Solutions/DevFix |
| Branch | main |
| Source directory | . |
| Build output directory | dist |
| Node entrypoint (relative to output directory) | src/server.js |
| Service port | 5082 (or another unused panel-assigned port) |
| Environment | HOST=127.0.0.1 |

The panel sets PORT from the service configuration; do not supply a conflicting PORT variable. The default loopback binding is intended for the panel's reverse proxy. Set HOST=0.0.0.0 only for hosts that explicitly require an all-interface binding and provide network isolation.

Choose a separate unused hostname when testing alongside an existing deployment. Check /health and the homepage after activation, then attach the desired hostname through the panel. There are no database credentials or API keys required.

## Existing VPS with Docker Compose

Use a separate folder for DevFix. Do not replace existing applications or their proxy configuration.

```sh
git clone https://github.com/Techyaro-Solutions/DevFix.git
cd DevFix
docker compose config
docker compose up -d --build
curl --fail http://127.0.0.1:3080/health
```

The Compose service listens on loopback only. Set DEVFIX_HOST_PORT if 3080 is occupied. Configure an existing HTTPS reverse proxy with a dedicated hostname pointing to 127.0.0.1:3080, and appropriate request/rate limits; hostname, DNS, and certificate configuration depend on your server. Do not expose the app port directly or alter another site's certificate.

After deploying, check the actual public HTTPS homepage, /docs, /health, /v1/errors/prisma/P1001, and /openapi.json. Validate CORS and verify unknown endpoints return 404. For updates, review the source revision and CI, then rebuild the specific DevFix service. Retain the preceding known-good revision so you can roll back.
