# Handoff for David — team collab + packages

**Authoritative inbox (check regularly):** Project Library  
`docs/david/README.md` → `docs/david/inbox.md`  
(abs: `/cursor/stores/bc-11e1cb91-1dac-42a6-9c38-59c3a5cb4937/docs/david/`)

Michael’s Desk PR already landed **contracts-first stubs** in `@loop-desk/shared`. Confirm and own deeper package work via that inbox — this repo file is a mirror.

## Already in shared (do not reinvent)

| Export | Purpose |
|--------|---------|
| `TeamMember`, `TeamRole` / `Role` | Humans + agents |
| `ProjectMembership` | Member ↔ project + role |
| `ProjectWorkspace` | Shared project container |
| `BlockAssignment` | `blockId` + `assigneeId` |
| `splitWorkAcrossTeam(blocks)` | Deterministic stub split |
| `DEMO_TEAM_MEMBERS` / `DEMO_MEMBERSHIPS` | Michael = gate owner, David = client-job builder |

Desk shows a thin **Team** panel. Stay out of `apps/desk` UI polish unless asked.

## What David should pick up

1. Confirm contracts: `ok` / `ok, but …`
2. Optional thin: surface assignment / “built by” on client-job if useful — keep SPEICHE happy path
3. Out of scope today: login, WebSockets, live cursors (see `.planning/backlog/team-collab.md`)

## Ownership

- David: `packages/*` (agreed shared edits), `integrations/mazed`
- Michael: `apps/desk`, `.planning`

## Demo line

“Michael + David + agents on one project — steps are split; humans only answer gates.”
