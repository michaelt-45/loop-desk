# @loop-desk/shared

Minimal TypeScript contracts for Loop Desk: `ClientBrief`, `BlockStatus`, `GateAnswer`, `JobStatus`, `ArtefactUrl`.

Also exports a deterministic stub planner:

```ts
import type { ClientBrief, JobStatus } from "@loop-desk/shared";
import { normalizeClientBrief, planBlocksFromBrief } from "@loop-desk/shared";

const brief = normalizeClientBrief({
  title: "Imploa Demo Landing",
  summary: "Clickable client artefact behind the Gate Workspace.",
  acceptanceText: "Desk shows blocks\nArtefact preview visible",
});
const blocks = planBlocksFromBrief(brief); // same brief → same plan
```
