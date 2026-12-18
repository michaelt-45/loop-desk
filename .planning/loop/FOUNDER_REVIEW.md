# Founder review log

Newest first. Dry-run: no product block gates yet.

---

## Needs you + RSI + Team (PR #18/#19) — 2026-12-18

**Verdict:** merge when CI green (stack #18 then #19).

**What changed:** Beginner copy; sticky **Needs you** bar; RSI STM/LTM (preferences + past problems) recalled in agent console; shared team contracts + Desk Team panel; David inbox in Project Library `docs/david/`.

**Proof:** `npm run check`; `npm run desk:typecheck`; demo host `:5174` / `:4173`.

**Decisions I made:**

- RSI = preference/problem memory stub (not live neural training)
- Team collab = contracts + thin UI; no realtime auth this hackathon
- David confirms packages via Library inbox; Michael owns Desk

**Questions:** none that block demo — merge stack when ready.

Answer format: `ok` · `ok, but …` · `no: …`

---

## Desk UX polish (jury) — 2026-12-18

**Verdict:** merge-ready (product polish on `apps/desk`).

**What changed:** Gate Workspace visual hierarchy (Loop Desk brand + Gate Workspace tag), Sora/Figtree typography, cool teal atmosphere (no purple), smoother gate choices with hints + flash + note autofocus, stronger Preview stage/chrome, mobile stacking. Rebased onto B06 story rail / AgentTimeline / brief→blocks. Contracts unchanged.

**Proof:** `npm run check`; `npm run desk:typecheck`; screenshots under Project `media/desk-polish/`.

**Decisions I made:**

- English UI only; keep gate labels `ok` / `ok, but` / `no` as product language
- Scope status colors to pills so roadmap rows stay neutral

**Questions:** none.

---

## B06 — Product depth (brief → blocks → gate → artefact) — 2026-12-18

**Verdict:** merge-ready (product block).

**What changed:** Desk paste/edit `ClientBrief` → deterministic `planBlocksFromBrief` (`@loop-desk/shared`) fills `BlockStatus` list; gate answers + workspace persist in `localStorage`; story rail shows brief → blocks → gate → artefact as one narrative; English UI.

**Proof:** `npm run check`; Desk `:5174` — plan blocks from brief, send gate `ok`, reload (history stays), SPEICHE iframe when landing up.

**Decisions I made:**

- Planner stays a pure deterministic stub in shared (same brief → same plan) — no LLM
- Persist in browser only (hackathon; no backend)
- Optional `BlockStatus.goal` for agent-planned labels

**Questions:** none that change demo freeze.

Answer format: `ok` · `ok, but …` · `no: …`

---

## B05 — Demo polish + Mazed backup — 2026-12-18

**Verdict:** merge-ready (product block).

**What changed:** 60s English jury script in root README (Desk `:5174` → gate ok → SPEICHE `:4173`); tighter Desk empty/offline copy; `integrations/mazed` Percept-1 backup notes (no secrets).

**Proof:** `npm run check`; open README script; Desk offline panel still usable when landing is down.

**Decisions I made:**

- Demo script lives in root `README.md` (not HUMAN_TASKS)
- English UI only (project preference)
- Mazed stays documentation/notes only — no live API wiring this block

**Questions:** none that change B06.

Answer format: `ok` · `ok, but …` · `no: …`

---

## B04 — Wire desk ↔ client-job — 2026-12-18

**Verdict:** merge-ready (product block).

**Jetzt neu:** Desk preview uses `getJobStatus()` / `artefactUrl` (`http://127.0.0.1:4173/`); fail-graceful offline + retry; stub feed keeps brief/blocks only for job live path.

**Proof:** `npm run check`; local: `packages/client-job` `npm start` + `npm run desk` → iframe Speiche; stop landing → offline panel.

**Decisions I made:**

- Probe with `fetch` `no-cors` (plus CORS on job serve for OPTIONS/GET)
- Vite `define` for `process.env.CLIENT_JOB_*` so browser can import `@loop-desk/client-job`

**Fragen:** keine die B05 ändern.

Antwort-Format: `ok` · `ok, but …` · `no: …`

---

## Scaffold dry-run — 2026-12-17

**Verdict:** merge-ready for scaffold only (not a product block).

**Jetzt neu:** Repo hat Ownership, AGENTS-Loop, Cursor-Skill-Port, dünnes `npm run check`, Roadmap B01–B06.

**Proof:** structure in tree; run `npm run check` after clone.

**Decisions I made:**

- Imploa / Loop Desk primary; no evals; AGENTS.md primary over CLAUDE.md
- Skill improvements: hackathon mode, duo/David card, Cursor spawn briefs, gate paste cards, strong/mid/fast tiers

**Bitte prüfen:** README (DE), OWNERSHIP, ROADMAP, skill under `.agents/skills/gated-build-loop/`.

**Fragen:** keine die den nächsten Block ändern.

Antwort-Format: `ok` · `ok, but …` · `no: …`
