import type { AgentEvent } from "../../../shared/schemas";

type Req = Extract<AgentEvent, { type: "approval_request" }>;

export function ApprovalCard({
  req,
  onDecide,
}: {
  req: Req;
  onDecide: (approved: boolean) => void;
}) {
  return (
    <div className="card warn">
      <strong>Freigabe nötig: {req.name}</strong>
      <pre>{JSON.stringify(req.input, null, 2)}</pre>
      <button type="button" onClick={() => onDecide(true)}>
        Freigeben
      </button>{" "}
      <button type="button" className="secondary" onClick={() => onDecide(false)}>
        Ablehnen
      </button>
    </div>
  );
}
