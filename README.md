# Loop Desk

**Imploa · SpaceXSI Hackathon (Vienna)** — Shared Workspace where agents build a client job in gated blocks. Humans only type `ok` / `ok, but …` / `no: …`. No terminal in the demo UX.

> Shared Workspace: humans only review gates — agents plan, build, and ship the client project without anyone opening a terminal.

**Jury pack:** [`docs/JURY.md`](./docs/JURY.md) — 60s script, run commands, architecture, screenshots.

Team: **Michael** (Orchestrator + Desk) · **David** (Client-Job + Packages) · [`OWNERSHIP.md`](./OWNERSHIP.md)

## Quick start

```bash
git clone https://github.com/michaelt-45/hackathon.git
cd hackathon
npm run check
```

Demo (one command):

```bash
npm run demo
# → SPEICHE landing  http://127.0.0.1:4173/
# → Gate Workspace   http://localhost:5174/
```

Installs Desk deps on first run (and syncs bundled SPEICHE). If **4173** or **5174** is already taken, exits with a clear message (free the port, then retry). Ctrl+C stops both.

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

- [`docs/JURY.md`](./docs/JURY.md) — pitch, 60s script, architecture, screenshots
- Project store: `docs/hackathon-prep.md`, `docs/gated-build-loop-cursor.md`, `docs/local-worker-setup.md`
