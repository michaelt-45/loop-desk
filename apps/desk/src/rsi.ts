import type { GateAnswer, GateAnswerKind } from "@loop-desk/shared";

const RSI_KEY = "loop-desk.rsi";

/** Recent working context — decays (capped). LSTM-style short-term memory. */
export type ShortTermTrace = {
  id: string;
  generation: number;
  kind: GateAnswerKind;
  text: string;
  at: string;
};

/** Stable taste — what the human keeps rewarding. */
export type Preference = {
  id: string;
  text: string;
  strength: number;
  at: string;
};

/** Stable failure memory — what went wrong before. */
export type PastProblem = {
  id: string;
  text: string;
  fromGate: GateAnswerKind;
  at: string;
};

export type RsiState = {
  /** How many self-improvement updates have been applied */
  generation: number;
  shortTerm: ShortTermTrace[];
  longTerm: {
    preferences: Preference[];
    problems: PastProblem[];
  };
};

function canUseStorage(): boolean {
  return typeof localStorage !== "undefined";
}

export function emptyRsi(): RsiState {
  return {
    generation: 0,
    shortTerm: [],
    longTerm: { preferences: [], problems: [] },
  };
}

export function loadRsi(): RsiState {
  if (!canUseStorage()) return emptyRsi();
  try {
    const raw = localStorage.getItem(RSI_KEY);
    if (!raw) return emptyRsi();
    const parsed = JSON.parse(raw) as Partial<RsiState>;
    if (typeof parsed?.generation !== "number") return emptyRsi();
    return {
      generation: parsed.generation,
      shortTerm: Array.isArray(parsed.shortTerm) ? parsed.shortTerm : [],
      longTerm: {
        preferences: Array.isArray(parsed.longTerm?.preferences)
          ? parsed.longTerm.preferences
          : [],
        problems: Array.isArray(parsed.longTerm?.problems)
          ? parsed.longTerm.problems
          : [],
      },
    };
  } catch {
    return emptyRsi();
  }
}

export function saveRsi(state: RsiState): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(RSI_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export function clearRsi(): void {
  if (!canUseStorage()) return;
  try {
    localStorage.removeItem(RSI_KEY);
  } catch {
    /* ignore */
  }
}

function bumpPreference(list: Preference[], text: string, at: string): Preference[] {
  const key = text.toLowerCase();
  const existing = list.find((p) => p.text.toLowerCase() === key);
  if (existing) {
    return list.map((p) =>
      p.id === existing.id
        ? { ...p, strength: Math.min(9, p.strength + 1), at }
        : p,
    );
  }
  return [
    { id: `pref-${Date.now()}`, text, strength: 1, at },
    ...list,
  ].slice(0, 10);
}

function rememberProblem(
  list: PastProblem[],
  text: string,
  fromGate: GateAnswerKind,
  at: string,
): PastProblem[] {
  const key = text.toLowerCase();
  if (list.some((p) => p.text.toLowerCase() === key)) return list;
  return [
    { id: `prob-${Date.now()}`, text, fromGate, at },
    ...list,
  ].slice(0, 12);
}

/**
 * RSI update (hackathon stub of LSTM-style memory):
 * - Short-term: last gate traces (working memory)
 * - Long-term preferences: reinforced by `ok` / fix intent in `ok, but`
 * - Long-term problems: written by `ok, but` / `no`
 *
 * Real model training / skill rewrite stays in backlog.
 */
export function learnFromGate(prev: RsiState, answer: GateAnswer): RsiState {
  const at = answer.at ?? new Date().toISOString();
  const note = answer.note?.trim();
  const generation = prev.generation + 1;

  const shortText =
    note ||
    (answer.kind === "ok"
      ? "Approved current slice"
      : answer.kind === "ok_but"
        ? "Approved with changes requested"
        : "Rejected current approach");

  const shortTerm: ShortTermTrace[] = [
    {
      id: `stm-${generation}-${Date.now()}`,
      generation,
      kind: answer.kind,
      text: shortText,
      at,
    },
    ...prev.shortTerm,
  ].slice(0, 8);

  let preferences = [...prev.longTerm.preferences];
  let problems = [...prev.longTerm.problems];

  if (answer.kind === "ok") {
    preferences = bumpPreference(
      preferences,
      note ? `Prefer: ${note}` : "Prefer shipping thin approved slices",
      at,
    );
  } else if (answer.kind === "ok_but") {
    problems = rememberProblem(
      problems,
      note ? `Partial miss: ${note}` : "Partial miss: needs a tighter prototype",
      "ok_but",
      at,
    );
    if (note) {
      preferences = bumpPreference(preferences, `When fixing: ${note}`, at);
    }
  } else if (answer.kind === "no") {
    problems = rememberProblem(
      problems,
      note ? `Failure: ${note}` : "Failure: approach rejected — re-plan",
      "no",
      at,
    );
  }

  return {
    generation,
    shortTerm,
    longTerm: { preferences, problems },
  };
}

/** Compact lines agents should “recall” on the next cycle. */
export function memoryHints(state: RsiState): string[] {
  const hints: string[] = [];
  for (const p of state.longTerm.preferences.slice(0, 2)) {
    hints.push(`LTM preference (×${p.strength}): ${p.text}`);
  }
  for (const p of state.longTerm.problems.slice(0, 2)) {
    hints.push(`LTM problem: ${p.text}`);
  }
  for (const t of state.shortTerm.slice(0, 2)) {
    hints.push(`STM gate ${t.kind}: ${t.text}`);
  }
  return hints;
}
