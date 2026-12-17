# Duo mode — David onboarding (Cursor + Codex)

David is often newer to agent loops. Keep instructions short and path-bound.

## First 15 minutes

1. Clone repo, `npm run check`
2. Read `OWNERSHIP.md` + this card — your dirs: `packages/client-job`, `packages/starter`, `integrations/mazed`, and agreed lines in `packages/shared`
3. Open **one** Agent chat (Cursor or Codex). Paste:

> You work only under packages/client-job, packages/starter, integrations/mazed, and packages/shared when the contract task says so. Never edit apps/desk or .planning except reading. Follow AGENTS.md. Small commits. Run npm run check after changes.

4. Plug starter into `packages/starter/` if not done (path on Michael’s Mac: `/Users/michaeltroissner/Downloads/Coding`)
5. Wait for shared contract stub in `packages/shared/` before parallel feature work
6. Status every ~45 min: `Block | Owner | Status | Blocker`

## Do / Don’t

| Do | Don’t |
|----|--------|
| Implement behind the shared contract | Edit `apps/desk` or rewrite ROADMAP |
| Ask Michael in chat for contract changes | Expand scope mid-block |
| Use mid tier for implementation | Force-push `main` |
| Put secrets only in local `.env` | Commit API keys / Mazed tokens |

## Gates

Michael usually answers product gates. David may answer package-only gates if agreed.
Format: `ok` / `ok, but …` / `no: …` — improvements as `ok, but`, not a 20-minute stop.

## If stuck

- Re-read the current block acceptance in `.planning/ROADMAP.md`
- Paste HANDOFF start prompt into a fresh chat
- Escalate blockers in the shared status line — don’t silently edit Michael’s paths
