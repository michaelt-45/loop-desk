# Loop Desk — Jury pack (Imploa)

**Repo:** [michaelt-45/hackathon](https://github.com/michaelt-45/hackathon)  
**Team:** Michael (Orchestrator + Desk) · David (Client-Job + Packages)  
**Track:** Imploa (primary) · Mazed backup only if needed

---

## Imploa pitch (one sentence)

> Shared Workspace: humans only review gates — agents plan, build, and ship the client project without anyone opening a terminal.

---

## 60-second demo script

**Prep:** `npm run demo` (SPEICHE `:4173` + Desk `:5174`). Browser shows **Desk only** — no terminal on screen.

| ~s | Say / do |
|----|----------|
| 0–12 | **Brief → blocks.** Story rail: brief → blocks → gate → artefact. Paste/edit a ClientBrief → **Plan blocks from brief**. Roadmap fills with agent-planned goals. “Humans never open a terminal.” |
| 12–28 | **Gate.** Select **ok** → **Send gate answer**. History persists in the browser. “The only human verbs are `ok` / `ok, but` / `no`.” |
| 28–48 | **SPEICHE preview.** Artefact panel iframes the client landing. Open or scroll — full-bleed SPEICHE page. |
| 48–60 | **Fail-graceful (optional).** If landing was stopped: Desk shows offline + **Check again**; gates still work. Restart landing → preview returns. End on the happy path. |

**Do not pitch:** decks, long architecture lectures, “we’ll finish after the hackathon,” or a terminal-first demo.

**Backup (Mazed):** Voice brief via Percept-1 → same Gate Workspace (`integrations/mazed/`). Keep Imploa primary unless Mazed onboarding is trivial on-site.

---

## Run commands (judging)

Node ≥ 20. From repo root:

```bash
git clone https://github.com/michaelt-45/hackathon.git
cd hackathon
npm run check
```

One command for the live demo:

```bash
npm run demo
# → SPEICHE landing  http://127.0.0.1:4173/
# → Gate Workspace   http://localhost:5174/
```

Installs Desk deps on first run. If **4173** or **5174** is busy, exits with a clear message — free the port and retry. Ctrl+C stops both.

Manual (two terminals) still works: `cd packages/client-job && npm start`, then `npm run desk:install && npm run desk` from the repo root.

| Surface | URL |
|---------|-----|
| Desk (demo UX) | http://localhost:5174 |
| SPEICHE artefact | http://127.0.0.1:4173/ |

Optional override: `export CLIENT_JOB_ARTEFACT_URL=http://127.0.0.1:4173/`

Gate: `npm run check` (structure + shared contracts + desk smoke). No eval harness for the hackathon.

---

## Architecture (one-pager)

```text
┌─────────────────────────────────────────────────────────┐
│  Human (browser)                                        │
│  only answers: ok / ok, but … / no: …                   │
└───────────────────────────┬─────────────────────────────┘
                            │
              ┌─────────────▼─────────────┐
              │  apps/desk  (Vite/React)  │
              │  Gate Workspace           │
              │  brief → blocks → gate    │
              │  → artefact preview       │
              └───────┬─────────┬─────────┘
                      │         │
         ┌────────────▼──┐   ┌──▼──────────────────────┐
         │ packages/     │   │ packages/client-job     │
         │ shared        │   │ SPEICHE landing :4173   │
         │ ClientBrief   │   │ getJobStatus()          │
         │ BlockStatus   │   │ artefactUrl → iframe    │
         │ GateAnswer    │   └─────────────────────────┘
         │ JobStatus     │
         │ planBlocks…   │
         └───────────────┘

Agents (Cursor/Codex) plan/build/review in gated blocks.
State lives in .planning/ — Orchestrator never writes product code.
```

| Path | Role |
|------|------|
| `apps/desk` | Gate UI, story rail, agent timeline, artefact iframe |
| `packages/shared` | Contracts + `planBlocksFromBrief` |
| `packages/client-job` | Visible client artefact (SPEICHE) |
| `.planning/` | Roadmap, STATE, gates, handoff |
| `integrations/mazed/` | Backup intake notes (no secrets) |

---

## Screenshots

Curated from Project `media/` (desk polish, product depth, landing polish):

| Shot | File |
|------|------|
| Gate Workspace | ![Desk workspace](./media/desk-workspace.jpg) |
| After gate answer | ![After gate](./media/desk-after-gate.jpg) |
| Artefact preview | ![Artefact preview](./media/artefact-preview.jpg) |
| SPEICHE landing | ![SPEICHE hero](./media/speiche-hero.jpg) |
| Phone-width gate | ![Mobile gate](./media/desk-mobile.jpg) |

More evidence (videos, full captures) stays in the Project store under `media/desk-polish/`, `media/product-depth/`, `media/landing-polish/`, `media/timeline/`.
