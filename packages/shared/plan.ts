/**
 * Deterministic stub planner: ClientBrief → BlockStatus[].
 * Looks like agents planned the job; same brief text always yields the same plan.
 */

import type { BlockState, BlockStatus, ClientBrief } from "./types.ts";

/** Simple stable hash for deterministic ordering / state picks. */
export function briefSeed(brief: ClientBrief): number {
  const raw = [
    brief.id,
    brief.title,
    brief.summary,
    ...(brief.acceptance ?? []),
  ].join("\n");
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function slugId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24);
  return slug || "brief";
}

const ROLE_OWNERS = ["Plan agent", "Build agent", "Review agent", "Michael", "David"] as const;

/**
 * Build a BlockStatus roadmap from a ClientBrief.
 * Pure + deterministic: identical brief → identical blockIds, goals, owners, states
 * (timestamps use `now` so callers can freeze time in tests).
 */
export function planBlocksFromBrief(
  brief: ClientBrief,
  now: Date = new Date(),
): BlockStatus[] {
  const seed = briefSeed(brief);
  const iso = now.toISOString();
  const acceptance = (brief.acceptance ?? []).map((a) => a.trim()).filter(Boolean);

  const goals: string[] = [
    `Plan loop from “${brief.title.trim() || "untitled brief"}”`,
    ...acceptance.slice(0, 3).map((item) => `Ship: ${item}`),
  ];

  if (goals.length < 3) {
    goals.push("Wire desk ↔ client artefact");
  }
  if (goals.length < 4) {
    goals.push("Human gate: ok / ok, but / no");
  }
  goals.push("Review + surface artefact preview");

  const capped = goals.slice(0, 6);
  const activeIndex = capped.length <= 2 ? 0 : 1 + (seed % Math.max(1, capped.length - 2));

  return capped.map((goal, i): BlockStatus => {
    const n = String(i + 1).padStart(2, "0");
    let state: BlockState;
    if (i < activeIndex) state = "done";
    else if (i === activeIndex) state = "in_progress";
    else if (i === activeIndex + 1 && (seed & 1) === 1) state = "review";
    else state = "pending";

    const owner = ROLE_OWNERS[(seed + i * 3) % ROLE_OWNERS.length];

    return {
      blockId: `B${n}`,
      state,
      owner,
      updatedAt: iso,
      goal,
    };
  });
}

/** Normalize pasted / edited brief fields into a ClientBrief. */
export function normalizeClientBrief(input: {
  id?: string;
  title: string;
  summary: string;
  acceptanceText?: string;
  acceptance?: string[];
  source?: ClientBrief["source"];
}): ClientBrief {
  const title = input.title.trim() || "Untitled client brief";
  const summary = input.summary.trim();
  const acceptance =
    input.acceptance?.map((a) => a.trim()).filter(Boolean) ??
    (input.acceptanceText ?? "")
      .split(/\n|;/)
      .map((a) => a.trim())
      .filter(Boolean);

  const id =
    input.id?.trim() ||
    `brief-${slugId(title)}-${(briefSeed({
      id: "",
      title,
      summary,
      acceptance,
    }) % 10000)
      .toString()
      .padStart(4, "0")}`;

  return {
    id,
    title,
    summary: summary || "No summary yet — agents will plan from title and acceptance.",
    acceptance,
    source: input.source ?? "manual",
  };
}
