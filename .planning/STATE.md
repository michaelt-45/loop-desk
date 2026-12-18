# STATE — Loop Desk

Updated: 2026-12-18 (Europe/Vienna) — B01 shared contracts.

## Position

| Block | Status | Notes |
|-------|--------|--------|
| B01 Gate + shared contracts | **done** | `@loop-desk/shared` exports ClientBrief, BlockStatus, GateAnswer, JobStatus, ArtefactUrl; `npm run check` green |
| B02 Desk shell | **next** | Parallel with B03 after contracts |
| B03 Client-job slice | pending | Implement/mock shared contract (artefactUrl landing) |
| B04 Wire desk ↔ job | pending | |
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

## Open

- Client-job concrete shape: **one clickable landing (or form) behind `artefactUrl`**.
- Whether Mazed becomes primary pivot (only if happy path stands + onboarding trivial).
