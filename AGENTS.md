# AGENTS.md — Loop Desk

Primary rules for **Cursor** and **Codex**. `CLAUDE.md` is a thin pointer for Claude Code.

## Product

**Loop Desk** (Imploa track): browser workspace where humans only answer gates; agents plan/build/review a client job in small blocks. Duo: Michael + David.

## Hard rules (never break)

1. Orchestrator never writes product code — only plans, state, gates, small doc fixes.
2. Respect [`OWNERSHIP.md`](./OWNERSHIP.md): Michael = `apps/desk` + `.planning`; David = `packages/*` (except shared contracts) + `integrations/mazed`.
3. Contracts in `packages/shared/` before parallel work.
4. No secrets in code, logs, tests, commits. Only `.env` (git-ignored).
5. Ideas outside the current block → `.planning/backlog/`, not into code.
6. No numbers, prices, legal texts or customer-facing prompts without human approval.
7. Never `--force`, never skip the gate. Merge only with green `npm run check`.
8. Worktrees **outside** the repo (not under `.cursor/worktrees` or `.claude/worktrees` inside the tree).

## Build loop

Use skill **gated-build-loop** (`.agents/skills/gated-build-loop/`, mirrored at `.cursor/skills/gated-build-loop/`).

**File map (role → path):**

| Role | Path |
|------|------|
| roadmap | `.planning/ROADMAP.md` |
| state | `.planning/STATE.md` |
| handoff | `.planning/loop/HANDOFF.md` |
| founder gates | `.planning/loop/FOUNDER_REVIEW.md` |
| human tasks | `.planning/loop/HUMAN_TASKS.md` |
| backlog | `.planning/backlog/` |
| block folder | `.planning/<BLOCK>/` with `PLAN.md`, `SUMMARY.md`, `REVIEW.md` |

**Modes:** `setup` if no loop section / no HANDOFF; else `run`. Hackathon defaults already applied (Imploa, thin check, no evals).

**Orchestrator:** one session; spawns plan/build/review via **separate Agent chats** or **Task** with pasted prompts from the skill; never builds product code itself; keeps STATE + HANDOFF current.

**Model tiers (Cursor / Codex — not Claude names):**

| Task | Tier |
|------|------|
| renames, docs, template tests, lint fixes, summary formatting | **fast** |
| implementation from a plan, adapters, UI from a contract | **mid** |
| planning, architecture, reviews, security, privacy, evidence | **strong** |

**Commits / push:** builders commit small on `loop/<BLOCK>` (or `m/` / `d/` per OWNERSHIP). After merge-ready review + green check on merged tree → merge to `main` and push. Hackathon: **no eval gate** until an eval block exists.

**Non-blocking gates:** present the gate in chat; do **not** wait to plan the next block. Wait only if a question changes the next block, or on `no`. Answers: `ok` / `ok, but <point>: <change>` / `no: <reason>`.

**Stop only for human decisions:** scope, numbers, prices, legal, credentials, irreversible/outward actions, budget. Everything else: decide and list under “Decisions I made”.

**Budgets (defaults):** pause heavy new work if quota is tight; max 2 local agents; at ~40% context → clean pause, update STATE + HANDOFF, paste start prompt from HANDOFF.

## Duo mode

- Michael = orchestrator session + `apps/desk`
- David = own Agent (Cursor or Codex) **only** in his ownership paths
- Both read `FOUNDER_REVIEW.md` / status; Michael answers product gates unless agreed otherwise
- Shared status every ~45 min: `Block | Owner | Status | Blocker`

## Hackathon mode (6h)

- Blocks 30–60 min; acceptance = clickable/checkable
- Gate = `npm run check` only (no evals unless product needs them)
- Setup: ≤5 questions; prefer defaults; ROADMAP 4–6 blocks
- Demo freeze ~17:15: happy path + fail-graceful only

## Definition of done (per block)

1. Must-requirements done; acceptance checkable
2. `npm run check` green; new logic covered (smoke/error path as needed)
3. UI golden path clicked (phone width if UI)
4. STATE + docs updated; gate filed in FOUNDER_REVIEW
