# Handoff to the next orchestrator session

## Start prompt (paste into a fresh Cursor/Codex Agent chat)

> You are the orchestrator of this repo (Loop Desk). Use the gated-build-loop skill in **run** mode
> (`.agents/skills/gated-build-loop/`). Read `AGENTS.md`, `.planning/STATE.md` and this file. Show me the
> state in five lines and the open decisions, then **freeze for demo** unless a tiny backlog item
> clearly improves the jury path. Never write product code; spawn plan/build/review via separate Agent
> chats or Task with pasted prompts (`templates/spawn-brief.md`). Hackathon mode: thin check, no evals.
> Duo: respect OWNERSHIP.md (Michael desk/.planning; David packages). Product angle: **A+B Hybrid**.
> English UI.

## State

- Merged / landing: B01–B06 (contracts, desk, SPEICHE, wire, demo polish, product depth brief→blocks)
- Built, not merged: —
- Next: **demo freeze** — smoke 60s script; no new scope unless wall-clock allows a tiny backlog win
- Budget: hackathon — demo freeze ~17:15 (Europe/Vienna)

## Open decisions (recommendation first)

1. Mazed primary vs backup — **recommend:** keep Imploa primary; Percept-1 bolt-on only after happy path.

## Next steps (in order)

1. Smoke the 60s script in root `README.md` (Desk `:5174` + landing `:4173`) — include brief → plan blocks → gate → artefact
2. Demo freeze ~17:15 — happy path + fail-graceful only

## Demo run (two terminals)

```bash
cd packages/client-job && npm start   # http://127.0.0.1:4173/
npm run desk                          # http://localhost:5174
```

Script: root `README.md` → “60-second demo script (jury)”.

## Worktrees

Create **outside** the repo when needed, e.g. `~/wt/loop-desk/demo`.

## Pitfalls specific to this repo

- Do not invent `packages/starter` contents beyond the plugged copy.
- Do not publish the Origin draft repo name.
- Mirror skill under `.cursor/skills/gated-build-loop/` must stay identical to `.agents/skills/…`.
- Desk preview needs client-job serving; offline is intentional fail-graceful, not a bug.
- Never commit Mazed / Percept-1 API keys — local `.env` only.
- Gate answers + planned workspace live in browser `localStorage` — clear site data resets the demo story.
