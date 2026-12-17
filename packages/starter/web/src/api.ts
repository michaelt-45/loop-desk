import type { AgentEvent } from "../../shared/schemas";

const pinHeader = (): Record<string, string> => {
  const pin = new URLSearchParams(location.search).get("pin");
  return pin ? { "x-demo-pin": pin } : {};
};

export async function requestJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json", ...pinHeader() },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

// Liest den SSE-Stream; jede Zeile "data: {...}" ist ein AgentEvent.
export async function streamChat(
  sessionId: string,
  message: string,
  onEvent: (e: AgentEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", ...pinHeader() },
    body: JSON.stringify({ sessionId, message }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(`/api/chat: HTTP ${res.status}`);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let i = buf.indexOf("\n\n");
    while (i >= 0) {
      const frame = buf.slice(0, i);
      buf = buf.slice(i + 2);
      if (frame.startsWith("data: ")) onEvent(JSON.parse(frame.slice(6)) as AgentEvent);
      i = buf.indexOf("\n\n");
    }
  }
}
