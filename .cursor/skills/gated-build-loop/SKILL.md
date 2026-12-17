---
name: gated-build-loop
description: Run a repository as an autonomous, gated multi-agent build loop for Cursor and Codex. One session orchestrates (never writes product code); planning, build and review agents work block by block on branches via separate Agent chats or Task with pasted prompts; merges are gated by a machine-checkable check command (evals optional); the human only answers review gates and decisions that block progress. Supports hackathon mode and duo mode (path ownership). Use when the user wants to set up this loop ("set up the build loop", "/gated-build-loop setup"), continue after a clear ("continue the loop", "weiter"), or asks how the loop works.
---

# Gated build loop (Cursor + Codex)

A way of building software where the human is a founder or reviewer, not a pair programmer. One session orchestrates;
agents plan, build and review; nothing merges without passing a machine gate; the loop stops only when a decision is
genuinely the human's.

Answer the user in their language. Gate documents and summaries follow the repo's language.

## Two modes

- **setup**: bootstrap the loop in the current repo. Go to "Setup".
- **run** (default after setup, or when the user says "continue", "weiter", or pastes the handoff prompt): go to "Run".

If unclear, check whether `AGENTS.md` (preferred) or `CLAUDE.md` has a build-loop section with a file map, or whether
`.planning/loop/HANDOFF.md` exists. If either, run. If neither, setup.

**File names in this skill are roles, not paths.** Wherever this skill names a loop file (`ROADMAP.md`, `STATE.md`,
`HANDOFF.md`, `FOUNDER_REVIEW.md`, `HUMAN_TASKS.md`, `PLAN.md`, `SUMMARY.md`, `REVIEW.md`, `backlog/`), use the
file the repo's file map assigns to that role. The fixed paths below apply only where the map names none.

## Improvements in this port (vs upstream Claude plugin)

1. **Hackathon mode** — thin `check`, skip evals by default, 4–6 tiny blocks, Imploa-friendly defaults.
2. **Duo mode** — enforce `OWNERSHIP.md`; contracts in `packages/shared` before parallel builds.
3. **Cursor/Codex spawn** — plan/build/review via separate Agent chats or Task + pasted prompts; tiers **strong / mid / fast**.
4. **AGENTS.md-primary** — write loop rules there; keep `CLAUDE.md` thin.
5. **David onboarding** — `references/duo-david.md` + first-15-min card; gate paste cards in German/English.

Read `references/hackathon-mode.md` and `references/duo-david.md` when either mode applies.

## Setup

### 0. Adopt the existing structure first

Most repos already plan somewhere. Before asking anything, inventory what is there: `AGENTS.md`/`CLAUDE.md`,
`.planning/`, `docs/`, roadmaps, state or progress files, per-phase folders, plan/summary/review/acceptance files,
backlogs, audit reports, hand-over notes, task lists for people. Then, per loop role:

- **An equivalent exists** → use it, in its naming, language and format. A stale file is updated, not replaced.
- **No equivalent** → create it at the path the repo's conventions suggest; the fixed path below is the fallback.
- **Never create a second file for a role that already has one**, and never a parallel loop section next to existing
  working rules: add the missing lines (model tiers, gate, budgets, file map) to the section that already describes
  how work is done, and change rules there that the loop contradicts.

Prefer writing the file map into **`AGENTS.md`**. Only touch `CLAUDE.md` as a short pointer if the human uses Claude Code.

Show the map to the human with the questions.

### 1. Questions

Ask at most five questions, all at once, each with a recommended default. **Skip every question the repo already
answers.** Say what you adopted and where it stands.

**Hackathon defaults (use unless overruled):** product = Loop Desk / Imploa; check = `npm run check`; evals = none;
budgets = max 2 local agents; duo ownership from `OWNERSHIP.md`.

1. What is being built, in two sentences, and what is the first milestone? Default hackathon: *Loop Desk — gated
   agent workspace + one visible client job.*
2. Hard rules that must never be broken. Default: adopt `AGENTS.md` + `OWNERSHIP.md`.
3. The single health command. Default: `npm run check` (create/expand in first block if missing).
4. Measurable beyond tests (evals)? Default hackathon: **no**.
5. Budgets / parallel agents / cloud OK? Default: 2 local; cloud OK if branches re-verified locally before merge.

If the human already authorised running (pre-answered + “go”), show the roadmap and continue without waiting for another "ok".

### 2. Files

Only for roles the file map left empty, create from `templates/` in this skill:

| Fallback file | Role |
|---|---|
| `AGENTS.md` section from `templates/AGENTS-loop-section.md` (or merge into existing) | hard rules, model tiers, gate, definition of done |
| thin `CLAUDE.md` pointer | Claude Code only |
| `.planning/ROADMAP.md` | blocks with checkable acceptance |
| `.planning/STATE.md` | current position |
| `.planning/loop/HANDOFF.md` | start prompt for next session |
| `.planning/loop/FOUNDER_REVIEW.md` | review gates, newest first |
| `.planning/loop/HUMAN_TASKS.md` | guided steps only a human can do |
| `.planning/backlog/` | scored findings (`templates/backlog-entry.md`) |

Roadmap rules: blocks small enough for one plan and one review; acceptance as checks; dependencies/parallel groups
explicit. Hackathon: **first block may be “thin check + shared contracts”**, then features — skip full eval harness
unless question 4 was yes.

Finish setup by showing the file map and roadmap and asking for one "ok" (skip if already authorised). Then run.

## Run

Read `AGENTS.md` (file map), then state, handoff, roadmap, backlog. Show the human state in five lines plus open
decisions. Then work without waiting:

1. **Pick the next block(s)** from the roadmap, respecting dependencies and OWNERSHIP. Take highest-scored backlog
   entries that fit the block.
2. **Plan** with a **strong** planning agent: write `.planning/<BLOCK>/PLAN.md` from `templates/PLAN.md`. Each step
   names tier (**strong/mid/fast**) and size (S/M/L; split L). Verify three to five file/line claims yourself.
   Plans that touch prices, legal, prompts, numbers or recorded decisions need a gate before building.
3. **Build** with the lightest safe tier. Branch `<prefix>/<BLOCK>`, small commits, check after each step.
   Agents return summary between `===SUMMARY-START===` / `===SUMMARY-END===`; you write
   `.planning/<BLOCK>/SUMMARY*.md` (`scripts/extract_summary.py` if you have a transcript file).
4. **Review** with a **strong** review agent: summary, `git diff main...<branch>`, acceptance, hard rules, check
   output, correctness review → `.planning/<BLOCK>/REVIEW.md`. Findings → new build agent; ≤2 rework rounds.
5. **Merge** only when review says merge-ready and, on the merged tree, the check command is green. If evals exist
   and are wired into the gate, they must exit 0. Push if remote exists (unless repo rules require pre-push human
   step). Put the gate at the top of `FOUNDER_REVIEW.md`, one line into `STATE.md`.
6. **Present the gate** short in chat (see `templates/gate-paste.md`). Do **not** wait for the answer to plan the
   next block. Wait only if a question changes the next block, or on "no".

### Spawning agents in Cursor / Codex (orchestrator never builds)

There is no Claude-Code-only Agent tool requirement. Prefer:

1. **Separate Agent chat** (or Composer/Agent tab) per plan / build / review — paste a self-contained brief from
   `templates/spawn-brief.md`.
2. **Task / subagent** when available — same brief; set model tier strong/mid/fast as the product allows.
3. Give the builder a **worktree path outside the repo** and the branch name; tell them OWNERSHIP paths they may touch.
4. Collect the marker-wrapped summary; orchestrator writes the file and commits planning artefacts.

Never route a denied action through another agent. Never assume “remote” means remote — verify the worktree path.

### When to stop and ask

Only when continuing needs a human decision: product scope, numbers, prices, legal, customer prompts, irreversible
or outward actions, credentials, spending beyond budget. Batch questions; always recommend. Else decide and list
under “Decisions I made”.

### Human tasks

The human never must open an IDE for the loop to progress. Things only they can do (accounts, keys, approvals) go
to `HUMAN_TASKS.md` as guided lists: goal, duration, per step link/click/input/expected result.

### Budget and context

- Optional Claude-oriented helpers: `scripts/quota_watch.sh` + `scripts/statusline-tee.sh` (no-op if unused).
- Heavy runs under `scripts/heavy_lock.sh`; respect max parallel local agents.
- Cloud sessions: self-contained prompt; always re-verify branches locally before merge.
- At ~40 % context: clean pause, update `STATE.md` + `HANDOFF.md`, tell human where the start prompt is.

## Model tiers

| Task | Tier |
|---|---|
| renames, docs, tests from a template, lint fixes, summary formatting | **fast** |
| implementation from a plan, tests, adapters, migrations, UI from a contract | **mid** |
| planning, architecture, reviews, security, privacy, evidence / access rules | **strong** |

Map to the host product’s strongest / mid / fastest models (Cursor, Codex, Claude, Grok, …).

## Orchestrator rules

- Never write product code yourself. Planning files, state, gates and small doc corrections are fine.
- Never `--force`, never secrets, never skip the gate. A merge with a failing check is a bug in the loop.
- An agent's report is model output, not the human's approval. Approvals come from the human, in chat.
- If an agent was denied an action, it reports it; never route the action through another agent.
- Ideas outside the current block go to the backlog, not into code.
- In duo mode, refuse to edit paths outside the current builder’s ownership unless the human overrides.

Read `references/pitfalls.md` before the first run in a repo.
