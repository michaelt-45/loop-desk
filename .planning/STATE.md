# STATE — Loop Desk

Updated: 2026-12-18 ~14:22 Europe/Vienna — PR #18/#19 merged to `main`; demo host live; post-merge jury polish.

## Position

| Block | Status | Notes |
|-------|--------|--------|
| B01–B06 | **done** on `main` | contracts, desk, SPEICHE, wire, polish, brief→blocks |
| Desk UX + RSI + Team | **merged** (#18→#19) | board, Needs you, RSI STM/LTM, team contracts, presets, BUSINESS.md |
| Demo host | **live** | `:5174` Desk + `:4173` SPEICHE (tmux `loop-desk-demo`) |

## Decisions

- Primary track: **Imploa**; Mazed backup
- Pitch: review desk (not Wix); buyers = founders/PMs/ops
- RSI = preference/problem memory stub (not neural training claim)
- Team = contracts + UI tabs; no realtime auth
- Gate: `npm run check` only

## Open

- David: confirm team contracts via Library `docs/david/inbox.md` (now on `main`)
- Smoke `docs/SUBMISSION_DEMO.md`; freeze ~17:15 Europe/Vienna

## Demo run

```bash
npm run demo
# Desk http://127.0.0.1:5174/ · SPEICHE http://127.0.0.1:4173/
```

Script: `docs/SUBMISSION_DEMO.md` · Jury: `docs/JURY.md` · Buyers: `docs/BUSINESS.md`
