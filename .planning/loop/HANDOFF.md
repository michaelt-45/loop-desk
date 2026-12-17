# Handoff to the next orchestrator session (dry-run)

## Start prompt (paste into a fresh Cursor/Codex Agent chat)

> You are the orchestrator of this repo (Loop Desk). Use the gated-build-loop skill in **run** mode
> (`.agents/skills/gated-build-loop/`). Read `AGENTS.md`, `.planning/STATE.md` and this file. Show me the
> state in five lines and the open decisions, then continue with **B01**. Never write product code; spawn
> plan/build/review via separate Agent chats or Task with pasted prompts (`templates/spawn-brief.md`).
> Hackathon mode: thin check, no evals. Duo: respect OWNERSHIP.md (Michael desk/.planning; David packages).

## State

- Merged: scaffold only (README, OWNERSHIP, AGENTS, skill port, dry-run planning, thin check)
- Built, not merged: —
- Running or waiting: —
- Budget: unrestricted for dry-run; at event use on-site credits wisely

## Open decisions (recommendation first)

1. Client-job concrete shape — **recommend:** wait until starter is plugged; else a static “deliverable” page behind `packages/shared` types.
2. Mazed primary vs backup — **recommend:** keep Imploa primary unless Mazed onboarding is trivial on-site.

## Next steps (in order)

1. Plan B01 (strong) → build contracts + keep check green (mid/fast)
2. After B01 contracts: parallel B02 (Michael) + B03 (David)
3. B04 wire → B05 polish → B06 only if time

## Worktrees

None yet. Create **outside** the repo, e.g. `~/wt/loop-desk/B01`.

## Pitfalls specific to this repo

- Do not invent `packages/starter` contents — plug from local Downloads/Coding.
- Do not publish the Origin draft repo name.
- Mirror skill under `.cursor/skills/gated-build-loop/` must stay identical to `.agents/skills/…`.
