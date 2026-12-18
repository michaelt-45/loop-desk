# Loop Desk (`apps/desk`)

Gate Workspace UI for the Imploa demo. Paste/edit a `ClientBrief`, generate a deterministic `BlockStatus` roadmap via `@loop-desk/shared` (`planBlocksFromBrief`), show **Plan → Build → Review** agent timeline (stub timers after gate `ok` / `ok, but`), answer gates with persisted history, and preview live `JobStatus.artefactUrl` from `@loop-desk/client-job`. Story rail: **brief → blocks → gate → artefact**.

## Demo: Desk + Landing

From the repo root (preferred):

```bash
npm run demo
# → landing http://127.0.0.1:4173/ + Desk http://localhost:5174/
```

Fails fast if port **4173** or **5174** is busy.

**Jury-safe:** Desk alone is enough. SPEICHE is bundled at `public/artefact/` (synced from `packages/client-job/public`). If live `:4173` is down, the preview iframes `/artefact/index.html` automatically.

Manual (two terminals):

```bash
# Terminal 1 — Speiche landing (artefactUrl)
cd packages/client-job
npm start
# → http://127.0.0.1:4173/

# Terminal 2 — Gate Workspace
cd ../..   # repo root
npm run desk:install   # once
npm run desk           # also runs artefact:sync
# → http://localhost:5174
```

Happy path:

1. Paste or edit the **Client brief** → **Plan blocks from brief**
2. Roadmap shows agent-planned `BlockStatus` goals; Agent loop shows Plan/Build/Review
3. Send a gate answer (`ok`) — history persists in `localStorage`; timeline advances
4. Artefact panel iframes SPEICHE — live `getJobStatus().artefactUrl` when reachable, else bundled `/artefact/index.html`

If the live landing is down, the panel still shows SPEICHE via the **bundled fallback** (note + **Try live again**). Brief/blocks/gates always work.

### Sync bundled SPEICHE

After editing `packages/client-job/public/`:

```bash
npm run artefact:sync   # from repo root
# or: npm run artefact:sync --prefix apps/desk
```

`npm run desk` / desk `predev` / `prebuild` / `npm run demo` run the same sync. Source of truth: `packages/client-job/public/` → copy: `apps/desk/public/artefact/`.

Jury timing: [`docs/JURY.md`](../../docs/JURY.md) → **60-second demo script**.

Override live URL (both processes if set before start):

```bash
export CLIENT_JOB_ARTEFACT_URL=http://127.0.0.1:4173/
```

## Stub + persistence

`public/stub-feed.json` seeds the first load. After **Plan blocks from brief**, workspace (`brief` + `blocks`) and gate answers are stored in the browser (`loop-desk.workspace`, `loop-desk.gate-answers`).

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Vite dev server (port **5174**) |
| `npm run build` | Typecheck + production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run preview` | Preview production build |
