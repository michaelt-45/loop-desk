# STATE — Loop Desk

Updated: 2026-12-18 (Europe/Vienna) — B04 desk ↔ client-job wire.

## Position

| Block | Status | Notes |
|-------|--------|--------|
| B01 Gate + shared contracts | **done** | `@loop-desk/shared` exports ClientBrief, BlockStatus, GateAnswer, JobStatus, ArtefactUrl; `npm run check` green |
| B02 Desk shell | **done** | Vite/React Gate Workspace in `apps/desk`; stub feed; gate history; artefact preview |
| B03 Client-job slice | **done** | `@loop-desk/client-job` Speiche landing; `npm start` → artefactUrl `http://127.0.0.1:4173/` |
| B04 Wire desk ↔ job | **done** | Desk uses `getJobStatus()` + probe; iframe artefactUrl; fail-graceful offline + retry |
| B05 Demo polish + Mazed | **next** | 60s script, empty states, Mazed notes |
| B06 Buffer | pending | |

## Decisions

- Primary prize track: **Imploa** (Loop Desk); Mazed = backup.
- Product angle: **A+B Hybrid** (gate workspace + one polished landing artefact).
- Gate: **`npm run check`** only; **no evals** for hackathon.
- Duo ownership: see `OWNERSHIP.md` (Michael desk/planning; David packages/mazed).
- Agent hosts: Cursor + Codex; skill in-repo under `.agents/skills/gated-build-loop/`.
- Starter path (local): `/Users/michaeltroissner/Downloads/Coding` → `packages/starter/`.
- Shared contracts live in `packages/shared` (`@loop-desk/shared`).
- Desk stack: **Vite + React + TS** in `apps/desk`; German UI labels.
- Client artefact: fake brand **SPEICHE** (Wiener Radwerkstatt); static serve, no starter coupling.
- B04 wiring: desk imports `getJobStatus` from `@loop-desk/client-job`; probes with `fetch` (`no-cors`); offline UI if landing down.

## Open

- Whether Mazed becomes primary pivot (only if happy path stands + onboarding trivial).

## Demo run (B04)

```bash
# Terminal 1
cd packages/client-job && npm start
# artefactUrl → http://127.0.0.1:4173/

# Terminal 2
npm run desk:install && npm run desk
# Desk → http://localhost:5174
```

- Stop terminal 1 → Artefakt panel shows offline (fail-graceful); gates still work.
- **Erneut prüfen** after restarting landing → iframe returns.
