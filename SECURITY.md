# Security policy

The current main branch and latest 0.x source release receive best-effort security fixes. No hosted service or security response SLA is currently promised.

Use GitHub's private vulnerability reporting if enabled. Otherwise contact a maintainer privately using a contact published on their profile. Do not open a public issue containing an exploit, credentials, or private logs.

Include affected revision, impact and a minimal redacted reproduction. Never test against systems you do not own or have authorization to test. We aim to acknowledge reports when maintainers are available.

DevFix never requires API keys for its read-only API. Deploy behind an HTTPS reverse proxy with request rate and size limits. The server does not fetch user-supplied URLs or accept writes. Registry links are manually reviewed.
