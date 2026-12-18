import { DEMO_TEAM_MEMBERS } from "@loop-desk/shared";

export type ParticipantId = "michael" | "david" | "lena";

export type Participant = {
  id: ParticipantId;
  name: string;
  role: string;
  color: string;
  /** Not in the shared roster — desk-only teammate for the multi-role demo */
  demoOnly?: boolean;
};

const rosterName = (handle: string, fallback: string) =>
  DEMO_TEAM_MEMBERS.find((m) => m.handle === handle)?.displayName ?? fallback;

export const PARTICIPANTS: Participant[] = [
  { id: "michael", name: rosterName("michael", "Michael"), role: "Product & copy", color: "#0b5f52" },
  { id: "david", name: rosterName("david", "David"), role: "Engineering", color: "#3157c8" },
  { id: "lena", name: "Lena", role: "Design", color: "#b4531a", demoOnly: true },
];

export const participant = (id: ParticipantId) =>
  PARTICIPANTS.find((p) => p.id === id) ?? PARTICIPANTS[0];

export type TaskKind = "website" | "process";

export type ClarifyQuestion = {
  id: string;
  owner: ParticipantId;
  topic: string;
  text: string;
  options: string[];
  /** What the owner answers when a teammate (not you) handles it */
  teammateAnswer: string;
  /** Opinions the other participants give when the question is escalated */
  opinions: Partial<Record<ParticipantId, string>>;
  /** Set when a person, not the AI, raised the question */
  askedBy?: ParticipantId;
};

export function detectKind(task: string): TaskKind {
  return /process|prozess|onboarding|workflow|ablauf|approval|freigabe/i.test(task)
    ? "process"
    : "website";
}

const WEBSITE_QUESTIONS: ClarifyQuestion[] = [
  {
    id: "goal",
    owner: "michael",
    topic: "Goal",
    text: "What should a visitor do first?",
    options: ["Book a test ride", "Get in touch", "Buy online"],
    teammateAnswer: "Book a test ride",
    opinions: {
      david: "Booking is easiest to build well today.",
      lena: "One clear button — booking.",
    },
  },
  {
    id: "look",
    owner: "lena",
    topic: "Design",
    text: "Which look fits the brand?",
    options: ["Dark workshop", "Light & minimal", "Bold colour"],
    teammateAnswer: "Dark workshop",
    opinions: {
      michael: "Dark feels like the workshop — I like it.",
      david: "Light is easier to read on phones.",
    },
  },
  {
    id: "tone",
    owner: "michael",
    topic: "Copy",
    text: "Which tone for the headline?",
    options: ["Short & warm", "Technical", "Playful"],
    teammateAnswer: "Short & warm",
    opinions: {
      lena: "Short and warm fits the dark look.",
      david: "Short — it has to fit the phone screen.",
    },
  },
  {
    id: "after",
    owner: "david",
    topic: "Engineering",
    text: "What happens after the click?",
    options: ["Confirm on the page", "Email the shop", "Calendar link"],
    teammateAnswer: "Confirm on the page",
    opinions: {
      michael: "Confirm on the page for now, email later.",
      lena: "In place, so nobody leaves the page.",
    },
  },
];

const PROCESS_QUESTIONS: ClarifyQuestion[] = [
  {
    id: "starter",
    owner: "michael",
    topic: "Scope",
    text: "Who starts the process?",
    options: ["The new hire", "Their manager", "HR"],
    teammateAnswer: "Their manager",
    opinions: {
      david: "Manager — they know the start date first.",
      lena: "Manager, then HR takes over.",
    },
  },
  {
    id: "progress",
    owner: "lena",
    topic: "Design",
    text: "How should people see their progress?",
    options: ["Checklist", "Timeline", "Board"],
    teammateAnswer: "Checklist",
    opinions: {
      michael: "Checklist — simplest for week one.",
      david: "Timeline shows who is blocked.",
    },
  },
  {
    id: "tools",
    owner: "david",
    topic: "Engineering",
    text: "Which tools must it connect to?",
    options: ["Email only", "Slack", "HR system"],
    teammateAnswer: "Slack",
    opinions: {
      michael: "Slack — that's where people are.",
      lena: "Slack reminders, email as backup.",
    },
  },
  {
    id: "done",
    owner: "michael",
    topic: "Done when",
    text: "When is onboarding done?",
    options: ["First week complete", "Laptop + accounts ready", "Manager sign-off"],
    teammateAnswer: "Manager sign-off",
    opinions: {
      david: "Accounts ready is measurable.",
      lena: "Manager sign-off — a clear finish.",
    },
  },
];

export function questionsFor(kind: TaskKind): ClarifyQuestion[] {
  return kind === "process" ? PROCESS_QUESTIONS : WEBSITE_QUESTIONS;
}

export function brainstormLines(task: string, kind: TaskKind): string[] {
  const short = task.length > 70 ? `${task.slice(0, 70)}…` : task;
  return kind === "process"
    ? [
        `Reading the task: “${short}”`,
        "Looks like a process, not a page — I'll sketch the steps first",
        "Idea: one owner per step, so nobody waits without knowing",
        "Idea: show progress where people already work",
        "Open points: who starts it, how progress shows, tools, what 'done' means",
      ]
    : [
        `Reading the task: “${short}”`,
        "Looks like a landing page — one screen, one clear action",
        "Idea: brand + headline + one button above the fold",
        "Idea: confirm the action in place, no extra pages",
        "Open points: the first action, the look, the tone, what happens after the click",
      ];
}

/** What the (simulated) teammates add while the AI brainstorms. */
export function teamIdeas(kind: TaskKind): { who: ParticipantId; text: string }[] {
  return kind === "process"
    ? [
        { who: "david", text: "A checklist the new person ticks off, so nobody has to chase them" },
        { who: "lena", text: "Show who is responsible right next to each step" },
      ]
    : [
        { who: "david", text: "Keep the booking to one tap — no form on the first screen" },
        { who: "lena", text: "One big photo of the bike behind the headline" },
      ];
}

/** A clarifying question one teammate asks another, so the board is not AI-only. */
export function teammateQuestion(kind: TaskKind): ClarifyQuestion {
  return kind === "process"
    ? {
        id: "team-late",
        askedBy: "david",
        owner: "lena",
        topic: "Reminders",
        text: "Who gets a reminder when a step is late?",
        options: ["The step owner", "The whole team"],
        teammateAnswer: "The step owner",
        opinions: {},
      }
    : {
        id: "team-photo",
        askedBy: "lena",
        owner: "david",
        topic: "Mobile",
        text: "Should the button stay visible while scrolling on phones?",
        options: ["Yes, sticky", "No, only at the top"],
        teammateAnswer: "Yes, sticky",
        opinions: {},
      };
}

const ROLE_WORDS: [ParticipantId, RegExp][] = [
  ["david", /(button|form|formular|tool|system|api|daten|data|technik|tech|code|link|mobile|handy)/iu],
  ["lena", /(design|farbe|color|colour|look|foto|photo|bild|image|font|schrift|layout)/iu],
  ["michael", /(ziel|goal|kunde|customer|text|copy|ton|tone|zielgruppe|audience|scope)/iu],
];

/** Who should answer a question a person typed: the mentioned person, else by topic, never the asker. */
export function ownerForQuestion(text: string, asker: ParticipantId, mentioned?: ParticipantId): ParticipantId {
  if (mentioned && mentioned !== asker) return mentioned;
  const byTopic = ROLE_WORDS.find(([who, re]) => who !== asker && re.test(text))?.[0];
  if (byTopic) return byTopic;
  return (["michael", "lena", "david"] as ParticipantId[]).find((p) => p !== asker) ?? "michael";
}

export function personQuestion(id: string, text: string, asker: ParticipantId, owner: ParticipantId): ClarifyQuestion {
  return {
    id,
    askedBy: asker,
    owner,
    topic: "Team question",
    text: text ? text[0].toUpperCase() + text.slice(1) : text,
    options: ["Yes", "No", "Later"],
    teammateAnswer: "Later",
    opinions: {},
  };
}

export type Answers = Record<string, string>;

function brandFrom(task: string): string {
  const named = task.match(/\b([A-ZÄÖÜ][A-ZÄÖÜ0-9]{2,})\b/);
  if (named) return named[1];
  const cap = task.match(/\b(?:for|für)\s+([A-ZÄÖÜ][\wäöüß-]+)/);
  return cap ? cap[1] : "Your brand";
}

export type PrototypeTweaks = { theme?: "dark" | "light" | "bold"; bigHeadline?: boolean };

/** Read a change request in plain words and turn it into prototype tweaks. */
export function tweaksFromNote(note: string, prev: PrototypeTweaks): { tweaks: PrototypeTweaks; changes: string[] } {
  const tweaks = { ...prev };
  const changes: string[] = [];
  if (/light|hell|white|weiß/i.test(note)) {
    tweaks.theme = "light";
    changes.push("Switched to the light look");
  } else if (/dark|dunkel|black|schwarz/i.test(note)) {
    tweaks.theme = "dark";
    changes.push("Switched to the dark look");
  } else if (/colou?r|farb|bold|bunt/i.test(note)) {
    tweaks.theme = "bold";
    changes.push("Switched to the bold colour look");
  }
  if (/(headline|überschrift|titel|title)/i.test(note) && /big|bigger|large|größer|groß/i.test(note)) {
    tweaks.bigHeadline = true;
    changes.push("Made the headline larger");
  }
  if (changes.length === 0) changes.push(`Noted for the build: “${note}”`);
  return { tweaks, changes };
}

const HEADLINES: Record<string, string> = {
  "Short & warm": "Bikes that carry the day.",
  Technical: "Handbuilt steel frames, tuned in Vienna.",
  Playful: "Ride first. Decide later.",
};

const AFTER_TEXT: Record<string, string> = {
  "Confirm on the page": "Slot held — see you at the workshop.",
  "Email the shop": "Sent to the shop — they reply within a day.",
  "Calendar link": "Pick a time in the calendar →",
};

export function prototypeHtml(task: string, answers: Answers, tweaks: PrototypeTweaks): string {
  const theme =
    tweaks.theme ??
    (answers.look === "Light & minimal" ? "light" : answers.look === "Bold colour" ? "bold" : "dark");
  const palette = {
    dark: { bg: "#151a17", ink: "#f1ede4", accent: "#d8b26a", sub: "#a9b3ad" },
    light: { bg: "#f6f4ef", ink: "#16201b", accent: "#0b5f52", sub: "#5a6762" },
    bold: { bg: "#2a1fd6", ink: "#ffffff", accent: "#ffd23f", sub: "#d9d6ff" },
  }[theme];
  const brand = brandFrom(task);
  const headline = HEADLINES[answers.tone ?? ""] ?? HEADLINES["Short & warm"];
  const cta = answers.goal ?? "Book a test ride";
  const after = AFTER_TEXT[answers.after ?? ""] ?? AFTER_TEXT["Confirm on the page"];
  const size = tweaks.bigHeadline ? 44 : 32;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:${palette.bg};color:${palette.ink};min-height:100vh;display:grid;place-items:center}
.w{padding:28px;max-width:440px}.b{letter-spacing:.3em;font-weight:800;font-size:13px;color:${palette.accent}}
h1{font-size:${size}px;line-height:1.05;margin:14px 0 10px}p{color:${palette.sub};margin:0 0 20px;font-size:14px}
button{border:0;border-radius:999px;padding:12px 20px;font-weight:700;font-size:15px;background:${palette.accent};color:${theme === "light" ? "#fff" : "#111"};cursor:pointer}
.n{margin-top:12px;font-size:13px;color:${palette.accent};display:none}.tag{position:fixed;top:8px;right:10px;font-size:10px;letter-spacing:.08em;text-transform:uppercase;opacity:.55}
</style></head><body><span class="tag">Prototype · not final</span><div class="w" data-part="hero"><div class="b">${brand}</div><h1 data-part="headline">${headline}</h1>
<p>One screen, one action. Built from your team's answers.</p><button data-part="book-button" onclick="document.querySelector('.n').style.display='block'">${cta} →</button>
<div class="n" data-part="booking-confirmation">${after}</div></div></body></html>`;
}

export function processSteps(answers: Answers): { label: string; owner: ParticipantId }[] {
  return [
    { label: `${answers.starter ?? "Manager"} starts onboarding`, owner: "michael" },
    { label: `Accounts + laptop (${answers.tools ?? "Slack"} reminders)`, owner: "david" },
    { label: `Progress as a ${(answers.progress ?? "Checklist").toLowerCase()}`, owner: "lena" },
    { label: `Done: ${answers.done ?? "Manager sign-off"}`, owner: "michael" },
  ];
}

export function slug(task: string): string {
  return (
    task
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .split("-")
      .slice(0, 3)
      .join("-") || "job"
  );
}

export function buildStream(task: string, kind: TaskKind): { who: string; text: string }[] {
  const s = slug(task);
  return [
    { who: "Plan agent", text: "Turning the answers into a plan with one part per role" },
    { who: "Plan agent", text: `Parts: design → Lena · copy → Michael · ${kind === "process" ? "integrations" : "booking"} → David` },
    { who: "Build agent", text: `$ git checkout -b loop/${s}-design   (Lena's part)` },
    { who: "Build agent", text: `$ git checkout -b loop/${s}-copy     (Michael's part)` },
    { who: "Build agent", text: `$ git checkout -b loop/${s}-eng      (David's part)` },
    { who: "Build agent", text: "Building the three parts in parallel…" },
    { who: "Build agent", text: "$ npm run check   ✓ green on every part" },
    { who: "Review agent", text: "Merging parts into one integration branch — no conflicts" },
    { who: "Review agent", text: "Ready: each owner reviews their own part next" },
  ];
}
