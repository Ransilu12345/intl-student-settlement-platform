# Contributing

## Branching model

```
main      ── production. Only release PRs from develop (or hotfix/*). Tagged vX.Y.Z by release automation.
develop   ── integration. Auto-deploys to staging. Target of all feature/fix PRs.
<type>/…  ── short-lived work branches from develop (hotfix/* from main).
```

### Branch names

`<type>/<optional-issue-number>-<short-kebab-summary>` — lowercase, max 60 characters.

| Type                                                              | Use for                                      |
| ----------------------------------------------------------------- | -------------------------------------------- |
| `feature/`                                                        | new functionality                            |
| `fix/`                                                            | bug fixes on develop                         |
| `hotfix/`                                                         | urgent production fixes branched from `main` |
| `security/`                                                       | security hardening                           |
| `refactor/`, `perf/`, `test/`, `docs/`, `ci/`, `build/`, `chore/` | non-functional changes                       |
| `release/vX.Y.Z`                                                  | release stabilisation (optional)             |

Examples: `feature/42-student-onboarding`, `fix/refresh-token-rotation`, `hotfix/login-lockout`.

Validated by `scripts/validate-branch-name.mjs` (pre-push hook and CI) and by a GitHub ruleset.

## Commit messages — Conventional Commits

```
<type>(<scope>): <imperative summary, lower case, no full stop>

<optional body: what and why, wrapped at 100 chars>

<optional footer: Refs: #42 · BREAKING CHANGE: …>
```

Types: `feat`, `fix`, `security`, `perf`, `refactor`, `test`, `docs`, `build`, `ci`, `chore`, `style`, `revert`.
Scopes (recommended): `api`, `web`, `shared`, `auth`, `rbac`, `plan`, `services`, `providers`, `moderation`,
`support`, `notifications`, `knowledge`, `assistant`, `officer`, `admin`, `audit`, `db`, `docker`, `ci`,
`security`, `deps`, `docs`, `release`, `config`.

```
feat(plan): highlight overdue tasks as the next action
fix(auth): clear refresh cookie when rotation fails
security(api): rate-limit login per account and IP
ci(security): gate deployments on Trivy critical findings
```

`feat` → minor release, `fix`/`security`/`perf` → patch, `BREAKING CHANGE:` → major (release-please).

## Workflow

1. `git switch develop && git pull && git switch -c feature/123-short-summary`
2. Commit small, focused changes. Hooks run automatically:
   - **pre-commit** — blocks `.env`/key files, then ESLint + Prettier + secretlint on staged files
   - **commit-msg** — commitlint
   - **pre-push** — branch name, typecheck, tests, `npm audit` (high+)
3. Open a PR to `develop`. The PR title must be a Conventional Commit (it becomes the squash commit).
4. All required checks must pass and one code-owner review is required. Squash-merge only.
5. Releases: open a PR `develop → main`; release-please then opens a release PR with the changelog.
   Merging it tags `vX.Y.Z` and deploys to production after environment approval.

Never bypass hooks with `--no-verify`. If a hook is wrong, fix the hook in a PR.

## Code standards

- TypeScript strict mode everywhere; no `any` without a comment explaining why.
- **Validation:** every request body/query/params goes through a Zod schema from `@settlement/shared`
  via `handler({ body, query, params }, …)`.
- **Authorisation:** every protected route declares `requirePermission(...)`; queries are additionally scoped
  to the caller (ownership/institution). The UI hiding a button is never the control.
- **Errors:** throw `AppError` helpers (`notFound`, `forbidden`, …); never leak stack traces or driver errors.
- **Logging:** structured Pino logs; never log passwords, tokens, cookies or API keys (redaction is configured).
- **Auditing:** record administrative and moderation actions with `recordActivity`.
- **UI:** follow the SRS Appendix C mock-ups; label every control; keyboard-accessible; confirm destructive actions.
- **Tests:** pure logic gets unit tests; endpoints get supertest integration tests including a negative RBAC case.

### Adding an endpoint (checklist)

- [ ] Schema in `packages/shared/src/schemas.ts`, DTO in `types.ts`
- [ ] Route with `requirePermission` and ownership/institution scoping
- [ ] Audit log entry for privileged actions
- [ ] Integration test: success, validation failure, forbidden role
- [ ] `docs/API.md` and `docs/TRACEABILITY.md` updated
