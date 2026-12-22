# API v1

All endpoints are GET and return UTF-8 JSON. CORS on v1 is open for read-only use. The service returns security headers and short cache lifetimes for registry data. No credentials are required.

## List

`GET /v1/errors?q=connection&framework=prisma&category=network&page=1&limit=10`

| Parameter | Behavior |
| --- | --- |
| q | Case-insensitive AND matching of whitespace-separated terms; max 160 chars |
| framework | Exact lowercase framework identifier |
| category | database, network, configuration, filesystem, dependency, rendering |
| page | Positive integer 1–999999, default 1 |
| limit | Positive integer 1–50, default 20 |

Unknown or duplicate query parameters return HTTP 400. Results are ordered by canonical key, with an exact code match ranked first. Out-of-range pages return an empty data array. The metadata contains total, page, limit and pages.

## Detail

`GET /v1/errors/prisma/P1001` — framework and code lookup is case-insensitive. Returns a data object containing the entry, including original troubleshooting summaries, source links and verification level. Unknown entries return 404.

## Errors

```json
{"error":{"code":"NOT_FOUND","message":"No matching error entry."}}
```

Other error codes: INVALID_QUERY (400), INTERNAL_ERROR (500). The service does not echo private query input in error bodies. Search query strings may still be logged by proxies; do not send secrets.

See the live `/openapi.json` served by the running application for the OpenAPI 3.1 contract.
