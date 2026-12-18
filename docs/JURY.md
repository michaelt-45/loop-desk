# Loop Desk — Jury pack

**Repo:** [michaelt-45/loop-desk](https://github.com/michaelt-45/loop-desk)  
**Team:** Michael (Orchestrator + Desk) · David (Client-Job + Packages)  
**Tracks:** **Imploa** (primary) · **Mazed** (backup) · also compete for **overall 1st**  
**Submit by:** Fri 18 Dec, **18:00 Europe/Vienna** · [cursoraustria.com/submit](https://cursoraustria.com/submit)  
**Demo:** live preferred (`npm run demo`) · or pitch video ≤ 2 min  
**Buyers:** Founders / PMs / ops — approve agent work without a terminal ([`docs/BUSINESS.md`](./BUSINESS.md))  
**Repo tip:** jury board UX (Needs you / RSI / Team) is on **`main`** (merged #18→#19).

> **Pitch:** Shared Workspace — humans only answer gates (`ok` / `ok, but` / `no`); agents plan, build, and ship a client artefact. Memory + team split. No terminal in the demo UX.

---

## How we score (official criteria, 1–10)

| Criterion | Wt | Loop Desk evidence |
|-----------|----|--------------------|
| **Agent capability** | 30% | Gate answer → live Plan → Build → Review console; brief → `planBlocksFromBrief` roadmap; real Cursor/Codex agents via in-repo `gated-build-loop` skill; Mazed → `ClientBrief` |
| **Usefulness & impact** | 25% | Founder/PM desk for client artefact loops; SPEICHE landing ships as the job; offline bundled fallback so the demo never dies |
| **Use of Grok Build** | 15% | Built with Cursor cloud agents + Grok Build day; parallel owned PRs; contracts-first `@loop-desk/shared`; verified with `npm run check` + `npm run demo` |
| **Creativity** | 15% | Desk + client artefact duo; Imploa + Mazed on one loop; story rail Brief → Blocks → Gate → Artefact; humans never leave the browser |
| **Demo & pitch** | 15% | One command: `npm run demo`; 60s script below; fail-graceful if `:4173` is down |

---

## Run (one command)

Node ≥ 20:

```bash
git clone https://github.com/michaelt-45/loop-desk.git
cd loop-desk
npm run demo
# → SPEICHE landing   http://127.0.0.1:4173/
# → Review desk       http://localhost:5174/
```

First run installs Desk deps and syncs bundled SPEICHE. Busy **4173** / **5174** → clear exit message; free the port and retry. Ctrl+C stops both.

**Jury-safe without live landing:** `npm run desk:install && npm run desk` — Desk still shows SPEICHE via `/artefact/index.html`.

Health: `npm run check`.

| Surface | URL |
|---------|-----|
| Desk (demo UX) | http://localhost:5174 |
| SPEICHE live | http://127.0.0.1:4173/ |
| SPEICHE bundled | http://localhost:5174/artefact/index.html |

---

## 60-second demo

Browser shows **Desk only** — no terminal on screen. Fuller script: [`docs/SUBMISSION_DEMO.md`](./SUBMISSION_DEMO.md).

| ~s | Do / say |
|----|----------|
| 0–12 | **Load example** → one question card, SPEICHE preview marks the exact element (amber). “Not Wix — you decide, agents build.” |
| 12–28 | Key **2** + note → send. Live build: teal pulse on the next element; Plan → Build → Review; Memory remembers. |
| 28–48 | Next question names role, reviewer, branch. Process map: revert only one step. “PMs approve; builders ship.” |
| 48–60 | Fail-graceful: stop `:4173` → bundled `/artefact/` still works. |

**Do not pitch:** decks, long architecture, “finish after the hackathon,” terminal-first.

**Mazed backup:** **Import from Mazed** (API or mock) → same Gate Workspace. Keep Imploa primary unless Mazed onboarding is trivial on-site.

---

## Architecture (sketch)

```text
Human (browser)  ok / ok, but / no
        │
        ▼
apps/desk  Gate Workspace + live agent console + artefact iframe
        │
   ┌────┴────┐
   ▼         ▼
shared    client-job (SPEICHE :4173)
contracts bundled fallback in desk/public/artefact/
```

| Path | Role |
|------|------|
| `apps/desk` | Gate UI, story rail, streaming loop console, artefact iframe |
| `packages/shared` | `ClientBrief`, `BlockStatus`, `GateAnswer`, `planBlocksFromBrief` |
| `packages/client-job` | SPEICHE landing artefact |
| `integrations/mazed` | Percept-1 brief intake (API or mock) |
| `.agents/skills/gated-build-loop/` | Real agent Plan → Build → Review loop |

---

## Screenshots

| Shot | File |
|------|------|
| Gate Workspace | ![Desk workspace](./media/desk-workspace.jpg) |
| After gate answer | ![After gate](./media/desk-after-gate.jpg) |
| Artefact preview | ![Artefact preview](./media/artefact-preview.jpg) |
| SPEICHE landing | ![SPEICHE hero](./media/speiche-hero.jpg) |
| Phone-width gate | ![Mobile gate](./media/desk-mobile.jpg) |
