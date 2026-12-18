# Loop Desk (`apps/desk`)

Gate Workspace UI for the Imploa demo. Shows roadmap `BlockStatus`, accepts `GateAnswer` (`ok` / `ok_but` / `no`), and previews `JobStatus.artefactUrl`. Uses `@loop-desk/shared`.

## Run locally

```bash
cd apps/desk
npm install
npm run dev
```

Open the printed URL (default `http://localhost:5174`).

From repo root:

```bash
npm run desk
```

## Stub data

`public/stub-feed.json` feeds brief, blocks, and job status. Replace later with a live adapter (B04).

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck + production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run preview` | Preview production build |
