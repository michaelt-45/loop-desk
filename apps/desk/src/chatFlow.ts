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

export type PrototypeTweaks = {
  theme?: "dark" | "light" | "bold";
  bigHeadline?: boolean;
  smallHeadline?: boolean;
  headlineText?: string;
  subText?: string;
  hideSub?: boolean;
  extraLine?: string;
  buttonText?: string;
  buttonColor?: string;
  squareButton?: boolean;
  afterText?: string;
};

export type PrototypeChange = {
  /** Something in the note maps to the prototype */
  understood: boolean;
  tweaks: PrototypeTweaks;
  /** Only what actually differs from before; empty when it was already like that */
  changes: string[];
  /** Check id → why that check needs another look */
  parts: Record<string, string>;
  bigHeadlineOnly: boolean;
};

const COLOURS: [RegExp, string, string][] = [
  [/(grün|gruen|green)/iu, "#2f9e5b", "green"],
  [/(rot|red)\b/iu, "#d64545", "red"],
  [/(blau|blue)/iu, "#2f6fdb", "blue"],
  [/orange/iu, "#f08a24", "orange"],
  [/(gelb|yellow)/iu, "#f5c518", "yellow"],
  [/(pink|rosa)/iu, "#e0569b", "pink"],
  [/(lila|violett|purple)/iu, "#7b4fd6", "purple"],
  [/(weiß|weiss|white)/iu, "#ffffff", "white"],
  [/(schwarz|black)/iu, "#111111", "black"],
];

const W = (alts: string) => new RegExp(`(?<![\\p{L}\\d])(?:${alts})(?![\\p{L}\\d])`, "iu");
const HEADLINE = W("headline|überschrift|ueberschrift|titel|title|h1");
const BUTTON = W("button|knopf|cta|schaltfläche|buchungsbutton");
const AFTER = /(confirmation|bestätigung|bestaetigung|nach dem klick|after the click|meldung)/iu;
const SUB = W("subline|untertitel|unterzeile|subtitle|small text|kleiner text|beschreibung|text darunter");
const BIGGER = /(bigger|larger|größer|groesser|grösser|vergrößer\p{L}*|increase|huge|riesig)/iu;
const SMALLER = /(smaller|kleiner|verkleiner\p{L}*|decrease)/iu;
const REMOVE = /(remove|delete|entfern\p{L}*|lösch\p{L}*|loesch\p{L}*|weg damit|ohne|hide|ausblenden)/iu;
const ADD = /(add|füge|fuege|ergänz\p{L}*|hinzu)/iu;
const NEGATED = W("nicht|not|don't|dont|kein|keine");

function quoted(note: string): string | null {
  const q = note.match(/["“„‚'»«]([^"“”„‚'»«]{1,80})["”“'«»]/u);
  if (q) return q[1].trim();
  const c = note.match(/:\s*(.{1,80})$/u);
  return c ? c[1].trim().replace(/[.!]+$/u, "") : null;
}

/** Read a change request in plain words (English or German) and turn it into prototype tweaks. */
export function changeFromNote(note: string, prev: PrototypeTweaks): PrototypeChange {
  const t: PrototypeTweaks = { ...prev };
  const parts: Record<string, string> = {};
  const said: string[] = [];
  const text = quoted(note);
  const negated = NEGATED.test(note);
  const onButton = BUTTON.test(note);
  const onHeadline = HEADLINE.test(note);
  const onAfter = AFTER.test(note);
  const onSub = SUB.test(note);

  if (text && onButton && !onAfter) {
    t.buttonText = text;
    parts["book-button"] = `Label changed to “${text}”`;
    said.push(`Button label → “${text}”`);
  } else if (text && onAfter) {
    t.afterText = text;
    parts["booking-confirmation"] = `Message changed to “${text}”`;
    said.push(`Confirmation → “${text}”`);
  } else if (text && onHeadline && !BIGGER.test(note) && !SMALLER.test(note)) {
    t.headlineText = text;
    parts.headline = `Headline text changed to “${text}”`;
    parts.hero = "A new headline can change how the first screen fits";
    said.push(`Headline → “${text}”`);
  } else if (text && onSub && !REMOVE.test(note)) {
    t.subText = text;
    t.hideSub = false;
    parts.hero = "Subline text changed";
    said.push(`Subline → “${text}”`);
  } else if (text && ADD.test(note)) {
    t.extraLine = text;
    parts.hero = "A new line on the first screen";
    said.push(`Added the line “${text}”`);
  }

  if (onSub && REMOVE.test(note) && !text) {
    t.hideSub = true;
    parts.hero = "Subline removed";
    said.push("Removed the subline");
  }

  if (onHeadline && !negated && BIGGER.test(note)) {
    t.bigHeadline = true;
    t.smallHeadline = false;
    said.push("Headline 32 → 44 px");
    parts.headline = "Font size changed (32 → 44 px)";
    parts.hero = "A bigger title can push the button off the first mobile screen";
  } else if (onHeadline && !negated && SMALLER.test(note)) {
    t.bigHeadline = false;
    t.smallHeadline = true;
    said.push("Headline smaller (26 px)");
    parts.headline = "Font size changed (smaller)";
  }

  const colour = COLOURS.find(([re]) => re.test(note));
  if (onButton && colour && !text) {
    t.buttonColor = colour[1];
    said.push(`Button colour → ${colour[2]}`);
    parts["book-button"] = `Button colour changed to ${colour[2]}`;
  } else if (onButton && /(eckig|square|kantig)/iu.test(note)) {
    t.squareButton = true;
    said.push("Button corners → square");
    parts["book-button"] = "Button shape changed";
  } else if (onButton && /(rund|round)/iu.test(note)) {
    t.squareButton = false;
    said.push("Button corners → round");
    parts["book-button"] = "Button shape changed";
  } else if (!onButton && !onHeadline && !text) {
    const look = /(light|hell|white|weiß|weiss)/iu.test(note)
      ? "light"
      : /(dark|dunkel|dunkl|black|schwarz)/iu.test(note)
        ? "dark"
        : /(colou?rful|bunt|farbig|bold|kräftig|pop|auffällig)/iu.test(note)
          ? "bold"
          : null;
    if (look) {
      t.theme = look;
      said.push(`Look → ${look === "bold" ? "bold colour" : look}`);
      parts.hero = "Colours of the whole first screen changed";
      parts["book-button"] = "Button colour follows the new look";
    }
  }

  const understood = said.length > 0;
  const keys = Object.keys({ ...prev, ...t }) as (keyof PrototypeTweaks)[];
  const norm = (v: unknown) => (v === false || v === undefined ? null : v);
  const differs = keys.some((k) => norm(prev[k]) !== norm(t[k]));
  return {
    understood,
    tweaks: t,
    changes: differs ? said : [],
    parts: differs ? parts : {},
    bigHeadlineOnly: differs && said.length === 1 && said[0].startsWith("Headline 32"),
  };
}

/** Kept for process prototypes, whose map does not change from a note. */
export function tweaksFromNote(note: string, prev: PrototypeTweaks): { tweaks: PrototypeTweaks; changes: string[] } {
  const c = changeFromNote(note, prev);
  return { tweaks: c.tweaks, changes: c.changes.length ? c.changes : [`Noted for the build: “${note}”`] };
}

export const CHANGE_HELP =
  "I can change in the prototype: the look (light / dark / colourful), the headline bigger or smaller, the button colour (“button green”) or shape, and texts in quotes — e.g. headline “Ride Vienna”, button “Book now”, confirmation “See you soon”, add “Open on Saturdays”, or remove the subline.";

const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);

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
  const headline = esc(tweaks.headlineText ?? HEADLINES[answers.tone ?? ""] ?? HEADLINES["Short & warm"]);
  const cta = esc(tweaks.buttonText ?? `${answers.goal ?? "Book a test ride"} →`);
  const after = esc(tweaks.afterText ?? AFTER_TEXT[answers.after ?? ""] ?? AFTER_TEXT["Confirm on the page"]);
  const sub = esc(tweaks.subText ?? "One screen, one action. Built from your team's answers.");
  const size = tweaks.bigHeadline ? 44 : tweaks.smallHeadline ? 26 : 32;
  const btnBg = tweaks.buttonColor ?? palette.accent;
  const btnInk = /^#(fff|ffffff|f5c518)$/i.test(btnBg) || (!tweaks.buttonColor && theme !== "light") ? "#111" : "#fff";
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:${palette.bg};color:${palette.ink};min-height:100vh;display:grid;place-items:center}
.w{padding:28px;max-width:440px}.b{letter-spacing:.3em;font-weight:800;font-size:13px;color:${palette.accent}}
h1{font-size:${size}px;line-height:1.05;margin:14px 0 10px}p{color:${palette.sub};margin:0 0 20px;font-size:14px}
button{border:0;border-radius:${tweaks.squareButton ? 4 : 999}px;padding:12px 20px;font-weight:700;font-size:15px;background:${btnBg};color:${btnInk};cursor:pointer}.x{color:${palette.ink};font-size:14px;margin:-8px 0 18px}
.n{margin-top:12px;font-size:13px;color:${palette.accent};display:none}.tag{position:fixed;top:8px;right:10px;font-size:10px;letter-spacing:.08em;text-transform:uppercase;opacity:.55}
</style></head><body><span class="tag">Prototype · not final</span><div class="w" data-part="hero"><div class="b">${brand}</div><h1 data-part="headline">${headline}</h1>
${tweaks.hideSub ? "" : `<p>${sub}</p>`}${tweaks.extraLine ? `<p class="x">${esc(tweaks.extraLine)}</p>` : ""}<button data-part="book-button" onclick="document.querySelector('.n').style.display='block'">${cta}</button>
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
