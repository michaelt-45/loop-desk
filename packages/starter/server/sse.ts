// SSE-Frames. ASCII-only JSON, damit Umlaute über Chunk-Grenzen hinweg heil bleiben.
export function sseEvent(payload: unknown): string {
  const json = JSON.stringify(payload).replace(
    /[\u007f-￿]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
  return `data: ${json}\n\n`;
}
