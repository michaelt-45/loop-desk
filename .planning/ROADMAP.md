# ROADMAP — Loop Desk (Imploa)

Hackathon dry-run · Defaults: Imploa primary · thin `npm run check` · **no evals** · duo Michael/David.

## Blocks

### B01 — Gate + shared contracts
- **Owner:** Michael (check/docs) + both (contracts)
- **Goal:** Healthy repo gate; shared types so parallel work does not collide.
- **Acceptance:**
  - [x] `npm run check` exits 0
  - [x] `packages/shared` exports `ClientBrief`, `BlockStatus`, `GateAnswer`, `JobStatus`, `ArtefactUrl`
  - [x] OWNERSHIP paths documented and unchanged
- **Depends on:** —
- **Parallel:** no

### B02 — Desk shell (status + gate answers)
- **Owner:** Michael (`apps/desk`)
- **Goal:** Browser surface: show roadmap/state + answer `ok` / `ok, but` / `no` without a terminal.
- **Acceptance:**
  - [x] Desk loads locally (static or minimal app)
  - [x] Shows current block + last gate status from planning files or a stub feed
  - [x] Human can submit a gate answer; it appears in UI history (persist later OK)
  - [x] Phone-width golden path clickable
- **Depends on:** B01
- **Parallel with:** B03 (after contracts in B01)

### B03 — Client-job vertical slice
- **Owner:** David (`packages/client-job`, starter plug)
- **Goal:** One visible client artefact behind the shared contract (e.g. landing stub or form API fake).
- **Acceptance:**
  - [x] Package builds/runs via documented command (`cd packages/client-job && npm start`)
  - [x] Implements or mocks the shared contract from B01 (`getJobStatus` → `JobStatus` / `artefactUrl`)
  - [x] `npm run check` still green
  - [x] Demo can show “client output exists” (Speiche full-bleed landing at artefactUrl)
- **Depends on:** B01
- **Parallel with:** B02

### B04 — Wire desk ↔ client-job
- **Owner:** Michael (desk) + David (job adapter) via shared contract
- **Goal:** Desk shows live-ish status of the client job; artefact link or preview in UI.
- **Acceptance:**
  - [x] Desk reads job status through shared types (file, HTTP stub, or in-memory OK)
  - [x] Fail-graceful if job offline
  - [x] One happy-path click-through from brief → status → artefact
- **Depends on:** B02, B03
- **Parallel:** no

### B05 — Demo polish + Mazed backup hook
- **Owner:** Michael (demo script/UI) · David (`integrations/mazed` notes + optional intake stub)
- **Goal:** Jury-ready happy path; optional Mazed voice-brief note/stub that could feed a brief.
- **Acceptance:**
  - [x] 60-second demo script in README or HUMAN_TASKS
  - [x] Fail-graceful empty states
  - [x] Mazed folder has non-secret setup notes; no tokens committed
  - [x] `npm run check` green
- **Depends on:** B04
- **Parallel:** optional Mazed notes while polish runs if paths don’t collide

### B06 — Buffer / product depth
- **Owner:** Michael (`apps/desk` + shared planner) via backlog
- **Goal:** Live brief → BlockStatus plan, persist gates, one story rail (brief → blocks → gate → artefact).
- **Acceptance:**
  - [x] Paste/edit ClientBrief in Desk generates deterministic BlockStatus list (`planBlocksFromBrief`)
  - [x] Gate answers persist (browser `localStorage`)
  - [x] Story rail shows brief → blocks → gate → artefact
  - [x] `npm run check` green; English UI
- **Depends on:** B05 or wall-clock
- **Parallel:** only within OWNERSHIP

## Out of scope (hackathon)

Full eval harness, auth, real billing, production deploy, force-push workflows.
