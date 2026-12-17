import type { AgentEvent } from "../../../shared/schemas";

type Call = Extract<AgentEvent, { type: "tool_call" }>;
type Result = Extract<AgentEvent, { type: "tool_result" }> | undefined;

export function ToolCallCard({ call, result }: { call: Call; result?: Result }) {
  return (
    <div className={`card ${result && !result.ok ? "bad" : ""}`}>
      <strong>{call.name}</strong>{" "}
      <span style={{ color: "var(--muted)" }}>
        {result ? `${result.ok ? "ok" : "Fehler"} · ${result.durationMs} ms` : "läuft …"}
      </span>
      <pre>{JSON.stringify(call.input, null, 2)}</pre>
      {result && <pre>{result.output}</pre>}
    </div>
  );
}
