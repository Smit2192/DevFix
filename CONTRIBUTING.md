# Contributing to DevFix

Welcome! A useful first contribution is a single missing developer error or a correction backed by official documentation.

## Workflow

1. Search the registry and open issues to avoid duplicates.
2. Fork the project, clone your fork and run `npm ci`.
3. Create a branch; add or edit one JSON record under `registry/<framework>/<code>.json`.
4. Run `npm run check`. For UI changes, also verify the website at desktop and mobile widths.
5. Open a PR with the source link, version scope, and testing actually performed.

## Registry entry

Copy an existing entry such as [Prisma P1001](registry/prisma/P1001.json). Required fields are framework, code, versionScope, category, title, cause, solutions, sources, and verification. Use the exact error code when one exists; otherwise use the documented message slug. Filenames must match the code exactly. Framework identifiers use lowercase letters, digits and hyphens.

Use one or more publicly accessible HTTPS primary documentation links. Write original explanations rather than copying docs. Keep steps specific, non-destructive and actionable. Preserve authentication, TLS, integrity checks and least privilege. Remove private URLs, tokens, real customer data and secrets.

The current verification value is `source-reviewed`, meaning the error is explained with reference to primary documentation. It does **not** mean the error was reproduced. Include any actual reproduction details in the PR description and do not claim tests you did not run. Maintainers manually review accuracy; automated checks validate structure, not technical truth.

## AI assistance

AI tools are welcome for researching, drafting, coding and reviewing contributions. Disclose meaningful AI assistance in your PR; inspect and understand the result yourself. Independently verify citations, own or have permission to license submitted material, and be prepared to correct it. Do not submit bulk generated entries, hallucinated sources, copied third-party content, or fabricated test results.

## Pull request quality

One logical change per PR. Keep public API changes backward compatible within v1. Update tests and documentation for behavioral changes. Contributions are submitted under the project's MIT license; do not include material you are not allowed to license.

Be respectful and follow the [Code of Conduct](CODE_OF_CONDUCT.md).
