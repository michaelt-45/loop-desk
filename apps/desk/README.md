# Loop Desk (`apps/desk`)

Gate Workspace UI for the Imploa demo. Shows roadmap `BlockStatus`, a visible **Plan → Build → Review** agent timeline (stub timers advance after gate `ok` / `ok, but`), accepts `GateAnswer` (`ok` / `ok_but` / `no`), and previews live `JobStatus.artefactUrl` from `@loop-desk/client-job` (`getJobStatus`). Uses `@loop-desk/shared`.

## Demo: Desk + Landing

Two terminals:

```bash
# Terminal 1 — Speiche landing (artefactUrl)
cd packages/client-job
npm start
# → http://127.0.0.1:4173/

# Terminal 2 — Gate Workspace
cd ../..   # repo root
npm run desk:install   # once
npm run desk
# → http://localhost:5174
```

Desk iframes `getJobStatus().artefactUrl` (default `http://127.0.0.1:4173/`). If the landing is down, the Artefact panel shows **offline** with **Check again** — brief/roadmap/gates still work.

Jury timing: root [`README.md`](../../README.md) → **60-second demo script (jury)** (gate `ok` → SPEICHE preview).

Override URL (both processes if set before start):

```bash
export CLIENT_JOB_ARTEFACT_URL=http://127.0.0.1:4173/
```

## Stub data

`public/stub-feed.json` still feeds brief + blocks. Job status for the preview comes from `src/job.ts` → `getJobStatus()` + reachability probe (not the stub `job` field alone).

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Vite dev server (port **5174**) |
| `npm run build` | Typecheck + production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run preview` | Preview production build |
