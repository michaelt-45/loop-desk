# Handoff to the next orchestrator session (<date>)

## Start prompt (paste this after /clear or into a fresh Cursor/Codex Agent chat)

> You are the orchestrator of this repo. Use the gated-build-loop skill in run mode. Read `AGENTS.md`,
> `.planning/STATE.md` and this file, show me the state in five lines and the open decisions, then continue.
> Never write product code; spawn plan/build/review via separate Agent chats or Task with pasted prompts.

## State
- Merged: <blocks, commit>
- Built, not merged: <branch, commit, summary path, what is missing>
- Running or waiting: <agents, cloud sessions, with what they were asked>
- Budget: <usage, reset time, thresholds>

## Open decisions (recommendation first)

## Next steps (in order, with parallel groups)

## Worktrees (paths, branch)

## Pitfalls specific to this repo
