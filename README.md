# Loop Desk

**Imploa** (primary) · **Mazed** (backup) · overall **1st** — Grok Build Hackathon Vienna. Shared Workspace where agents build a client job in gated blocks. Humans only type `ok` / `ok, but …` / `no: …`. No terminal in the demo UX.

> Shared Workspace: humans only review gates — agents plan, build, and ship the client project without anyone opening a terminal.

**Jury pack:** [`docs/JURY.md`](./docs/JURY.md) — official scoring map, `npm run demo`, 60s script. Submit by **18:00 Europe/Vienna** · [cursoraustria.com/submit](https://cursoraustria.com/submit).

Team: **Michael** (Orchestrator + Desk) · **David** (Client-Job + Packages) · [`OWNERSHIP.md`](./OWNERSHIP.md)

## Quick start (demo)

```bash
git clone https://github.com/michaelt-45/loop-desk.git
cd loop-desk
npm run demo
# → SPEICHE landing  http://127.0.0.1:4173/
# → Review desk      http://localhost:5174/
```

One command starts SPEICHE + Desk. First run installs Desk deps and syncs bundled SPEICHE. If **4173** or **5174** is already taken, exits with a clear message (free the port, then retry). Ctrl+C stops both.

**In Desk:** sticky **Needs you** → brief → work steps → your decision (`ok` / `ok, but` / `no`) → RSI memory + team split → deliverable preview. Full script: [`docs/SUBMISSION_DEMO.md`](./docs/SUBMISSION_DEMO.md).

Health gate (optional before demo):

```bash
npm run check
```

**Jury-safe without live landing:** Desk alone still shows SPEICHE via `apps/desk/public/artefact/` → `/artefact/index.html`.

```bash
npm run desk:install && npm run desk  # Gate Workspace → http://localhost:5174
```

Manual (two terminals):

```bash
cd packages/client-job && npm start   # SPEICHE → http://127.0.0.1:4173/
# from repo root:
npm run desk:install && npm run desk  # Gate Workspace → http://localhost:5174
```

Re-sync bundled SPEICHE after landing edits: `npm run artefact:sync`.

Loop skill: `.agents/skills/gated-build-loop/` (mirror: `.cursor/skills/…`). In Cursor: “continue the loop” or paste `.planning/loop/HANDOFF.md`.

Optional: **demo-smoke** / **prize-pitch** skills under `.agents/skills/`.

## Structure

```text
apps/desk/              # Gate / Demo UI (Vite + React)
apps/desk/public/artefact/  # Bundled SPEICHE fallback (synced)
packages/shared/        # Contracts + planBlocksFromBrief
packages/client-job/    # SPEICHE landing (artefactUrl)
packages/starter/       # Local hackathon starter plug
integrations/mazed/     # Mazed backup notes (no secrets)
.planning/              # Roadmap, State, Gates, Handoff
docs/JURY.md            # Jury one-pager
```

## Check

```bash
npm run check   # thin gate: structure + shared contracts + desk smoke
```

## Docs

- [`docs/JURY.md`](./docs/JURY.md) — scoring + 60s demo  
- [`docs/SUBMISSION_DEMO.md`](./docs/SUBMISSION_DEMO.md) — click-by-click jury script  
- [`docs/BUSINESS.md`](./docs/BUSINESS.md) — buyers / use cases (no prices)  
- Project Library: `docs/david/inbox.md` (duo handoff), `docs/business-positioning.md`
