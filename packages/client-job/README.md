# @loop-desk/client-job

Fake client artefact for Loop Desk (B03/B04): **SPEICHE** — one full-bleed landing that `apps/desk` iframes via `getJobStatus().artefactUrl`.

## Run

```bash
cd packages/client-job
npm start
# alias: npm run serve
```

Opens a static server (Node only, no build step).

Default **artefactUrl:** `http://127.0.0.1:4173/`

| Env | Effect |
|-----|--------|
| `CLIENT_JOB_PORT` | Port (default `4173`) |
| `CLIENT_JOB_HOST` | Bind host (default `127.0.0.1`) |
| `CLIENT_JOB_ARTEFACT_URL` | Override URL exported by `getJobStatus()` |

## artefactUrl convention

1. **Preferred (iframe):** run `npm start` here → use `http://127.0.0.1:4173/` (or `getJobStatus().artefactUrl`).
2. **Override:** set `CLIENT_JOB_ARTEFACT_URL` before importing / serving.
3. **Local path (non-iframe / open in tab):** `packages/client-job/public/index.html` (`artefactLocalPath`).
4. **Desk bundled fallback:** `apps/desk/public/artefact/` is a synced copy of `public/` (root `npm run artefact:sync`). Desk iframes `/artefact/index.html` when live `:4173` is down — keep `public/` as the source of truth and re-sync after edits.

```ts
import { getJobStatus, artefactUrl } from "@loop-desk/client-job";
import type { JobStatus, ArtefactUrl } from "@loop-desk/shared";

const status: JobStatus = getJobStatus(); // state: "ready", artefactUrl set
```

## Files

- `public/` — Speiche landing (HTML/CSS/JS)
- `src/job-status.ts` — `getJobStatus()` using `@loop-desk/shared`
- `scripts/serve.mjs` — static server (allows framing for desk)

## Desk preview

The first screen stays readable in the short Desk iframe. **Book a test ride** confirms in place (“Morning slot held…”). It does not jump to another section.

If port 4173 is already taken, `npm start` exits and names the URL that is already serving. Leave that terminal open.
