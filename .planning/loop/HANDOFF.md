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

- Merged / landing: B01–B06 on `main`
- Built, not merged: PR **#18** (beginner copy) → **#19** (Needs you, RSI, team, board UX, BUSINESS.md)
- Demo host: often live on cloud worker (`npm run demo` → `:5174` + `:4173`)
- Next: **merge stack + smoke** `docs/SUBMISSION_DEMO.md`; freeze ~17:15 Europe/Vienna

## Open decisions (recommendation first)

1. Mazed primary vs backup — **recommend:** keep Imploa primary; Percept-1 bolt-on only after happy path.
2. Team collab depth — **recommend:** ship Desk Team panel + shared contracts now; David confirms `packages/shared` team types (see `DAVID_HANDOFF.md`); realtime auth later.

## Next steps (in order)

1. **David:** read `.planning/loop/DAVID_HANDOFF.md` and confirm team contracts (`ok` / `ok, but`)
2. Smoke submission script in `docs/SUBMISSION_DEMO.md` (Needs you → gate → RSI → Team → artefact)
3. Demo freeze — happy path + fail-graceful only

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
