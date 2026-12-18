# Codex reviews 2026-12-18 — what is done, what is parked

Sources: `Loop-Desk-Review.md` (full product review) and `Loop-Desk-Hackathon-Backlog.md` (today's backlog), both by Codex, uploaded by Michael. Implemented in PR #26 unless marked open.

## Hackathon backlog

| Item | Status |
|------|--------|
| P0.1 mentions separate from checks, no auto-approval | Done (Desk) |
| P0.2 four criteria + impact table in `packages/shared` | Open — David. Desk has its own table in `apps/desk/src/changeFlow.ts` for now |
| P0.3 `@Bot` bigger headline → V1/V2, two checks reopen | Done (Desk) |
| P0.4 sample data for solo / duo / split review | Open — David |
| P0.5 "As task", person switch, My / Team / Later | Done (Desk) |
| P0.6 second person runs the failure cases | Open — David |
| P1 remembered rule applied to next draft | Open |
| P1 local Markdown file as task source | Open |
| P2 public repo doc read-only | Open |
| Unknown impact → manual pick of affected parts | Open (unknown `@Bot` asks become a task for Bot) |
| Editable task title before adding | Open |

## Product review — stages

| Stage | Status |
|-------|--------|
| 1 Reliable demo: sim label, safe drafts, scoped shortcuts, clean reset, clear preview | Done (chat + board) |
| 2 Real solo task: own criteria, saved state, reopen | Partly: chat saved per browser with revision + tab conflict banner; process tasks checked against own answers. Open: stable criterion IDs in `packages/shared/plan.ts` (David), unassigned-criteria step before start, result as text/link |
| 3 Two people: shared service, identity, membership, pool, conflicts | Open |
| 4 Split responsibility: areas, multiple reviewers, dependencies, deputies, guest view | Open (owner-only decide is in the demo, locally) |
| 5 Real agent run + one integration | Open |

## Other review points still open

- `persist.ts` (board): per-project state with schema; board answers still a flat list.
- Mazed import: distinguish "service down" / "interpreted locally" / "imported"; stale response must not overwrite.
- Memory: "Remember as rule" with source and scope instead of implicit preferences.
- README for new users first, jury material under `docs/`; Desk port configurable in `scripts/demo.mjs`.
- Tests: state-transition tests for `reviewFlow.ts` / `changeFlow.ts` and a few browser flows in `npm run check`.
