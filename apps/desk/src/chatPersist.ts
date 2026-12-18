const KEY = "loopdesk.chat";
const SCHEMA = 1;

export type SavedChat<T> = { schema: number; rev: number; savedAt: string; state: T };

export type SaveResult = { kind: "saved"; rev: number } | { kind: "conflict" } | { kind: "failed" };

function readRaw(): SavedChat<unknown> | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedChat<unknown>;
    if (parsed?.schema !== SCHEMA || typeof parsed.rev !== "number" || !parsed.state) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function loadChat<T>(isValid: (s: unknown) => s is T): SavedChat<T> | null {
  const saved = readRaw();
  return saved && isValid(saved.state) ? (saved as SavedChat<T>) : null;
}

/** Saves only if nobody else (another tab) wrote since `expectedRev`, then reads back to confirm. */
export function saveChat<T>(state: T, expectedRev: number): SaveResult {
  const current = readRaw();
  if ((current?.rev ?? 0) !== expectedRev) return { kind: "conflict" };
  const next: SavedChat<T> = { schema: SCHEMA, rev: expectedRev + 1, savedAt: new Date().toISOString(), state };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    return readRaw()?.rev === next.rev ? { kind: "saved", rev: next.rev } : { kind: "failed" };
  } catch {
    return { kind: "failed" };
  }
}

export function clearChat(expectedRev: number): SaveResult {
  const current = readRaw();
  if ((current?.rev ?? 0) !== expectedRev) return { kind: "conflict" };
  try {
    window.localStorage.removeItem(KEY);
    return { kind: "saved", rev: 0 };
  } catch {
    return { kind: "failed" };
  }
}

/** Fires when another tab changes the saved chat. */
export function onOtherTabChange(handler: (rev: number) => void): () => void {
  function listener(e: StorageEvent) {
    if (e.key !== KEY) return;
    let rev = 0;
    try {
      rev = e.newValue ? (JSON.parse(e.newValue) as SavedChat<unknown>).rev ?? 0 : 0;
    } catch {
      rev = -1;
    }
    handler(rev);
  }
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}
