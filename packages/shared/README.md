# @loop-desk/shared

Minimal TypeScript contracts for Loop Desk.

## Core job types

`ClientBrief`, `BlockStatus`, `GateAnswer`, `JobStatus`, `ArtefactUrl`

Plus a deterministic stub planner:

```ts
import type { ClientBrief } from "@loop-desk/shared";
import { normalizeClientBrief, planBlocksFromBrief } from "@loop-desk/shared";

const brief = normalizeClientBrief({
  title: "Imploa Demo Landing",
  summary: "Clickable client artefact behind the Gate Workspace.",
  acceptanceText: "Desk shows blocks\nArtefact preview visible",
});
const blocks = planBlocksFromBrief(brief); // same brief → same plan
```

## Team collab (hackathon-thin)

Multi-user on **one project** — stub only (no auth / realtime):

| Export | Meaning |
|--------|---------|
| `TeamMember` / `TeamRole` (`Role`) | Person or agent + role |
| `ProjectMembership` | Member on a project |
| `ProjectWorkspace` | Shared project + members |
| `BlockAssignment` | `blockId` + `assigneeId` |
| `splitWorkAcrossTeam(blocks)` | Deterministic work split |
| `DEMO_TEAM_MEMBERS` / `DEMO_MEMBERSHIPS` | Fixture: Michael = owner (gates), David = builder (client-job) |

```ts
import { splitWorkAcrossTeam, DEMO_MEMBERSHIPS } from "@loop-desk/shared";

const split = splitWorkAcrossTeam(blocks, brief.title);
// split.assignments[].assigneeId → member-michael | member-david | agents
```

**David:** extend packages against these types; do not invent parallel shapes. See `.planning/loop/DAVID_HANDOFF.md`.
