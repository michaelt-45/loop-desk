import { words, type DecisionFocus } from "./decisions";
import type { StepRecord } from "./reviewFlow";

/** A concrete instruction ("green", "bigger", quoted words) is enough to settle another part without asking. */
const CONCRETE_WORD = words(
  "bigger|smaller|larger|größer|kleiner|bold|fett|shorter|kürzer|remove|entfern\\p{L}*|weg|green|grün|red|rot|blue|blau|white|weiß|black|schwarz|yellow|gelb|orange|light(er)?|hell(er)?|dark(er)?|dunkl?er",
);
const QUOTED = /[“"„'‘][^“”"„'‘’]{2,}[”"'’]/;

const ADD =
  /(?<![\p{L}])(?:add|füg\p{L}*|new|neue[nrsm]?|extra|zusätzlich\p{L}*)\s+(?:(?:a|an|the|ein|eine|einen|einem)\s+)?(\p{L}[\p{L}-]*(?:\s+[\p{L}-]+){0,3})/giu;
const TRAILING = /\s+(?:to|on|in|for|zu|auf|für|hinzu|dazu|rein)(?:\s.*)?$/iu;

const GENERIC = words("look|style|stil|design|colou?r|farbe|tone|ton|version|round|runde|feel|gefühl");

export type Ripple = {
  /** Other parts the note also changes; `settled` = no separate check needed */
  touched: { part: DecisionFocus; settled: boolean; wasApproved: boolean }[];
  /** A part none of the checks cover yet, added at the end */
  added: DecisionFocus | null;
};

function splitForOthers(note: string): string[] {
  const quotes: string[] = [];
  const masked = note.replace(/[“"„'‘][^“”"„'‘’]*[”"'’]/g, (q) => `\u0000${quotes.push(q) - 1}\u0000`);
  return masked
    .split(/[.;!?]|,|\b(?:and|und|also|auch)\b/i)
    .map((c) => c.replace(/\u0000(\d+)\u0000/g, (_, i) => quotes[Number(i)]).trim())
    .filter(Boolean);
}

/** Work out which other parts a note on `focus` affects, and whether it asks for something new. */
export function rippleOf(
  focus: DecisionFocus,
  note: string,
  parts: DecisionFocus[],
  records: Record<string, StepRecord>,
): Ripple {
  const clauses = splitForOthers(note);
  const touched: Ripple["touched"] = [];
  for (const part of parts) {
    if (part.id === focus.id || !part.keywords) continue;
    const hit = clauses.filter((c) => part.keywords!.test(c));
    if (hit.length === 0) continue;
    const wasApproved = records[part.id]?.answer?.kind === "ok" || Boolean(records[part.id]?.settledBy);
    touched.push({ part, settled: hit.some((c) => QUOTED.test(c) || CONCRETE_WORD.test(c)), wasApproved });
  }

  let added: DecisionFocus | null = null;
  const known = (t: string) =>
    parts.some((p) => p.keywords?.test(t) || p.subject.toLowerCase().includes(t.toLowerCase()));
  const thing = [...note.matchAll(ADD)]
    .map((m) => m[1].replace(TRAILING, "").trim())
    .find((t) => t.length >= 3 && !GENERIC.test(t.split(/\s/)[0]) && !known(t));
  if (thing) {
    const n = parts.filter((p) => p.added).length + 1;
    added = {
      id: `added-${n}`,
      added: true,
      subject: `New: ${thing}`,
      where: ["SPEICHE landing", "New part", thing],
      selector: ".hero-copy",
      tagPlacement: "none",
      question: `Is the new “${thing}” what you meant?`,
      changed: [`Added from your note on the ${focus.subject}: “${note}”`],
      checkBeforeAnswer: ["It is what you asked for", "It fits the rest of the page"],
      build: {
        plan: `New part from your note: ${thing}`,
        build: `Building “${thing}” on its own branch`,
        review: `Checking “${thing}” fits the page`,
      },
      role: { area: "New · from your feedback", reviewer: "Michael", branch: `loop/speiche-new-${n}` },
    };
  }
  return { touched, added };
}

/** Apply a ripple to the records: settle or carry the note into each touched part. */
export function applyRipple(
  ripple: Ripple,
  focus: DecisionFocus,
  note: string,
  records: Record<string, StepRecord>,
): Record<string, StepRecord> {
  const next = { ...records };
  for (const { part, settled, wasApproved } of ripple.touched) {
    const prev = next[part.id] ?? {};
    const from = { subject: focus.subject, note };
    if (settled) {
      next[part.id] = { ...prev, settledBy: from, carried: [...(prev.carried ?? []), from] };
    } else {
      next[part.id] = {
        ...prev,
        answer: wasApproved ? undefined : prev.answer,
        settledBy: undefined,
        carried: [...(prev.carried ?? []), from],
      };
    }
  }
  return next;
}
