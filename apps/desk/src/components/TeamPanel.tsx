import type { BlockStatus, WorkSplit } from "@loop-desk/shared";
import { memberForAssignment } from "@loop-desk/shared";
import { blockStateLabel } from "../labels";

type Props = {
  split: WorkSplit;
  blocks: BlockStatus[];
};

const roleLabel: Record<string, string> = {
  owner: "Owner · decides gates",
  reviewer: "Reviewer · checkpoints",
  builder: "Builder · ships slices",
  viewer: "Viewer",
  agent: "Agent · does the work",
};

export function TeamPanel({ split, blocks }: Props) {
  const { project, assignments } = split;
  const humans = project.members.filter((m) => m.role !== "agent");
  const agents = project.members.filter((m) => m.role === "agent");

  return (
    <section className="panel panel--team" aria-labelledby="team-heading">
      <header className="panel__head">
        <div>
          <span className="panel__eyebrow">Team on this project</span>
          <h2 id="team-heading">{project.title}</h2>
        </div>
        <p>
          Several people and agents share one job. Work steps are split so
          nobody blocks everyone — humans decide, agents build.
        </p>
      </header>

      <div className="team__grid">
        <div>
          <h3 className="team__col-title">People</h3>
          <ul className="team__members">
            {humans.map((m) => (
              <li key={m.id}>
                <strong>{m.displayName}</strong>
                <span className="muted">{roleLabel[m.role] ?? m.role}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="team__col-title">Agents</h3>
          <ul className="team__members">
            {agents.map((m) => (
              <li key={m.id}>
                <strong>{m.displayName}</strong>
                <span className="muted">{roleLabel[m.role] ?? m.role}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h3 className="team__col-title">Who owns which step</h3>
      <ol className="team__assignments">
        {assignments.map((a) => {
          const block = blocks.find((b) => b.blockId === a.blockId);
          const member = memberForAssignment(split, a.blockId);
          if (!block || !member) return null;
          return (
            <li key={a.blockId}>
              <span className="team__block-id">{block.blockId}</span>
              <span className="team__goal">{block.goal ?? "Work step"}</span>
              <span className={`pill state-${block.state}`}>
                {blockStateLabel[block.state]}
              </span>
              <span className="team__owner">{member.displayName}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
