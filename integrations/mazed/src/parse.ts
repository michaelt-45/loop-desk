/**
 * Map free-form voice/text (or structured JSON) into ClientBrief fields.
 */

import {
  normalizeClientBrief,
  type ClientBrief,
} from "@loop-desk/shared";

export type MazedTranscriptInput = {
  /** Raw voice transcript or pasted brief text. */
  text?: string;
  /** Alias used by some Percept-style payloads. */
  transcript?: string;
  /** Optional structured fragment from an API. */
  brief?: Partial<ClientBrief> | Record<string, unknown>;
};

function asString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function asStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.map((v) => String(v)).filter((v) => v.trim());
}

/** Pull title / summary / acceptance from multiline text. */
export function fieldsFromTranscript(raw: string): {
  title: string;
  summary: string;
  acceptance: string[];
} {
  const lines = raw
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return {
      title: "Mazed voice brief",
      summary:
        "Client spoke a brief into Percept-1 — fill title and acceptance, then plan.",
      acceptance: [],
    };
  }

  const title = lines[0] ?? "Mazed voice brief";
  const summary =
    lines[1] ??
    "Imported from Mazed / Percept-1 transcript.";
  const acceptance = lines.length > 2 ? lines.slice(2) : [];
  return { title, summary, acceptance };
}

/**
 * Normalize any Mazed-shaped payload + transcript into a ClientBrief
 * with `source: "mazed"`.
 */
export function toClientBrief(input: MazedTranscriptInput): ClientBrief {
  const text = (input.text ?? input.transcript ?? "").trim();
  const fromText = fieldsFromTranscript(text);
  const brief = input.brief ?? {};

  const title =
    asString((brief as ClientBrief).title) ?? fromText.title;
  const summary =
    asString((brief as ClientBrief).summary) ?? fromText.summary;
  const acceptance =
    asStringArray((brief as ClientBrief).acceptance) ??
    fromText.acceptance;

  return normalizeClientBrief({
    id: asString((brief as ClientBrief).id),
    title,
    summary,
    acceptance,
    source: "mazed",
  });
}
