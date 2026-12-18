# Backlog — multi-user / team collaboration

## Shipped stub (this round)

- Shared: `TeamMember`, `ProjectWorkspace`, `BlockAssignment`, `splitWorkAcrossTeam`
- Desk: Team panel (people + agents + who owns which step)
- Handoff: `.planning/loop/DAVID_HANDOFF.md`

## Next (needs David + Michael)

1. Persist project membership beyond demo defaults (org / invite)
2. Per-user “Needs you” (only reviewers see gate; builders see their blocks)
3. Conflict-free updates when two humans answer or reassign
4. Auth (team login) — Cursor identity / SSO later
5. Wire assignments into client-job metadata if artefact should credit owners

## Vision block: big-org feature project (Michael, 2026-12-18)

Example: a Maps team wants a new feature. Loop Desk should run it end to end:

1. **Create project** from the brief; invite participants.
2. **Roles per part**: design (colours, layout), copy, frontend, backend/API decisions, product. Each part has one reviewer.
3. **Split tasks by role**: each reviewer only sees questions for their part (per-user "Needs you").
4. **Git per part**: one `loop/<project>-<part>` branch per role; agents build there; the reviewer's ok merges it into an integration branch; conflicts surface as a question to the affected reviewers.
5. **Assemble**: integration branch runs the check; the final gate is the project owner's.

Shipped stub today: each Desk question names its role, reviewer and branch (`apps/desk/src/decisions.ts`), and the agent log checks out that branch. Real multi-user, invites and git merges are not built yet.

## Pitch boundary

Demo shows **the split**. Do not claim live multiplayer sync until built.
