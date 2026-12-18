import type { ParticipantId } from "./chatFlow";
import { DECISIONS, type DecisionFocus } from "./decisions";

export type Assignee = ParticipantId | "bot";
export type MentionTarget = Assignee | "team";

export type Task = {
  id: string;
  title: string;
  /** Who does it; null = open for anyone on the team */
  doer: Assignee | null;
  status: "open" | "done" | "later";
  /** Set for re-check tasks: the part and the version that needs another look */
  partId?: string;
  version?: number;
  reason?: string;
  /** Chat message this task came from */
  source?: string;
};

const TARGETS: Record<string, MentionTarget> = {
  bot: "bot",
  team: "team",
  michael: "michael",
  david: "david",
  lena: "lena",
};

/** "@David is the button green?" → { target: "david", text: "is the button green?" } */
export function parseMention(text: string): { target: MentionTarget; text: string } | null {
  const m = text.trim().match(/^@(\w+)[:,]?\s*(.*)$/su);
  const target = m ? TARGETS[m[1].toLowerCase()] : undefined;
  return target ? { target, text: m![2].trim() } : null;
}

/** Turn a chat line into a short task title. */
export function taskTitle(text: string): string {
  const t = text
    .replace(/^(bitte|please|kannst du|can you|could you)\s+/iu, "")
    .replace(/\?+$/u, "")
    .trim();
  return t ? t[0].toUpperCase() + t.slice(1) : "Follow up";
}

/** The one change the demo bot really performs on the prototype. */
export function isBigHeadlineCommand(text: string): boolean {
  const target = /(headline|überschrift|titel|title|h1)/iu;
  const bigger = /(bigger|larger|größer|groesser|grösser|vergrößer\p{L}*|increase)/iu;
  return target.test(text) && bigger.test(text) && !/\b(nicht|not|don't|kein)\b/iu.test(text);
}

/** Which approvals a bigger headline touches, and why. Everything else stays valid. */
export const BIG_HEADLINE_IMPACT: { reopen: Record<string, string>; keep: Record<string, string> } = {
  reopen: {
    headline: "Font size changed (32 → 44 px)",
    hero: "A bigger title can push the button off the first mobile screen",
  },
  keep: {
    "book-button": "Label unchanged",
    "booking-confirmation": "Message and behaviour unchanged",
  },
};

const kw = (id: string) => DECISIONS.find((d) => d.id === id)?.keywords;

/** Four checks on the same website prototype, each with one owner. */
export function websiteChecks(): DecisionFocus[] {
  const base = (
    id: string,
    owner: ParticipantId,
    reviewer: string,
    area: string,
    subject: string,
    question: string,
    check: string,
  ): DecisionFocus => ({
    id,
    owner,
    preview: "prototype",
    subject,
    where: ["Prototype", subject],
    selector: "",
    tagPlacement: "none",
    question,
    changed: [],
    checkBeforeAnswer: [check],
    build: { plan: subject, build: `Building the ${subject.toLowerCase()}`, review: `Checking the ${subject.toLowerCase()}` },
    role: { area, reviewer, branch: `loop/prototype-${id}` },
    keywords: kw(id),
  });
  return [
    base("headline", "michael", "Michael", "Copy · readability", "Headline", "Is the headline easy to read?", "Readable at a glance on a phone"),
    base("hero", "lena", "Lena", "Design · mobile layout", "First screen", "Do title and button still fit the first mobile screen?", "Title and button visible without scrolling"),
    base("book-button", "david", "David", "Frontend · button", "Button label", "Is the button label right?", "The label says what happens on click"),
    base("booking-confirmation", "david", "David", "Product · after the click", "Confirmation", "Is the message after the click right?", "Click the button in the preview — the right message appears"),
  ];
}

/** Outline one part inside the prototype HTML. The confirmation stays hidden until the button is clicked. */
export function highlightPart(html: string, partId: string | undefined): string {
  if (!partId) return html;
  const clickFirst =
    partId === "booking-confirmation" ? `[data-part="book-button"]{outline:2px dashed #f5b83d;outline-offset:5px}` : "";
  return html.replace(
    "</style>",
    `[data-part="${partId}"]{outline:3px solid #f5b83d;outline-offset:6px;border-radius:8px}${clickFirst}</style>`,
  );
}
