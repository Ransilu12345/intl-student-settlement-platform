# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue. Use GitHub's _Report a vulnerability_ (private security advisory) on
this repository, or email the maintainer. Include steps to reproduce and the request ID from any error
message. We aim to acknowledge within 3 working days.

## Security controls (SRS §5.2 and OWASP Top 10)

| Area             | Control                                                                                                                                                                                                                                                                                                         | SRS                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Authentication   | bcrypt (cost 12) password hashing; 10+ char passwords; generic login errors and constant-time failure path; per-account lockout; per-account+IP and per-IP rate limits                                                                                                                                          | AUTH-02/04, SEC-02                  |
| Sessions         | 15-minute HS256 JWT access token held in memory only; opaque rotating refresh token in an `httpOnly`, `Secure`, `SameSite=Strict`, path-scoped cookie, stored hashed; refresh-token reuse revokes the token family; token-version revocation on logout-all, password change, role/status change                 | AUTH-03, SEC-03                     |
| CSRF             | SameSite=Strict cookie + Origin allow-list on cookie-authenticated endpoints; all other endpoints use bearer tokens                                                                                                                                                                                             | SEC-01                              |
| Authorisation    | Permission-based RBAC checked server-side on every route; ownership scoping (students, providers) and institution scoping (officers); officer views expose progress indicators only                                                                                                                             | AUTH-05/06/07, SEC-05/06, BR-02..05 |
| Input handling   | Zod validation of every body/query/param (unknown keys stripped → no NoSQL operator injection); simple query parser; escaped regex search; 100 KB JSON limit                                                                                                                                                    | SEC-04                              |
| Output & headers | Helmet (strict CSP `default-src 'none'` on the API), SPA CSP without inline scripts, HSTS, `nosniff`, frame denial, Referrer-/Permissions-Policy; no `X-Powered-By`                                                                                                                                             | —                                   |
| Secrets          | Environment variables only, validated at start-up (refuses placeholder secrets in production); never sent to the client; log redaction                                                                                                                                                                          | CI-03, MAINT-02                     |
| AI safety        | Deterministic scope guard (crisis and decision-seeking detection) before retrieval; only approved knowledge retrievable (index filter + parent re-check); prompt-injection-resistant system prompt; structured output; provenance returned; limitation notices; per-user rate limit; conversation retention TTL | AI-02..AI-11, AIC-01..05, BR-06/07  |
| Accountability   | Append-only activity log for administrative and moderation actions; request IDs in every response and log line                                                                                                                                                                                                  | ADMIN-05, SEC-07                    |
| Privacy          | Minimal, non-sensitive student profile (no passport/visa numbers, health or financial data); TTL retention for AI conversations, refresh and reset tokens                                                                                                                                                       | PROF-03, AI-09, RET-01..03          |
| Transport        | HTTPS everywhere via Caddy (automatic certificates), HTTP→HTTPS redirect                                                                                                                                                                                                                                        | CI-01                               |
| Containers       | Multi-stage builds, non-root users, read-only root filesystems, all capabilities dropped, `no-new-privileges`, OS packages upgraded at build                                                                                                                                                                    | —                                   |

## Automated security gates

| When                 | Gate                                                                                                                                                                                                                                                             |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every commit (local) | Block `.env`/key files · secretlint · ESLint security plugin                                                                                                                                                                                                     |
| Every push (local)   | Typecheck · tests · `npm audit --omit=dev --audit-level=high`                                                                                                                                                                                                    |
| Every push / PR (CI) | gitleaks (full history) · secretlint · CodeQL (`security-extended`) · `npm audit` + `npm audit signatures` · dependency review (PR) · hadolint · Trivy image scan (fail on fixable HIGH/CRITICAL) · Trivy IaC scan · integration tests incl. RBAC negative cases |
| Every deployment     | SBOM + SLSA provenance attestations · Trivy gate on the pushed digest · cosign keyless signature · smoke test · OWASP ZAP baseline (staging)                                                                                                                     |
| Weekly               | Dependabot (npm, Docker, Compose, GitHub Actions) · scheduled CodeQL                                                                                                                                                                                             |

GitHub Actions are pinned to full commit SHAs; Dependabot keeps them current.

## Operational guidance

- Rotate `JWT_ACCESS_SECRET` (signs everyone out), SMTP and LLM keys at least every 90 days and on staff changes.
- Use a dedicated MongoDB Atlas database user with `readWrite` on the app database only; restrict network
  access to the server's IP.
- Remove `BOOTSTRAP_ADMIN_*` from the environment after the first administrator has changed their password.
- Back up Atlas daily (Atlas Backup or `mongodump`) and test a restore before launch.
