import type { TimelineRunStatus } from "./timeline";

/** One interview question, anchored to a concrete element of the SPEICHE deliverable. */
export type DecisionFocus = {
  id: string;
  /** The exact thing under review, in plain words */
  subject: string;
  /** Page › section › element */
  where: string[];
  /** CSS selector inside the bundled SPEICHE page */
  selector: string;
  /** Where the in-preview tag sits relative to the element */
  tagPlacement: "above" | "below" | "none";
  question: string;
  changed: string[];
  checkBeforeAnswer: string[];
  build: { plan: string; build: string; review: string };
  /** Which part of the job this is, who reviews it, and where it is built */
  role: { area: string; reviewer: string; branch: string };
  /** Click the Book button in the preview first so the element is visible */
  needsBookingClick?: boolean;
  /** Words in a note that mean "this part is affected too" */
  keywords?: RegExp;
  /** Added during review from a note that asked for something new */
  added?: boolean;
  /** What the preview shows: the bundled SPEICHE example (default) or this task's own prototype */
  preview?: "speiche" | "prototype";
  /** Participant id of the person who checks this part */
  owner?: string;
};

/** Whole-word, case-insensitive match that also treats umlauts as letters. */
export function words(alternatives: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\d])(?:${alternatives})(?![\\p{L}\\d])`, "iu");
}

export const DECISIONS: DecisionFocus[] = [
  {
    id: "hero",
    keywords: words("hero|first screen|erste[rn]? (screen|bildschirm)|backdrop|background|hintergrund|layout"),
    role: { area: "Design · layout & colours", reviewer: "Michael", branch: "loop/speiche-hero" },
    subject: "First screen (hero)",
    where: ["SPEICHE landing", "First screen", "Brand · headline · button"],
    selector: ".hero-copy",
    tagPlacement: "none",
    question: "Is this the right first screen for SPEICHE?",
    changed: [
      "Dark workshop look with a slow spoked-wheel backdrop",
      "Only brand, headline and one button above the fold",
    ],
    checkBeforeAnswer: [
      "You read “SPEICHE” and the headline at a glance",
      "It feels like a Vienna bike workshop, not a template",
      "There is exactly one thing to click",
    ],
    build: {
      plan: "Scope the hero: brand, headline, one call to action",
      build: "Laying out SPEICHE hero copy over the wheel backdrop",
      review: "Checking the hero reads inside the short Desk preview",
    },
  },
  {
    id: "book-button",
    keywords: words("button|knopf|cta|book(ing)? button|buchen|call to action"),
    role: { area: "Frontend · button", reviewer: "David", branch: "loop/speiche-book-cta" },
    subject: "“Book a test ride” button",
    where: ["SPEICHE landing", "Hero", "Book a test ride button"],
    selector: "#book-ride",
    tagPlacement: "above",
    question: "Is the “Book a test ride” button clear enough to click?",
    changed: [
      "Bigger tap target with an arrow",
      "Stays above the fold, even in the short Desk preview",
    ],
    checkBeforeAnswer: [
      "Visible without scrolling",
      "The label says what happens on click",
      "It stands out from the dark hero",
    ],
    build: {
      plan: "Next slice: make the Book button the obvious action",
      build: "Restyling #book-ride: size, arrow, contrast",
      review: "Checking the button stays above the fold at 280px height",
    },
  },
  {
    id: "booking-confirmation",
    keywords: words("confirm(ation)?|bestätigung|after (the )?click|nach dem klick|message|nachricht|slot|termin"),
    role: { area: "Product · booking flow", reviewer: "Michael", branch: "loop/speiche-booking" },
    subject: "Booking confirmation message",
    where: ["SPEICHE landing", "Hero", "Message after clicking Book"],
    selector: "#book-note",
    tagPlacement: "below",
    needsBookingClick: true,
    question: "After clicking, does the confirmation feel right?",
    changed: [
      "Click confirms in place — no form, no new page",
      "Names the Neubau workshop and a morning slot",
    ],
    checkBeforeAnswer: [
      "Appears right under the button",
      "The tone fits the brand",
      "No prices or promises that would need your sign-off",
    ],
    build: {
      plan: "Next slice: confirm a booking without leaving the hero",
      build: "Wiring #book-ride click → in-place #book-note",
      review: "Clicking through the booking in the preview",
    },
  },
  {
    id: "headline",
    keywords: words("headline|title|überschrift|titel|h1|slogan"),
    role: { area: "Copy · customer-facing text", reviewer: "Michael", branch: "loop/speiche-headline" },
    subject: "Headline text",
    where: ["SPEICHE landing", "Hero", "Headline"],
    selector: "h1",
    tagPlacement: "above",
    question: "Keep the headline “Bikes that carry the day.”?",
    changed: [
      "Short, everyday-rider tone",
      "Display type sized to fit the preview",
    ],
    checkBeforeAnswer: [
      "Readable at preview size",
      "Matches the tone of the brief",
      "Customer-facing copy: only ship it if you approve the words",
    ],
    build: {
      plan: "Next slice: tighten the headline copy and size",
      build: "Tuning h1 size and line breaks for the preview",
      review: "Checking the headline fits on two lines",
    },
  },
];

export type MarkMode = "intro" | "build" | "decide" | "blocked";

export function markModeFor(
  planned: boolean,
  status: TimelineRunStatus,
): MarkMode {
  if (!planned) return "intro";
  if (status === "running") return "build";
  if (status === "blocked") return "blocked";
  return "decide";
}
