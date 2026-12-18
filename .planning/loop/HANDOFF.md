# Handoff to the next orchestrator session

## Start prompt (paste into a fresh Cursor/Codex Agent chat)

> You are the orchestrator of this repo (Loop Desk). Use the gated-build-loop skill in **run** mode
> (`.agents/skills/gated-build-loop/`). Read `AGENTS.md`, `.planning/STATE.md` and this file. Show me the
> state in five lines and the open decisions, then continue with **B02** (Michael, `apps/desk`) in parallel
> with **B03** (David, `packages/client-job`) against `@loop-desk/shared`. Never write product code; spawn
> plan/build/review via separate Agent chats or Task with pasted prompts (`templates/spawn-brief.md`).
> Hackathon mode: thin check, no evals. Duo: respect OWNERSHIP.md. Product angle: **A+B Hybrid**.

## State

- Merged / landing: B01 shared contracts (`packages/shared` — ClientBrief, BlockStatus, GateAnswer, JobStatus, ArtefactUrl)
- Built, not merged: —
- Next: parallel B02 (desk shell) ‖ B03 (client-job slice)
- Budget: hackathon — keep blocks thin; demo freeze ~17:15

## Open decisions (recommendation first)

1. Client-job shape — **recommend:** one clickable landing behind `artefactUrl` (A+B Hybrid).
2. Mazed primary vs backup — **recommend:** keep Imploa primary; Mazed bolt-on only after happy path.

## Next steps (in order)

1. Parallel: B02 Desk shell (Michael) + B03 Client-job (David) using `@loop-desk/shared`
2. B04 wire desk ↔ job → B05 polish → B06 only if time

## Worktrees

Create **outside** the repo, e.g. `~/wt/loop-desk/B02`.

## Pitfalls specific to this repo

- Do not invent `packages/starter` contents beyond the plugged copy — wire lightly for B03.
- Do not publish the Origin draft repo name.
- Mirror skill under `.cursor/skills/gated-build-loop/` must stay identical to `.agents/skills/…`.
- Contracts are frozen thin; extend only if B02/B03 both need a field.
