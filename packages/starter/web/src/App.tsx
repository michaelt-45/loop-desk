import { useRef, useState } from "react";
import type { AgentEvent } from "../../shared/schemas";
import { requestJson, streamChat } from "./api";
import { ApprovalCard } from "./components/ApprovalCard";
import { ToolCallCard } from "./components/ToolCallCard";

type Item =
  | { kind: "user"; text: string }
  | { kind: "assistant"; text: string }
  | { kind: "event"; ev: AgentEvent };

const sessionId = crypto.randomUUID();

export function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [decided, setDecided] = useState<Set<string>>(new Set());
  const ac = useRef<AbortController | null>(null);

  const onEvent = (ev: AgentEvent) =>
    setItems((prev) => {
      if (ev.type === "text") {
        const last = prev[prev.length - 1];
        if (last?.kind === "assistant")
          return [...prev.slice(0, -1), { kind: "assistant", text: last.text + ev.delta }];
        return [...prev, { kind: "assistant", text: ev.delta }];
      }
      return [...prev, { kind: "event", ev }];
    });

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const message = input.trim();
    if (!message || busy) return;
    setInput("");
    setBusy(true);
    setItems((p) => [...p, { kind: "user", text: message }]);
    ac.current = new AbortController();
    try {
      await streamChat(sessionId, message, onEvent, ac.current.signal);
    } catch (err) {
      onEvent({ type: "error", message: String(err) });
    } finally {
      setBusy(false);
    }
  }

  async function decide(callId: string, approved: boolean) {
    setDecided((s) => new Set(s).add(callId));
    await requestJson("/api/approval", { callId, approved });
  }

  const results = new Map<string, Extract<AgentEvent, { type: "tool_result" }>>();
  for (const it of items)
    if (it.kind === "event" && it.ev.type === "tool_result") results.set(it.ev.callId, it.ev);

  return (
    <main>
      <h1>Hackathon Starter</h1>
      {items.map((it, i) => {
        if (it.kind === "user")
          return (
            <div key={i} className="msg user">
              › {it.text}
            </div>
          );
        if (it.kind === "assistant")
          return (
            <div key={i} className="msg">
              {it.text}
            </div>
          );
        const ev = it.ev;
        if (ev.type === "tool_call")
          return <ToolCallCard key={i} call={ev} result={results.get(ev.callId)} />;
        if (ev.type === "approval_request")
          return decided.has(ev.callId) ? null : (
            <ApprovalCard key={i} req={ev} onDecide={(ok) => decide(ev.callId, ok)} />
          );
        if (ev.type === "notice")
          return (
            <div key={i} className={`card ${ev.level === "info" ? "" : "warn"}`}>
              {ev.text}
            </div>
          );
        if (ev.type === "error")
          return (
            <div key={i} className="card bad">
              {ev.message}
            </div>
          );
        if (ev.type === "done")
          return (
            <div key={i} className="card">
              {ev.turns} Turns · {ev.tokensIn}/{ev.tokensOut} Tokens · {ev.costEur.toFixed(4)} €
            </div>
          );
        return null;
      })}
      <form onSubmit={send}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Nachricht …" />
        <button type="submit" disabled={busy}>
          Senden
        </button>
      </form>
    </main>
  );
}
