# STATE — Loop Desk

Updated: 2026-12-18 (Europe/Vienna) — Desk polish in flight (Needs you, RSI memory, Team split) on PR #19; bundled SPEICHE fallback remains.

## Position

| Block | Status | Notes |
|-------|--------|--------|
| B01 Gate + shared contracts | **done** | `@loop-desk/shared` exports ClientBrief, BlockStatus, GateAnswer, JobStatus, ArtefactUrl; `npm run check` green |
| B02 Desk shell | **done** | Vite/React Gate Workspace in `apps/desk`; stub feed; gate history; artefact preview |
| B03 Client-job slice | **done** | `@loop-desk/client-job` SPEICHE landing; `npm start` → artefactUrl `http://127.0.0.1:4173/` |
| B04 Wire desk ↔ job | **done** | Desk uses `getJobStatus()` + probe; iframe artefactUrl; fail-graceful offline + retry |
| B05 Demo polish + Mazed | **done** | 60s English demo script in README; tighter Desk empty states; Percept-1 notes in `integrations/mazed/` |
| B06 Buffer / product depth | **done** | Brief→blocks (`planBlocksFromBrief`) + persist gates + story rail; AgentTimeline Plan/Build/Review |

## Decisions

- Primary prize track: **Imploa** (Loop Desk); Mazed = backup (Percept-1).
- Product angle: **A+B Hybrid** (gate workspace + one polished landing artefact).
- Gate: **`npm run check`** only; **no evals** for hackathon.
- Duo ownership: see `OWNERSHIP.md` (Michael desk/planning; David packages/mazed).
- Agent hosts: Cursor + Codex; skill in-repo under `.agents/skills/gated-build-loop/`.
- Starter path (local): `/Users/michaeltroissner/Downloads/Coding` → `packages/starter/`.
- Shared contracts live in `packages/shared` (`@loop-desk/shared`), including `planBlocksFromBrief` / `normalizeClientBrief`.
- Desk stack: **Vite + React + TS** in `apps/desk`; **English** UI (project preference).
- Client artefact: fake brand **SPEICHE** (Vienna bike workshop); static serve, no starter coupling.
- B04 wiring: desk imports `getJobStatus` from `@loop-desk/client-job`; probes with `fetch` (`no-cors`); if live landing down → iframe bundled `/artefact/index.html` (synced from `packages/client-job/public` via `npm run artefact:sync`).
- B06: workspace + gate answers in `localStorage`; planner is deterministic stub (same brief → same blocks); AgentTimeline stub advances after gate `ok` / `ok, but`.
- Mazed: non-secret setup only under `integrations/mazed/`; keys stay in local `.env`.

## Open

- Whether Mazed becomes primary pivot (only if happy path stands + onboarding trivial).

## Demo run

```bash
# Jury-safe (Desk alone)
npm run desk:install && npm run desk
# Desk → http://localhost:5174 · SPEICHE via /artefact/index.html if :4173 down

# Optional live landing
cd packages/client-job && npm start
# artefactUrl → http://127.0.0.1:4173/
```

- 60s script: root [`README.md`](../README.md) § “60-second demo script (jury)”
- Stop live landing → Artefact panel still shows SPEICHE (bundled fallback) + **Try live again**; gates still work.
- After editing `packages/client-job/public/`, run `npm run artefact:sync`.
