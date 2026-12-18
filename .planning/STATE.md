# STATE — Loop Desk

Updated: 2026-12-18 (Europe/Vienna) — B02 Desk gate UI + B03 client-job landing.

## Position

| Block | Status | Notes |
|-------|--------|--------|
| B01 Gate + shared contracts | **done** | `@loop-desk/shared` exports ClientBrief, BlockStatus, GateAnswer, JobStatus, ArtefactUrl; `npm run check` green |
| B02 Desk shell | **done** | Vite/React Gate Workspace in `apps/desk`; stub feed; gate history; artefact preview |
| B03 Client-job slice | **done** | `@loop-desk/client-job` Speiche landing; `npm start` → artefactUrl `http://127.0.0.1:4173/` |
| B04 Wire desk ↔ job | **next** | Desk iframes `getJobStatus().artefactUrl` / replace stub feed |
| B05 Demo polish + Mazed | pending | |
| B06 Buffer | pending | |

## Decisions

- Primary prize track: **Imploa** (Loop Desk); Mazed = backup.
- Product angle: **A+B Hybrid** (gate workspace + one polished landing artefact).
- Gate: **`npm run check`** only; **no evals** for hackathon.
- Duo ownership: see `OWNERSHIP.md` (Michael desk/planning; David packages/mazed).
- Agent hosts: Cursor + Codex; skill in-repo under `.agents/skills/gated-build-loop/`.
- Starter path (local): `/Users/michaeltroissner/Downloads/Coding` → `packages/starter/`.
- Shared contracts live in `packages/shared` (`@loop-desk/shared`).
- Desk stack: **Vite + React + TS** in `apps/desk` (fastest polished surface); German UI labels; stub JSON until B04.
- Client artefact: fake brand **SPEICHE** (Wiener Radwerkstatt); static serve, no starter coupling.

## Open

- Whether Mazed becomes primary pivot (only if happy path stands + onboarding trivial).
- B04: how desk loads job status (import vs tiny HTTP stub).

## B03 run / artefactUrl

```bash
cd packages/client-job && npm start
```

- **artefactUrl:** `http://127.0.0.1:4173/` (override with `CLIENT_JOB_ARTEFACT_URL`)
- **local path:** `packages/client-job/public/index.html`

## B02 run / desk

```bash
npm run desk:install && npm run desk
# → http://localhost:5174
```
