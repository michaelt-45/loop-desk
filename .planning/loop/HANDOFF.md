# Handoff to the next orchestrator session

## Start prompt (paste into a fresh Cursor/Codex Agent chat)

> You are the orchestrator of this repo (Loop Desk). Use the gated-build-loop skill in **run** mode
> (`.agents/skills/gated-build-loop/`). Read `AGENTS.md`, `.planning/STATE.md` and this file. Show me the
> state in five lines and the open decisions, then continue with **B05**. Never write product code; spawn
> plan/build/review via separate Agent chats or Task with pasted prompts (`templates/spawn-brief.md`).
> Hackathon mode: thin check, no evals. Duo: respect OWNERSHIP.md (Michael desk/.planning; David packages).
> Product angle: **A+B Hybrid**.

## State

- Merged / landing: B01 contracts, B02 desk, B03 Speiche client-job, B04 desk↔job wire
- Built, not merged: —
- Next: **B05** demo polish + Mazed backup notes
- Budget: hackathon — keep blocks thin; demo freeze ~17:15

## Open decisions (recommendation first)

1. Mazed primary vs backup — **recommend:** keep Imploa primary; Mazed bolt-on only after happy path.

## Next steps (in order)

1. Plan/build **B05** (60s demo script, empty states, Mazed folder notes, no secrets)
2. B06 only if time / highest backlog scores
3. Demo freeze ~17:15 — happy path + fail-graceful only

## Demo run (two terminals)

```bash
cd packages/client-job && npm start   # http://127.0.0.1:4173/
npm run desk                          # http://localhost:5174
```

## Worktrees

Create **outside** the repo when needed, e.g. `~/wt/loop-desk/B05`.

## Pitfalls specific to this repo

- Do not invent `packages/starter` contents beyond the plugged copy.
- Do not publish the Origin draft repo name.
- Mirror skill under `.cursor/skills/gated-build-loop/` must stay identical to `.agents/skills/…`.
- Desk preview needs client-job serving; offline is intentional fail-graceful, not a bug.
