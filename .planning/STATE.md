# STATE — Loop Desk

Updated: 2026-12-18 ~14:10 Europe/Vienna — full-speed jury polish on PR stack #18→#19; demo host live.

## Position

| Block | Status | Notes |
|-------|--------|--------|
| B01–B06 | **done** on `main` | contracts, desk, SPEICHE, wire, polish, brief→blocks |
| Desk UX + RSI + Team | **in PR** #18→#19 | board layout, Needs you, RSI STM/LTM, team contracts, presets, BUSINESS.md |
| Demo host | **live** | `:5174` Desk + `:4173` SPEICHE (tmux `loop-desk-demo`) |

## Decisions

- Primary track: **Imploa**; Mazed backup
- Pitch: review desk (not Wix); buyers = founders/PMs/ops
- RSI = preference/problem memory stub (not neural training claim)
- Team = contracts + UI tabs; no realtime auth
- Gate: `npm run check` only

## Open

- Merge #18 then #19 when Michael ok + CI
- David: confirm team contracts via Library `docs/david/inbox.md`

## Demo run

```bash
npm run demo
# Desk http://127.0.0.1:5174/ · SPEICHE http://127.0.0.1:4173/
```

Script: `docs/SUBMISSION_DEMO.md` · Jury: `docs/JURY.md` · Buyers: `docs/BUSINESS.md`
