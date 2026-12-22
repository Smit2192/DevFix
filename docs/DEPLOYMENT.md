# Deploying DevFix

Node.js 24+ is required for native TypeScript execution. Install locked dependencies using `npm ci --ignore-scripts`.

- HOST defaults to 127.0.0.1; PORT defaults to 3000.
- The Dockerfile runs as a non-root user and uses a read-only JSON registry loaded at startup.
- Use the health endpoint for readiness.
- Public deployments should place the service behind HTTPS, configure request size and rate limits, set timeouts, and monitor CPU/memory/availability.
- Avoid logging raw query strings (users may accidentally paste secrets).
- Restart or redeploy after registry changes. There is no live write API or database.
- Do not disable TLS checks or expose container management sockets.

CI checks each push and pull request, but this source repository intentionally does not deploy to an unknown hosting provider or require cloud credentials. Deploy using Docker or a Node-compatible host after choosing the infrastructure and reviewing its costs and settings.
