# Founder review log

Newest first. Dry-run: no product block gates yet.

---

## Review 03 fixes + collaborative brainstorm — 2026-12-18

**Verdict:** ready for gate (same PR #26). `npm run check` + `desk:typecheck` green; jury flow, 850px and 390px clicked.

**What changed (from `Loop-Desk-Review-03-Demo.md`):** decisions are bound to the version on the card — no approving in the "Before" view or on an outdated card ("Check the current version"); a new version moves the open card to it. "Acting as" picker always visible in the composer (narrow windows too). `@Bot …?` answers and changes nothing. Owner check is central (switching person closes an open form). Tasks with the same title for different people both stay. The confirmation only shows after the click.

**Collaborative brainstorm (Michael's ask):** David and Lena add ideas to the brainstorm card; anyone can add an idea by typing. A message ending in "?" becomes a clarifying question on the board — `@Lena …?` goes to Lena, otherwise the role is picked from the wording, never the asker. One teammate question ("Lena asks David") is always on the board. The prototype waits until all are answered.

**Questions:** none blocking. `ok` / `ok, but` / `no`.

---

## Codex reviews applied — change flow + stage 1 — 2026-12-18

**Verdict:** ready for gate (branch `cursor/desk-simplify-2cda`, PR #26). `npm run check` + `desk:typecheck` green; jury flow clicked twice incl. reload.

**What changed (from `Loop-Desk-Hackathon-Backlog.md`):** checks run on the website prototype itself (headline · Michael, first screen · Lena, button label · David, confirmation · David). `@Bot make the headline bigger` makes version 2; only headline and first screen reopen with a reason and a re-check task for their owner, button and confirmation stay "Still valid since V1". Before/Now compare on the card. Mentions (`@David …?`, `@Team …`) are messages with "As task" / "Later" and never change a check. No more automatic approval from a note. Tasks · My / Team / Later in the sidebar. Only the owner of a check can decide it.

**What changed (from `Loop-Desk-Review.md`, stage 1 + part of 2):** permanent "Demo · simulated agents" label and honest wording (no "fixed" claims, no fake git revert → "Withdraw approval"); answers renamed Approve this version / Request change / Stop; required ticks before approving; drafts reset per question, hidden notes never sent, ⌘↵ only inside the decision panel; reset clears the running timeline; saved brief no longer blocked by the demo feed; plain "ok" no longer creates a preference; chat saved per browser with schema + revision, readback, and a banner when another tab changed it; process tasks are checked against their own agreed answers.

**Decisions I made:** stages 3–5 of the review (shared service, identity, real agents) parked in `.planning/backlog/codex-reviews-2026-12-18.md`; `packages/shared/plan.ts` criteria fix left for David (ownership).

**Questions:** none blocking. `ok` / `ok, but` / `no`.

---

## Desk simplified — chat only — 2026-12-18

**Verdict:** ready for gate (branch `cursor/desk-simplify-2cda`). `npm run check` + `desk:typecheck` green; golden path clicked at 1440 and 390.

**What changed:** one screen. After the build, the part checks happen inside the chat: one card per part with the question, the marked SPEICHE preview and Yes / Change something / No. Change = fixed first and shown again with "your feedback before / what changed"; big changes fix in the background while the next part is asked. The process map is replaced by a short Progress checklist (Task → Brainstorm → Questions → Prototype → Build → Review, with the parts and a "reopen" link). Stage pills, task line and board hand-off removed; old board only behind "Details".

**Linked checks:** a "Change" note on one part that names another part ("make the button green and the headline “…”") is applied there too. If the note is concrete (a colour, size, quoted words) that check is skipped and marked "covered by your note on …"; if it is vague, the part is still shown with "Already applied from earlier checks" (and comes back if you had already approved it). A note asking for something no check covers ("add opening hours") adds a new check at the end.

**Decisions I made:** process tasks skip the part checks (nothing visual to mark). Phone shows progress as one row of ticks; team list hidden there. Matching is keyword-based (EN + DE); the preview is the static SPEICHE copy, so the change itself is described, not rendered.

**Questions:** none blocking. Codex review (`Loop-Desk-Review.md`) still to apply once it is pasted or pushed. `ok` / `ok, but` / `no`.

---

## Desk chat-first view — 2026-12-18

**Verdict:** ready for gate (branch `cursor/desk-chat-first-2cda`). `npm run check` + `desk:typecheck` green; chat golden path clicked at 1440 and 390.

**What changed:** default view is a chat: task → live brainstorming → questions split by role (Michael product/copy, David engineering, Lena design — Lena is a desk-only demo teammate) answered in parallel, escalate for team opinions, "answer instead" to take over → HTML prototype (or process map) with versions showing feedback + what changed → build stream with one branch per role → hands the agreed brief to the review board.

**Decisions I made:** prototype and build are scripted demo behaviour (no real code generation); the built result shown is the SPEICHE example. Review board kept as second view.

**Questions:** none blocking. `ok` / `ok, but` / `no`.

---

## Desk rethink — attention-first board + process map — 2026-12-18

**Verdict:** ready for gate (branch `cursor/desk-interview-decide-2cda`). `npm run check` + `desk:typecheck` green; golden path clicked at 1440 and 390 wide.

**What changed:** one question card that names the exact SPEICHE element (role, reviewer, branch); preview marks it (amber = decide, teal = building, red = stopped); live build strip; process map with "Go to this step" / "Revert only this step"; console, plan, team, memory in tabs. "ok, but" now fixes the same part first and shows it again with your earlier feedback and what changed; big changes run in the background while the next part is asked. Build-day / deadline status removed from the product UI (SPEICHE is a demo job, not tied to the hackathon). Example brief is now SPEICHE (was onboarding). Fixed Vite serving Desk at `/artefact/index.html`.

**Decisions I made:** Desk-side question copy and the SPEICHE example brief are internal demo text, not customer-facing; SPEICHE artefact untouched. Multi-team project vision filed in `.planning/backlog/team-collab.md`.

**Questions:** none blocking. `ok` / `ok, but` / `no`.

---

## Post-merge — #18/#19 on main — 2026-12-18

**Verdict:** **merged** — PR [#18](https://github.com/michaelt-45/loop-desk/pull/18) then [#19](https://github.com/michaelt-45/loop-desk/pull/19) on `main` (async stack merge). Local `npm run check` green; no GitHub Actions workflows in repo. Demo host left up.

**What landed:** Beginner copy; one continuous Desk **board**; RSI STM/LTM; team contracts + Team tab; presets; `docs/BUSINESS.md` + jury scripts.

**Next:** smoke `docs/SUBMISSION_DEMO.md`; David contract confirm; freeze ~17:15 Europe/Vienna.

**Questions:** none.

---

## Needs you + RSI + Team + board UX (PR #18/#19) — 2026-12-18

**Verdict:** merge-ready → **merged** (see entry above).

**What changed:** Beginner copy; one continuous Desk **board** (Needs you → Decide|Agents+Preview → tabs); RSI STM/LTM; team contracts + Team tab; presets/demo helpers; `docs/BUSINESS.md` + jury script updates.

**Proof:** `npm run check`; `npm run desk:typecheck`; Desk/SPEICHE HTTP 200; screenshots `media/loop-desk/desk-two-pane-*.png`.

**Decisions I made:**

- RSI = preference/problem memory stub (not live neural training)
- Team collab = contracts + UI tabs; no realtime auth this hackathon
- Board = single surface (no stacked drawers)
- David confirms packages via Library `docs/david/inbox.md`

**Questions:** none.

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
