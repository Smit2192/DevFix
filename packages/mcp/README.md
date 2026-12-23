# DevFix MCP server (stdio)

Three read-only tools for search, lookup and framework discovery. This uses the official MCP SDK v1 maintenance line and the DevFix SDK. No AI provider key is needed. This is a local stdio server, not a public remote MCP endpoint.

From a cloned repository:
```sh
npm ci --prefix packages/mcp --ignore-scripts
npm --prefix packages/mcp test
node packages/mcp/server.js
```

In an MCP-compatible client that supports local stdio servers (for example Claude Desktop or Cursor), use a configuration such as:

```json
{
  "mcpServers": {
    "devfix": {
      "command": "node",
      "args": ["/absolute/path/to/DevFix/packages/mcp/server.js"],
      "env": {"DEVFIX_API_URL": "https://devfix-06f28332.modrix.online"}
    }
  }
}
```

Replace the path, and optionally the trusted API origin with your self-hosted DevFix URL. The server communicates over stdio; do not redirect non-protocol logs to stdout. The search tool sends its query to the configured API. Do not submit private logs, credentials or personal data. Results are source-reviewed guidance, not guaranteed fixes.
