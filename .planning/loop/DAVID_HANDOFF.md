# Handoff for David — team collab + packages

Michael added **shared contracts** for multi-user / team split. Please confirm and own the package-side follow-through.

## Contracts (both — already in `packages/shared`)

| Export | Purpose |
|--------|---------|
| `TeamMember`, `TeamRole` | Humans + agents on one project |
| `ProjectWorkspace` | Shared project container |
| `BlockAssignment`, `WorkSplit` | Who owns which block |
| `splitWorkAcrossTeam(blocks)` | Deterministic stub split from roadmap |

Desk shows a **Team** panel from these types. Do **not** invent parallel shapes — extend these.

## What David should pick up

1. **Confirm contracts** (one chat reply: ok / ok, but …).
2. **Client-job / starter (optional thin):** surface `owner` / assignment metadata if the artefact needs “built by” credits — keep SPEICHE demo intact.
3. **Future (backlog, not this demo):** realtime sync, auth, org RAG — see `.planning/backlog/rsi-memory-tools.md` and `.planning/backlog/team-collab.md`.

## Ownership reminder

- David: `packages/*` (except agreed shared edits), `integrations/mazed`
- Michael: `apps/desk`, `.planning`
- Shared: agree in `packages/shared` first

## Demo story for jury

“Michael + David + agents on one project — steps are split; humans only answer gates.”
