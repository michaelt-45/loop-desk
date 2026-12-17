# Ownership — Loop Desk (Michael + David)

Parallel work only inside your paths. Shared contracts land in `packages/shared/` **before** parallel builds.

| Path | Owner | Notes |
|------|-------|--------|
| `apps/desk/**` | **Michael** | Gate UI, status, roadmap view, demo surface |
| `.planning/**` | **Michael** | Orchestrator writes; David reads |
| `AGENTS.md`, `CLAUDE.md`, skill dirs | **Michael** | Loop rules; David may suggest via backlog |
| `packages/shared/**` | **Both** | Types/contracts first; agree before parallel |
| `packages/client-job/**` | **David** | Client artefact the loop “ships” |
| `packages/starter/**` | **David** (plug) | Local starter from Downloads/Coding |
| `integrations/mazed/**` | **David** | Mazed notes/config — no secrets |
| `scripts/check.mjs`, root `package.json` | **Both** | Thin gate; coordinate line ownership |

## Branches

- Michael / loop: `loop/<BLOCK>` or `m/<block>`
- David: `d/<block>` or package-scoped feature branches
- Merge to `main` only after gate + green `npm run check`
- **No force-push** on `main`

## Contracts-first (12:15 rule)

1. Write the shared type/API stub in `packages/shared/`
2. Both confirm the stub (one chat message)
3. Then parallel: Michael on `apps/desk`, David on `packages/client-job`

## Do not

- Edit the other person's owned paths without asking
- Put secrets in `integrations/` or commits
- Expand scope past the current roadmap block
