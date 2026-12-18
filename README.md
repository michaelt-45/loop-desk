# Loop Desk

**Imploa / SpaceXSI Hackathon (Vienna)** — Shared workspace where the team + coding agents build a client job in gated blocks. Humans only type `ok` / `ok, but …` / `no: …`. No terminal in the demo UX.

Team: **Michael** (Orchestrator + Desk) · **David** (Client-Job + Packages).

## Pitch (1 sentence)

Client brief in → agents plan/build/review → gate in the browser → finished client artefact visible — without the jury opening a terminal.

## Ownership (short)

| Who | What |
|-----|------|
| Michael | `apps/desk`, `.planning/`, loop control, demo |
| David | `packages/client-job`, `packages/starter`, `integrations/mazed` |
| Both | `packages/shared` (contracts first) |

Details: [`OWNERSHIP.md`](./OWNERSHIP.md)

## Quick start

```bash
git clone https://origin.cursor.com/git/michael-troissner/tmp-3c6ee5ed0c6bc98e.git
cd tmp-3c6ee5ed0c6bc98e
npm run check
```

The skill lives in the repo under `.agents/skills/gated-build-loop/` (mirror: `.cursor/skills/gated-build-loop/`). In Cursor: open an Agent chat and say “set up the gated build loop” / “continue the loop” — or paste the start prompt from `.planning/loop/HANDOFF.md`.

Optional (thin):

- **Demo/Smoke** — `.agents/skills/hackathon-demo-smoke/` (mirror: `.cursor/skills/…`) — jury prep, happy path, freeze from 17:15
- **Prize Pitch** — `.agents/skills/hackathon-prize-pitch/` — Imploa line + Mazed backup, without decks

## Plug in the starter

Local path (My Machines / manual):

`/Users/michaeltroissner/Downloads/Coding`

Put contents into `packages/starter/` — see [`packages/starter/README.md`](./packages/starter/README.md).

## Structure

```text
apps/desk/              # Michael — Gate/Demo UI
packages/shared/        # Contracts + planBlocksFromBrief (ClientBrief → BlockStatus)
packages/client-job/    # David — SPEICHE landing (@loop-desk/client-job, artefactUrl)
packages/starter/       # Plug: local hackathon starter
integrations/mazed/     # David — Mazed notes (no secrets)
.planning/              # Roadmap, State, Gates, Handoff
.agents/skills/…        # gated-build-loop + optional demo/prize skills
```

## Desk + Client-Job (Demo)

One command (preferred):

```bash
npm run demo
# → SPEICHE landing  http://127.0.0.1:4173/
# → Gate Workspace   http://localhost:5174/
```

Installs Desk deps on first run. If **4173** or **5174** is already taken, exits with a clear message (free the port, then retry). Ctrl+C stops both.

Manual (two terminals):

```bash
# 1) SPEICHE landing (artefactUrl)
cd packages/client-job && npm start
# → http://127.0.0.1:4173/

# 2) Gate Workspace
npm run desk:install   # once
npm run desk           # → http://localhost:5174
```

Desk loads `JobStatus` via `getJobStatus()` from `@loop-desk/client-job` and shows the landing in an iframe. Landing down → artefact **offline** (gates stay usable).

Details: [`apps/desk/README.md`](./apps/desk/README.md) · [`packages/client-job/README.md`](./packages/client-job/README.md).

## 60-second demo script (jury)

**Prep (before the pitch):** `npm run demo` (landing `:4173` + Desk `:5174`). Browser open on Desk only — no terminal on screen.

| ~s | Say / do |
|----|----------|
| 0–12 | **Brief → blocks.** Story rail: brief → blocks → gate → artefact. Paste/edit ClientBrief → **Plan blocks from brief**. Roadmap fills with agent-planned `BlockStatus` goals. “Humans never open a terminal.” |
| 12–28 | **Gate.** Select **ok** → **Send gate answer**. History persists in the browser. “The only human verbs are `ok` / `ok, but` / `no`.” |
| 28–48 | **SPEICHE preview.** Artefact panel iframes the landing at `http://127.0.0.1:4173/`. Scroll or open the link — full-bleed SPEICHE client page. |
| 48–60 | **Fail-graceful (optional).** Stop the landing beforehand; Desk shows offline + **Check again**, gates still work. Restart + retry → preview returns. End on the happy path. |

**Backup track:** Mazed Percept-1 voice brief → same Loop Desk (`integrations/mazed/`). Keep Imploa primary unless onboarding is trivial on-site.

## Check

```bash
npm run check   # thin gate: structure + shared contracts + desk smoke
```

## Docs in the Project store

- `docs/gated-build-loop-cursor.md` — Cursor port + duo
- `docs/hackathon-prep.md` — prep / playbook
- `docs/local-worker-setup.md` — My Machines for the coding folder
