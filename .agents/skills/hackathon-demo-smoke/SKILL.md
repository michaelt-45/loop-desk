---
name: hackathon-demo-smoke
description: Prep and smoke the Loop Desk jury demo — start apps, walk the 60s happy path, fail-graceful, freeze after 17:15. Use when preparing the Imploa demo, running a smoke check, freezing for judging, or asking "is the demo ready?".
---

# Hackathon demo smoke (Loop Desk)

Thin optional skill for **jury prep**, **17:15 freeze**, and **happy-path smoke**. Answer in the user's language. Do not invent features after freeze.

## When to use

- Prep the jury demo (Imploa / Overall)
- Smoke the happy path before freeze
- After **17:15**: stabilize only — no new features

## Steps

### 1. Start (if packages present)

From repo root:

```bash
npm run check
```

If `packages/starter` exists and is needed for the visible client-job:

```bash
cd packages/starter
cp -n .env.example .env   # fill keys locally; never commit secrets
npm install
npm run check
npm run dev
```

Gate / demo UI lives under **`apps/desk`** (Michael). Open that path in the browser once a desk shell exists; until then show Gate status via `.planning/` + any running starter web UI.

### 2. What to show in ~60 seconds

1. **Brief in** — Client brief / job context visible (desk or planning handoff).
2. **Gate** — Human answers only `ok` / `ok, but …` / `no: …` (no terminal in the demo UX).
3. **Artefakt** — One clickable/visible client-job result (`packages/client-job` and/or starter output).
4. **Stop** — Point at latest gate in `FOUNDER_REVIEW` and a one-liner from `STATE.md`.

### 3. Fail-graceful

If a step fails mid-demo: skip to the last green artefact + Gate paste card. Do not debug live. Say what the loop would do next; do not open a terminal for the jury.

**SPEICHE without `:4173`:** Desk bundles a static copy at `apps/desk/public/artefact/` (synced from `packages/client-job/public`). If the live landing is down, the Artefact panel iframes `/artefact/index.html` automatically — still show the preview for the jury.

### 4. Freeze rules (after 17:15)

- **No new features**, no new packages, no prize-track pivot coding.
- Allowed: fix crashers on the happy path, copy tweaks, restart services, refresh checklist below.
- If broken: fail-graceful story with whatever already works.

## Checklist (must all pass before freeze)

- [ ] `npm run check` green at repo root
- [ ] **One** client-job artefact visible (file, UI, or starter page)
- [ ] `.planning/loop/FOUNDER_REVIEW.md` (or file-map equivalent) shows the **latest** gate ready for human answer
- [ ] `.planning/STATE.md` has a **one-liner** status (position + next block)

Optional: starter `npm run check` / `npm run dev` if that artefact depends on it.
