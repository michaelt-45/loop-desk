import { useEffect, useRef, useState } from "react";
import type { GateAnswerKind } from "@loop-desk/shared";
import {
  PARTICIPANTS,
  brainstormLines,
  buildStream,
  detectKind,
  participant,
  processSteps,
  prototypeHtml,
  ownerForQuestion,
  personQuestion,
  questionsFor,
  teamIdeas,
  teammateQuestion,
  CHANGE_HELP,
  changeFromNote,
  tweaksFromNote,
  type Answers,
  type ClarifyQuestion,
  type ParticipantId,
  type PrototypeTweaks,
  type TaskKind,
} from "../chatFlow";
import { DECISIONS, type DecisionFocus } from "../decisions";
import { applyRipple, rippleOf } from "../ripple";
import { criteriaChecks } from "../criteria";
import {
  BIG_HEADLINE_IMPACT,
  highlightPart,
  parseMention,
  taskTitle,
  websiteChecks,
  type Assignee,
  type Task,
} from "../changeFlow";
import { clearChat, loadChat, onOtherTabChange, saveChat } from "../chatPersist";
import { fixLines, isApproved, resolveGate, type StepRecord } from "../reviewFlow";

type Stage = "task" | "brainstorm" | "clarify" | "prototype" | "build" | "review";

type QuestionState = {
  status: "open" | "answered";
  answer?: string;
  by?: ParticipantId;
  typing?: boolean;
  escalated?: boolean;
  takenOverBy?: ParticipantId;
  opinions: { who: ParticipantId; text: string }[];
};

type PrototypeVersion = {
  html?: string;
  steps?: { label: string; owner: ParticipantId }[];
  feedback?: string;
  changes?: string[];
};

type Msg =
  | {
      id: string;
      kind: "user";
      who: ParticipantId;
      text: string;
      /** A mention that can become a task; never changes a check by itself */
      offer?: { title: string; doer: Assignee | null; taken?: "task" | "later" };
    }
  | { id: string; kind: "agent"; text: string }
  | { id: string; kind: "team"; who: ParticipantId; text: string }
  | {
      id: string;
      kind: "brainstorm";
      lines: string[];
      done: boolean;
      /** Ideas people added next to the AI's lines */
      ideas?: { who: ParticipantId; text: string }[];
    }
  | { id: string; kind: "questions" }
  | { id: string; kind: "prototype"; version: number }
  | { id: string; kind: "build"; lines: { who: string; text: string }[]; done: boolean }
  | { id: string; kind: "review"; focusId: string; round: number; version: number }
  | { id: string; kind: "fixing"; subject: string; lines: string[]; done: boolean; background: boolean };

type NewMsg = Msg extends infer M ? (M extends Msg ? Omit<M, "id"> & { id?: string } : never) : never;

const STAGES: { id: Stage; label: string }[] = [
  { id: "task", label: "Task" },
  { id: "brainstorm", label: "Brainstorm" },
  { id: "clarify", label: "Questions" },
  { id: "prototype", label: "Prototype" },
  { id: "build", label: "Build" },
  { id: "review", label: "Review" },
];

const SUGGESTIONS = [
  "Landing page for SPEICHE, a bike workshop in Vienna",
  "Onboarding process for new hires",
];

let seq = 0;
const nextId = () => `m${++seq}`;

type ChatSnapshot = {
  me: ParticipantId;
  stage: Stage;
  task: string;
  kind: TaskKind;
  messages: Msg[];
  questions: Record<string, QuestionState>;
  versions: PrototypeVersion[];
  tweaks: PrototypeTweaks;
  reviewRecords: Record<string, StepRecord>;
  activeReviewId: string | null;
  shipped: boolean;
  reviewFocus: string;
  bgFix: string | null;
  tasks: Task[];
  teamQuestions?: ClarifyQuestion[];
};

function isSnapshot(s: unknown): s is ChatSnapshot {
  const v = s as ChatSnapshot;
  return Boolean(v && typeof v.task === "string" && Array.isArray(v.messages) && typeof v.stage === "string");
}

function checksFor(task: string, kind: TaskKind, answers: Answers): DecisionFocus[] {
  return kind === "process" ? criteriaChecks(task, kind, questionsFor(kind), answers) : websiteChecks();
}

function answersOf(qs: Record<string, QuestionState>): Answers {
  const out: Answers = {};
  for (const [id, st] of Object.entries(qs)) if (st.answer) out[id] = st.answer;
  return out;
}

export function ChatDesk() {
  const [me, setMe] = useState<ParticipantId>("michael");
  const [stage, setStage] = useState<Stage>("task");
  const [task, setTask] = useState("");
  const [kind, setKind] = useState<TaskKind>("website");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [questions, setQuestions] = useState<Record<string, QuestionState>>({});
  const [versions, setVersions] = useState<PrototypeVersion[]>([]);
  const [draft, setDraft] = useState("");
  const [changeOpen, setChangeOpen] = useState(false);
  const [reviewRecords, setReviewRecords] = useState<Record<string, StepRecord>>({});
  const [activeReviewId, setActiveReviewId] = useState<string | null>(null);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [shipped, setShipped] = useState(false);
  const [parts, setPartsState] = useState<DecisionFocus[]>(DECISIONS);
  const [saveState, setSaveState] = useState<"idle" | "saved" | "failed">("idle");
  const [conflict, setConflict] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskView, setTaskView] = useState<"mine" | "team" | "later">("mine");

  const timers = useRef<number[]>([]);
  const meRef = useRef(me);
  const qRef = useRef<Record<string, QuestionState>>({});
  const scheduled = useRef<Set<string>>(new Set());
  const tweaksRef = useRef<PrototypeTweaks>({});
  const taskRef = useRef("");
  const kindRef = useRef<TaskKind>("website");
  const versionsRef = useRef<PrototypeVersion[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const recordsRef = useRef<Record<string, StepRecord>>({});
  const bgFixRef = useRef<string | null>(null);
  const reviewFocusRef = useRef<string>(DECISIONS[0].id);
  const partsRef = useRef<DecisionFocus[]>(DECISIONS);
  const revRef = useRef(0);
  const hydrated = useRef(false);
  const conflictRef = useRef(false);
  const tasksRef = useRef<Task[]>([]);
  const activeReviewIdRef = useRef<string | null>(null);
  activeReviewIdRef.current = activeReviewId;

  const [teamQs, setTeamQs] = useState<ClarifyQuestion[]>([]);
  const teamQsRef = useRef<ClarifyQuestion[]>([]);
  const brainstormIdRef = useRef<string | null>(null);
  const qList: ClarifyQuestion[] = [...questionsFor(kind), ...teamQs];
  const allQuestions = () => [...questionsFor(kindRef.current), ...teamQsRef.current];

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  useEffect(() => {
    if (hydrated.current) return;
    const saved = loadChat(isSnapshot);
    if (saved) {
      revRef.current = saved.rev;
      restore(saved.state);
    }
    hydrated.current = true;
    return onOtherTabChange((rev) => {
      if (rev !== revRef.current) {
        conflictRef.current = true;
        setConflict(true);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated.current || conflictRef.current) return;
    const empty = stage === "task" && messages.length === 0;
    const result = empty ? clearChat(revRef.current) : saveChat(snapshot(), revRef.current);
    if (result.kind === "saved") {
      revRef.current = result.rev;
      setSaveState(empty ? "idle" : "saved");
    } else if (result.kind === "conflict") {
      conflictRef.current = true;
      setConflict(true);
    } else {
      setSaveState("failed");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, questions, versions, reviewRecords, activeReviewId, shipped, parts, stage, me, tasks, teamQs]);

  function snapshot(): ChatSnapshot {
    return {
      me,
      stage,
      task,
      kind,
      messages,
      questions,
      versions,
      tweaks: tweaksRef.current,
      reviewRecords,
      activeReviewId,
      shipped,
      reviewFocus: reviewFocusRef.current,
      bgFix: bgFixRef.current,
      tasks: tasksRef.current,
      teamQuestions: teamQsRef.current,
    };
  }

  /** Put a saved task back on screen and pick up anything that was mid-animation. */
  function restore(snap: ChatSnapshot) {
    seq = Math.max(seq, ...snap.messages.map((m) => Number(m.id.slice(1)) || 0));
    meRef.current = snap.me;
    taskRef.current = snap.task;
    kindRef.current = snap.kind;
    tweaksRef.current = snap.tweaks ?? {};
    versionsRef.current = snap.versions ?? [];
    recordsRef.current = snap.reviewRecords ?? {};
    bgFixRef.current = snap.bgFix;
    reviewFocusRef.current = snap.reviewFocus;
    const qs: Record<string, QuestionState> = {};
    for (const [id, st] of Object.entries(snap.questions ?? {})) qs[id] = { ...st, typing: false };
    qRef.current = qs;
    partsRef.current = checksFor(snap.task, snap.kind, answersOf(qs));
    tasksRef.current = snap.tasks ?? [];
    setTasks(tasksRef.current);
    teamQsRef.current = snap.teamQuestions ?? [];
    setTeamQs(teamQsRef.current);
    brainstormIdRef.current = snap.messages.find((m) => m.kind === "brainstorm")?.id ?? null;

    setMe(snap.me);
    setTask(snap.task);
    setKind(snap.kind);
    setQuestions(qs);
    setVersions(versionsRef.current);
    setReviewRecords(recordsRef.current);
    setPartsState(partsRef.current);
    setShipped(snap.shipped);
    setStage(snap.stage);
    setActiveReviewId(snap.activeReviewId);
    const msgs = snap.messages.map((m) =>
      m.kind === "brainstorm" || m.kind === "build" || m.kind === "fixing" ? { ...m, done: true } : m,
    );
    setMessages([...msgs, { id: nextId(), kind: "agent", text: "Picked up where you left off (saved in this browser)." }]);

    if (snap.stage === "brainstorm") later(() => startClarify(snap.kind), 600);
    if (snap.stage === "clarify") {
      const allAnswered = Object.values(qs).length > 0 && Object.values(qs).every((q) => q.status === "answered");
      later(() => (allAnswered ? showPrototype() : scheduleTeammates(allQuestions())), 300);
    }
    if (snap.stage === "build") later(startReview, 600);
    if (snap.stage === "review" && !snap.shipped && !snap.activeReviewId) {
      later(() => presentReview(snap.reviewFocus), 600);
    }
  }

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, questions]);

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  function push(msg: NewMsg) {
    const full = { ...msg, id: msg.id ?? nextId() } as Msg;
    setMessages((prev) => [...prev, full]);
    return full.id;
  }

  function patchMsg(id: string, fn: (m: Msg) => Msg) {
    setMessages((prev) => prev.map((m) => (m.id === id ? fn(m) : m)));
  }

  function updateQ(id: string, patch: Partial<QuestionState> | ((q: QuestionState) => QuestionState)) {
    const cur = qRef.current[id];
    if (!cur) return;
    const nextQ = typeof patch === "function" ? patch(cur) : { ...cur, ...patch };
    qRef.current = { ...qRef.current, [id]: nextQ };
    setQuestions(qRef.current);
  }

  function reset() {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    scheduled.current = new Set();
    qRef.current = {};
    tweaksRef.current = {};
    recordsRef.current = {};
    bgFixRef.current = null;
    partsRef.current = DECISIONS;
    setPartsState(DECISIONS);
    tasksRef.current = [];
    setTasks([]);
    teamQsRef.current = [];
    setTeamQs([]);
    brainstormIdRef.current = null;
    setReviewRecords({});
    setActiveReviewId(null);
    setReviewBusy(false);
    setShipped(false);
    setQuestions({});
    setMessages([]);
    versionsRef.current = [];
    setVersions([]);
    setStage("task");
    setTask("");
    setDraft("");
    setChangeOpen(false);
  }

  function startTask(text: string) {
    const k = detectKind(text);
    taskRef.current = text;
    kindRef.current = k;
    setTask(text);
    setKind(k);
    setStage("brainstorm");
    push({ kind: "user", who: meRef.current, text });
    const bId = nextId();
    brainstormIdRef.current = bId;
    push({ id: bId, kind: "brainstorm", lines: [], done: false, ideas: [] });
    teamIdeas(k)
      .filter((idea) => idea.who !== meRef.current)
      .forEach((idea, i) => later(() => addIdea(idea.who, idea.text), 1600 + i * 1300));
    const lines = brainstormLines(text, k);
    lines.forEach((line, i) => {
      later(() => {
        patchMsg(bId, (m) =>
          m.kind === "brainstorm" ? { ...m, lines: [...m.lines, line], done: i === lines.length - 1 } : m,
        );
      }, 500 + i * 750);
    });
    later(() => startClarify(k), 700 + lines.length * 750);
  }

  function startClarify(k: TaskKind) {
    const fromTeam = teammateQuestion(k);
    if (!teamQsRef.current.some((q) => q.id === fromTeam.id) && fromTeam.askedBy !== meRef.current) {
      teamQsRef.current = [fromTeam, ...teamQsRef.current];
      setTeamQs(teamQsRef.current);
    }
    const qs = [...questionsFor(k), ...teamQsRef.current];
    const init: Record<string, QuestionState> = {};
    for (const q of qs) init[q.id] = { status: "open", opinions: [] };
    qRef.current = init;
    setQuestions(init);
    setStage("clarify");
    push({
      kind: "agent",
      text: `I need ${qs.length} answers before building — ${qs.length - questionsFor(k).length} of them come from the team. I split them by role, so everyone answers at the same time. Got a question yourself? Type it with a “?” (or “@Lena …?”) and it lands on the board.`,
    });
    push({ kind: "questions" });
    scheduleTeammates(qs);
  }

  function scheduleTeammates(qs: ClarifyQuestion[]) {
    let n = 0;
    for (const q of qs) {
      const st = qRef.current[q.id];
      if (!st || st.status !== "open" || st.escalated) continue;
      if (q.owner === meRef.current || scheduled.current.has(q.id)) continue;
      scheduled.current.add(q.id);
      const typingAt = 900 + n * 700;
      const answerAt = 3200 + n * 1700;
      n += 1;
      later(() => {
        const s = qRef.current[q.id];
        if (s?.status === "open" && q.owner !== meRef.current && !s.takenOverBy) updateQ(q.id, { typing: true });
      }, typingAt);
      later(() => {
        scheduled.current.delete(q.id);
        const s = qRef.current[q.id];
        if (s?.status === "open" && q.owner !== meRef.current && !s.takenOverBy && !s.escalated) {
          answer(q, q.teammateAnswer, q.owner);
        }
      }, answerAt);
    }
  }

  function answer(q: ClarifyQuestion, value: string, by: ParticipantId) {
    if (qRef.current[q.id]?.status !== "open") return;
    updateQ(q.id, { status: "answered", answer: value, by, typing: false });
    push({ kind: "team", who: by, text: `${q.topic}: ${value}` });
    const allDone = Object.values(qRef.current).every((s) => s.status === "answered");
    if (allDone) later(showPrototype, 900);
  }

  function addIdea(who: ParticipantId, text: string) {
    const bId = brainstormIdRef.current;
    if (!bId) return;
    patchMsg(bId, (m) => (m.kind === "brainstorm" ? { ...m, ideas: [...(m.ideas ?? []), { who, text }] } : m));
  }

  function askTeam(raw: string, text: string, mentioned?: ParticipantId) {
    const asker = meRef.current;
    const owner = ownerForQuestion(text, asker, mentioned);
    const q = personQuestion(`ask-${nextId()}`, text, asker, owner);
    push({ kind: "user", who: asker, text: raw });
    teamQsRef.current = [...teamQsRef.current, q];
    setTeamQs(teamQsRef.current);
    if (stage === "clarify") {
      qRef.current = { ...qRef.current, [q.id]: { status: "open", opinions: [] } };
      setQuestions(qRef.current);
      scheduleTeammates([q]);
    }
    later(
      () =>
        push({
          kind: "agent",
          text: `Added to the question board for ${participant(owner).name}. I build only when it is answered.`,
        }),
      400,
    );
  }

  function escalate(q: ClarifyQuestion) {
    updateQ(q.id, { escalated: true, typing: false });
    push({ kind: "agent", text: `${participant(q.owner).name} escalated “${q.text}” — asking the team.` });
    const others = PARTICIPANTS.filter((p) => p.id !== q.owner && q.opinions[p.id]);
    others.forEach((p, i) => {
      later(() => {
        const text = q.opinions[p.id] ?? "";
        updateQ(q.id, (s) => ({ ...s, opinions: [...s.opinions, { who: p.id, text }] }));
        push({ kind: "team", who: p.id, text: `On ${q.topic.toLowerCase()}: “${text}”` });
      }, 900 + i * 1100);
    });
    if (q.owner !== meRef.current) {
      later(() => answer(q, q.teammateAnswer, q.owner), 900 + others.length * 1100 + 1400);
    }
  }

  function currentAnswers(): Answers {
    const out: Answers = {};
    for (const [id, s] of Object.entries(qRef.current)) if (s.answer) out[id] = s.answer;
    return out;
  }

  function showPrototype() {
    setStage("prototype");
    const answers = currentAnswers();
    const v: PrototypeVersion =
      kindRef.current === "process"
        ? { steps: processSteps(answers) }
        : { html: prototypeHtml(taskRef.current, answers, tweaksRef.current) };
    versionsRef.current = [v];
    setVersions([v]);
    push({
      kind: "agent",
      text:
        kindRef.current === "process"
          ? "All clear. Here is the process as a map — check the steps and owners."
          : "All clear. Here is a quick HTML prototype — click the button inside it.",
    });
    push({ kind: "prototype", version: 0 });
  }

  function requestChange(note: string) {
    push({ kind: "user", who: meRef.current, text: note });
    setChangeOpen(false);
    if (kindRef.current === "website") {
      if (!applyPrototypeChange(note, note)) {
        addTask({ title: taskTitle(note), doer: "bot", status: "open" });
        later(
          () =>
            push({
              kind: "agent",
              text: `I couldn't change that in the prototype, so nothing changed — it's an open task for Bot now. ${CHANGE_HELP}`,
            }),
          400,
        );
      }
      return;
    }
    const answers = currentAnswers();
    const { tweaks, changes } = tweaksFromNote(note, tweaksRef.current);
    tweaksRef.current = tweaks;
    later(() => {
      const v: PrototypeVersion =
        kindRef.current === "process"
          ? { steps: processSteps(answers), feedback: note, changes }
          : { html: prototypeHtml(taskRef.current, answers, tweaks), feedback: note, changes };
      versionsRef.current = [...versionsRef.current, v];
      setVersions(versionsRef.current);
      push({ kind: "prototype", version: versionsRef.current.length - 1 });
    }, 900);
    setChangeOpen(false);
  }

  function build() {
    setStage("build");
    push({ kind: "user", who: meRef.current, text: "Looks right — build it." });
    const id = nextId();
    push({ id, kind: "build", lines: [], done: false });
    const lines = buildStream(taskRef.current, kindRef.current);
    lines.forEach((line, i) => {
      later(() => {
        patchMsg(id, (m) =>
          m.kind === "build" ? { ...m, lines: [...m.lines, line], done: i === lines.length - 1 } : m,
        );
      }, 450 + i * 650);
    });
    later(startReview, 900 + lines.length * 650);
  }

  function startReview() {
    setStage("review");
    const list = checksFor(taskRef.current, kindRef.current, currentAnswers());
    partsRef.current = list;
    setPartsState(list);
    const result = kindRef.current === "process" ? "process map" : "prototype";
    push({
      kind: "agent",
      text: `Built (simulated). Now ${list.length} checks on the same ${result}, each with one owner.`,
    });
    presentReview(list[0].id);
  }

  function presentReview(focusId: string) {
    reviewFocusRef.current = focusId;
    const rounds = recordsRef.current[focusId]?.rounds?.length ?? 0;
    const id = nextId();
    push({ id, kind: "review", focusId, round: rounds, version: versionsRef.current.length });
    setActiveReviewId(id);
    setReviewBusy(false);
  }

  function setRecords(next: Record<string, StepRecord>) {
    recordsRef.current = next;
    setReviewRecords(next);
  }

  function answerReview(answerKind: GateAnswerKind, note?: string, shownVersion?: number) {
    const focus = partsRef.current.find((d) => d.id === reviewFocusRef.current) ?? partsRef.current[0];
    if (focus.owner && focus.owner !== meRef.current) {
      push({
        kind: "agent",
        text: `Only ${focus.role.reviewer} can decide the ${focus.subject} check — nothing was recorded.`,
      });
      return;
    }
    const current = versionsRef.current.length;
    if (focus.preview === "prototype" && shownVersion !== undefined && shownVersion !== current) {
      push({
        kind: "agent",
        text: `That decision was for version ${shownVersion}, but version ${current} is current — nothing was recorded. Check the current version.`,
      });
      presentReview(focus.id);
      return;
    }
    if (
      answerKind === "ok_but" &&
      note &&
      focus.preview === "prototype" &&
      kindRef.current === "website" &&
      changeFromNote(note, tweaksRef.current).understood
    ) {
      push({ kind: "user", who: meRef.current, text: `Change requested: ${note}` });
      setActiveReviewId(null);
      setReviewBusy(true);
      updateTasks((t) => (t.partId === focus.id && t.status === "open" ? { ...t, status: "done" } : t));
      applyPrototypeChange(`Change requested: ${note}`, note, focus.id);
      return;
    }
    const label =
      answerKind === "ok"
        ? "Approved this version."
        : answerKind === "ok_but"
          ? `Change requested: ${note}`
          : `Stopped — ${note}`;
    push({ kind: "user", who: meRef.current, text: label });
    setActiveReviewId(null);
    setReviewBusy(true);

    let records = recordsRef.current;
    if (answerKind === "ok_but" && note) {
      const ripple = rippleOf(focus, note, partsRef.current, records);
      records = applyRipple(ripple, focus, note, records);
      if (ripple.added) {
        const title = ripple.added.subject.replace(/^New: /, "");
        addTask({ title: `Add ${title}`, doer: "bot", status: "open" });
      }
      const lines = [
        ...ripple.touched.map(({ part, wasApproved }) =>
          wasApproved
            ? `${part.subject}: may change too — you approved it before, so it comes back for a look.`
            : `${part.subject}: may change too — you'll see this note on its check.`,
        ),
        ...(ripple.added
          ? [`“${ripple.added.subject.replace(/^New: /, "")}” isn't one of the checks — added as an open task for Bot.`]
          : []),
      ];
      if (lines.length) push({ kind: "agent", text: `Your note affects more than this part:\n• ${lines.join("\n• ")}` });
    }

    const outcome = resolveGate({
      focus,
      answer: { kind: answerKind, note, at: new Date().toISOString() },
      records,
      backgroundFixId: bgFixRef.current,
      parts: partsRef.current,
    });
    if (answerKind === "ok") {
      const v = versionsRef.current.length;
      outcome.records[focus.id] = { ...outcome.records[focus.id], approvedIn: v, reopened: undefined };
      updateTasks((t) => (t.partId === focus.id && t.status === "open" ? { ...t, status: "done" } : t));
    }
    setRecords(outcome.records);
    bgFixRef.current = outcome.backgroundFixId;

    if (outcome.mode === "fix-now") {
      const fl = fixLines(focus, note ?? "");
      const id = nextId();
      push({ id, kind: "fixing", subject: focus.subject, lines: [], done: false, background: false });
      [fl.plan, fl.build, fl.review].forEach((line, i) => {
        later(() => {
          patchMsg(id, (m) => (m.kind === "fixing" ? { ...m, lines: [...m.lines, line], done: i === 2 } : m));
        }, 500 + i * 800);
      });
      later(() => presentReview(focus.id), 3100);
      return;
    }
    if (outcome.mode === "fix-background" && outcome.next) {
      push({
        kind: "fixing",
        subject: focus.subject,
        lines: [`Bigger change — fixing in the background: “${note}”`],
        done: false,
        background: true,
      });
      const next = outcome.next;
      later(() => {
        push({ kind: "agent", text: `Meanwhile, the next part: ${next.subject}.` });
        presentReview(next.id);
      }, 900);
      return;
    }
    if (outcome.mode === "stopped") {
      later(() => {
        push({ kind: "agent", text: `Stopped at the ${focus.subject}. Answer again when you know what should change.` });
        presentReview(focus.id);
      }, 600);
      return;
    }
    if (outcome.mode === "all-done") {
      setReviewBusy(false);
      setShipped(true);
      later(() => push({ kind: "agent", text: "All checks approved. This was a simulation — nothing has been built or published." }), 500);
      return;
    }
    const next = outcome.next;
    if (!next) return;
    const fromBackground = outcome.lines?.plan.startsWith("Background fix finished");
    later(() => {
      if (fromBackground) {
        push({ kind: "agent", text: `Background fix is ready: ${next.subject} — back for a re-check.` });
      }
      presentReview(next.id);
    }, 600);
  }

  function reopenPart(id: string) {
    const d = partsRef.current.find((x) => x.id === id);
    if (!d || reviewBusy) return;
    setShipped(false);
    setRecords({
      ...recordsRef.current,
      [id]: { ...recordsRef.current[id], answer: undefined, reverted: true },
    });
    push({ kind: "agent", text: `Reopened the ${d.subject}. Other parts stay as they are.` });
    presentReview(id);
  }

  function addTask(t: Omit<Task, "id">) {
    const dup = tasksRef.current.find(
      (x) =>
        x.status !== "done" &&
        ((t.source && x.source === t.source) ||
          (t.partId && x.partId === t.partId && x.version === t.version) ||
          (!t.source && !t.partId && x.title === t.title && x.doer === t.doer)),
    );
    if (dup) return dup.id;
    const task = { ...t, id: `t${Date.now().toString(36)}${tasksRef.current.length}` };
    tasksRef.current = [...tasksRef.current, task];
    setTasks(tasksRef.current);
    return task.id;
  }

  function updateTasks(fn: (t: Task) => Task) {
    tasksRef.current = tasksRef.current.map(fn);
    setTasks(tasksRef.current);
  }

  function takeOffer(msgId: string, as: "task" | "later") {
    const msg = messages.find((m) => m.id === msgId);
    if (!msg || msg.kind !== "user" || !msg.offer || msg.offer.taken) return;
    addTask({ title: msg.offer.title, doer: msg.offer.doer, status: as === "task" ? "open" : "later", source: msgId });
    patchMsg(msgId, (m) => (m.kind === "user" && m.offer ? { ...m, offer: { ...m.offer, taken: as } } : m));
  }

  /** Mentions are messages first: they can become tasks, but never answer a question or approve a check. */
  function handleMention(raw: string, target: ReturnType<typeof parseMention>) {
    if (!target) return;
    if (target.target === "bot" && /\?\s*$/.test(target.text)) {
      push({ kind: "user", who: meRef.current, text: raw });
      const big = Boolean(tweaksRef.current.bigHeadline);
      later(
        () =>
          push({
            kind: "agent",
            text: `The headline is ${big ? 44 : 32} px in version ${Math.max(1, versionsRef.current.length)}.${big ? "" : " To change it, write “@Bot make the headline bigger”."} Nothing was changed.`,
          }),
        400,
      );
      return;
    }
    if (target.target === "bot" && kindRef.current === "website" && changeFromNote(target.text, tweaksRef.current).understood) {
      push({ kind: "user", who: meRef.current, text: raw });
      if (!applyPrototypeChange(raw, target.text)) {
        later(() => push({ kind: "agent", text: "There is no website prototype yet to change." }), 400);
      }
      return;
    }
    const doer: Assignee | null = target.target === "team" ? null : target.target;
    push({ kind: "user", who: meRef.current, text: raw, offer: { title: taskTitle(target.text), doer } });
    if (target.target === "bot") {
      later(
        () =>
          push({
            kind: "agent",
            text: `I couldn't turn that into a prototype change. Make it a task for Bot, or park it for later. ${CHANGE_HELP}`,
          }),
        400,
      );
    }
  }

  /**
   * Apply a change request to the website prototype: new version, and only the checks it touches reopen.
   * Returns false when nothing in the note maps to the prototype.
   */
  function applyPrototypeChange(raw: string, note: string, focusId?: string): boolean {
    if (kindRef.current !== "website" || versionsRef.current.length === 0) return false;
    const ch = changeFromNote(note, tweaksRef.current);
    if (!ch.understood) return false;
    if (ch.changes.length === 0) {
      later(
        () =>
          push({
            kind: "agent",
            text: `No change — version ${versionsRef.current.length} already looks like that. No new checks.`,
          }),
        400,
      );
      if (focusId) later(() => presentReview(focusId), 700);
      return true;
    }
    const prevVersion = versionsRef.current.length;
    tweaksRef.current = ch.tweaks;
    const v: PrototypeVersion = {
      html: prototypeHtml(taskRef.current, currentAnswers(), tweaksRef.current),
      feedback: raw,
      changes: [...ch.changes, "Nothing else on the page changed"],
    };
    versionsRef.current = [...versionsRef.current, v];
    setVersions(versionsRef.current);
    const nextVersion = versionsRef.current.length;
    push({ kind: "prototype", version: nextVersion - 1 });

    if (stage !== "review") return true;
    const records = { ...recordsRef.current };
    const kept: string[] = [];
    const again: string[] = [];
    let firstReopened: string | null = null;
    for (const part of partsRef.current) {
      const rec = records[part.id] ?? {};
      const reopenReason = ch.parts[part.id];
      const keepReason = (ch.bigHeadlineOnly ? BIG_HEADLINE_IMPACT.keep[part.id] : undefined) ?? "Not touched by this change";
      if (reopenReason) {
        if (isApproved(rec)) {
          records[part.id] = {
            ...rec,
            answer: undefined,
            stillValid: undefined,
            reopened: { reason: reopenReason, from: rec.approvedIn ?? prevVersion, to: nextVersion },
          };
          addTask({
            title: `Re-check ${part.subject} (V${nextVersion})`,
            doer: (part.owner as ParticipantId) ?? null,
            status: "open",
            partId: part.id,
            version: nextVersion,
            reason: reopenReason,
          });
          again.push(`${part.subject} → ${part.role.reviewer}: ${reopenReason}`);
          firstReopened ??= part.id;
        } else {
          again.push(`${part.subject} → ${part.role.reviewer}: still open (${reopenReason.toLowerCase()})`);
        }
      } else if (isApproved(rec)) {
        records[part.id] = { ...rec, stillValid: { reason: keepReason, since: rec.approvedIn ?? prevVersion } };
        kept.push(`${part.subject} (${part.role.reviewer}): ${keepReason}`);
      }
    }
    setRecords(records);
    const approvedNow = partsRef.current.filter((p) => isApproved(records[p.id])).length;
    later(() => {
      push({
        kind: "agent",
        text: [
          `Version ${nextVersion}: ${approvedNow} of ${partsRef.current.length} approvals still hold.`,
          ...(kept.length ? ["Still valid:", ...kept.map((k) => `• ${k}`)] : []),
          ...(again.length ? ["Needs another look:", ...again.map((k) => `• ${k}`)] : []),
        ].join("\n"),
      });
      const focusOpen = focusId && !isApproved(recordsRef.current[focusId]) ? focusId : null;
      const target = focusOpen ?? firstReopened ?? (activeReviewIdRef.current ? reviewFocusRef.current : null);
      if (target) {
        if (firstReopened || focusOpen) setShipped(false);
        presentReview(target);
      } else {
        setReviewBusy(false);
      }
    }, 700);
    return true;
  }

  function switchMe(id: ParticipantId) {
    meRef.current = id;
    setMe(id);
    if (stage === "clarify") scheduleTeammates(allQuestions());
  }

  function submitDraft(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const mention = parseMention(text);
    const asking = stage === "brainstorm" || stage === "clarify";
    if (asking && /\?\s*$/.test(text) && mention?.target !== "bot") {
      const who = mention && mention.target !== "team" ? (mention.target as ParticipantId) : undefined;
      askTeam(text, mention ? mention.text : text, who);
      return;
    }
    if (mention && stage !== "task") {
      handleMention(text, mention);
      return;
    }
    if (stage === "task") {
      startTask(text);
      return;
    }
    if (stage === "clarify") {
      const mine = qList.find((q) => {
        const s = qRef.current[q.id];
        return s?.status === "open" && (q.owner === me || s.takenOverBy === me);
      });
      if (mine) {
        answer(mine, text, me);
        return;
      }
    }
    if (asking) {
      push({ kind: "user", who: me, text });
      addIdea(me, text);
      return;
    }
    if (stage === "prototype") {
      requestChange(text);
      return;
    }
    const activeOwner = partsRef.current.find((p) => p.id === reviewFocusRef.current)?.owner;
    if (stage === "review" && activeReviewId && !reviewBusy && (!activeOwner || activeOwner === me)) {
      answerReview("ok_but", text, versionsRef.current.length);
      return;
    }
    push({ kind: "user", who: me, text });
    if ((stage === "review" || stage === "build") && !reviewBusy && applyPrototypeChange(text, text)) return;
    later(() => push({ kind: "agent", text: "Noted — it goes into the brief for the next round." }), 500);
  }

  const stageIdx = STAGES.findIndex((s) => s.id === stage);
  const openFor = (id: ParticipantId) =>
    qList.filter((q) => questions[q.id]?.status === "open" && q.owner === id).length;

  const placeholder =
    stage === "task"
      ? "Describe what you want to build or change…"
      : stage === "brainstorm"
        ? "Add an idea — or ask the team a question (end with ?)…"
        : stage === "clarify"
        ? "Answer your question, add an idea, or ask the team (end with ?)…"
        : stage === "prototype"
          ? "What should change in the prototype?"
          : stage === "review" && activeReviewId
            ? "What should change in the marked part?"
            : "Add a note for the team…";

  return (
    <div className="chat">
      {conflict ? (
        <p className="chat__conflict" role="alert">
          This task was changed in another tab. Nothing here is saved until you reload.{" "}
          <button type="button" className="chat__link" onClick={() => window.location.reload()}>
            Reload latest
          </button>
        </p>
      ) : null}
      {stage !== "task" ? (
        <header className="chat__head">
          <p className="chat__title">{task}</p>
          <span className={`chat__saved is-${saveState}`}>
            {saveState === "failed" ? "Not saved — browser storage blocked" : saveState === "saved" ? "Saved in this browser" : ""}
          </span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>
            New task
          </button>
        </header>
      ) : null}

      <div className="chat__layout">
        <section className="chat__stream" aria-live="polite">
          {messages.length === 0 ? (
            <div className="chat__empty">
              <h1>What should the team build?</h1>
              <p>
                Describe the task. Agents brainstorm live, ask the team what’s unclear, show a
                prototype, then build it — everyone steers their own part.
              </p>
              <div className="chat__suggest">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" className="chat__chip" onClick={() => startTask(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {messages.map((m) => (
            <MessageView
              key={m.id}
              msg={m}
              me={me}
              kind={kind}
              questions={questions}
              qList={qList}
              versions={versions}
              stage={stage}
              onAnswer={(q, v) => answer(q, v, me)}
              onEscalate={escalate}
              onTakeOver={(q) => updateQ(q.id, { takenOverBy: me, typing: false })}
              onBuild={build}
              onChange={() => setChangeOpen(true)}
              changeOpen={changeOpen}
              onSubmitChange={requestChange}
              reviewRecords={reviewRecords}
              parts={parts}
              onOffer={takeOffer}
              onReopenCheck={(id) => !reviewBusy && presentReview(id)}
              activeReviewId={activeReviewId}
              reviewBusy={reviewBusy}
              onReview={answerReview}
            />
          ))}
          <div ref={endRef} />
        </section>

        <aside className="chat__side">
          <section aria-label="Progress">
            <p className="chat__side-title">Progress</p>
            <ol className="chat__progress">
              {STAGES.map((st, i) => {
                const state =
                  st.id === "review" && shipped
                    ? "done"
                    : i < stageIdx
                      ? "done"
                      : i === stageIdx
                        ? "current"
                        : "todo";
                return (
                  <li key={st.id} className={`chat__step is-${state}`}>
                    <span className="chat__step-dot" aria-hidden="true">
                      {state === "done" ? "✓" : ""}
                    </span>
                    <span>{st.label}</span>
                    {st.id === "clarify" && stage === "clarify" ? (
                      <em>
                        {Object.values(questions).filter((q) => q.status === "answered").length}/
                        {qList.length}
                      </em>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            {stage === "review" ? (
              <ul className="chat__parts">
                {parts.map((d) => {
                  const rec = reviewRecords[d.id];
                  const current = reviewFocusRef.current === d.id && !shipped;
                  const state = isApproved(rec)
                    ? "done"
                    : rec?.fixingInBackground
                      ? "fixing"
                      : current
                        ? "current"
                        : "todo";
                  return (
                    <li key={d.id} className={`chat__part is-${state}`}>
                      <span>
                        {d.subject}
                        {rec?.reopened ? (
                          <small>
                            V{rec.reopened.from} approved · V{rec.reopened.to} open — {rec.reopened.reason}
                          </small>
                        ) : rec?.stillValid && isApproved(rec) ? (
                          <small>Still valid since V{rec.stillValid.since} — {rec.stillValid.reason}</small>
                        ) : null}
                      </span>
                      {state === "done" && !reviewBusy ? (
                        <button type="button" className="chat__link" onClick={() => reopenPart(d.id)}>
                          reopen
                        </button>
                      ) : (
                        <em>{state === "fixing" ? "fixing" : state === "current" ? "now" : ""}</em>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </section>

          <section aria-label="Tasks">
            <p className="chat__side-title">Tasks</p>
            <div className="chat__tabs" role="tablist" aria-label="Task views">
              {(["mine", "team", "later"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={taskView === v}
                  className={taskView === v ? "is-active" : ""}
                  onClick={() => setTaskView(v)}
                >
                  {v === "mine" ? "My" : v === "team" ? "Team" : "Later"} (
                  {
                    tasks.filter((t) =>
                      v === "later" ? t.status === "later" : t.status === "open" && (v === "team" || t.doer === me),
                    ).length
                  }
                  )
                </button>
              ))}
            </div>
            <ul className="chat__tasks">
              {tasks
                .filter((t) =>
                  taskView === "later"
                    ? t.status === "later"
                    : t.status === "open" && (taskView === "team" || t.doer === me),
                )
                .map((t) => (
                  <li key={t.id}>
                    <strong>{t.title}</strong>
                    <span>
                      {t.doer === null ? "Unassigned" : t.doer === "bot" ? "Bot" : participant(t.doer).name}
                      {t.reason ? ` · ${t.reason}` : ""}
                    </span>
                    <div>
                      {t.partId && stage === "review" ? (
                        <button
                          type="button"
                          className="chat__link"
                          onClick={() => !reviewBusy && presentReview(t.partId!)}
                        >
                          Open check
                        </button>
                      ) : null}
                      {t.doer === null ? (
                        <button type="button" className="chat__link" onClick={() => updateTasks((x) => (x.id === t.id ? { ...x, doer: me } : x))}>
                          I'll take it
                        </button>
                      ) : null}
                      {!t.partId && t.status === "open" ? (
                        <button type="button" className="chat__link" onClick={() => updateTasks((x) => (x.id === t.id ? { ...x, status: "done" } : x))}>
                          Done
                        </button>
                      ) : null}
                      {t.status === "later" ? (
                        <button type="button" className="chat__link" onClick={() => updateTasks((x) => (x.id === t.id ? { ...x, status: "open" } : x))}>
                          Make it a task
                        </button>
                      ) : null}
                    </div>
                  </li>
                ))}
            </ul>
          </section>

          <section aria-label="Team">
            <p className="chat__side-title">Team</p>
            <ul className="chat__team">
              {PARTICIPANTS.map((p) => {
                const open = openFor(p.id);
                const typing = qList.some((q) => q.owner === p.id && questions[q.id]?.typing);
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      className={`chat__member${me === p.id ? " is-me" : ""}`}
                      onClick={() => switchMe(p.id)}
                      title={`Act as ${p.name}`}
                    >
                      <span className="chat__avatar chat__avatar--sm" style={{ background: p.color }}>
                        {p.name[0]}
                      </span>
                      <span className="chat__member-text">
                        <strong>
                          {p.name}
                          {me === p.id ? " (you)" : ""}
                        </strong>
                        <span>
                          {typing ? "answering…" : open > 0 ? `${open} open` : p.role}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>

      <form className="chat__composer" onSubmit={submitDraft}>
        <label className="chat__actas">
          <span className="chat__avatar chat__avatar--sm" style={{ background: participant(me).color }}>
            {participant(me).name[0]}
          </span>
          <select value={me} onChange={(e) => switchMe(e.target.value as ParticipantId)} aria-label="Acting as">
            {PARTICIPANTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          aria-label="Message"
        />
        <button type="submit" className="btn btn--primary" disabled={!draft.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

type ViewProps = {
  msg: Msg;
  me: ParticipantId;
  kind: TaskKind;
  questions: Record<string, QuestionState>;
  qList: ClarifyQuestion[];
  versions: PrototypeVersion[];
  stage: Stage;
  onAnswer: (q: ClarifyQuestion, value: string) => void;
  onEscalate: (q: ClarifyQuestion) => void;
  onTakeOver: (q: ClarifyQuestion) => void;
  onBuild: () => void;
  onChange: () => void;
  changeOpen: boolean;
  onSubmitChange: (note: string) => void;
  reviewRecords: Record<string, StepRecord>;
  parts: DecisionFocus[];
  onOffer: (msgId: string, as: "task" | "later") => void;
  activeReviewId: string | null;
  reviewBusy: boolean;
  onReview: (kind: GateAnswerKind, note?: string, shownVersion?: number) => void;
  onReopenCheck: (partId: string) => void;
};

function MessageView(props: ViewProps) {
  const { msg } = props;
  if (msg.kind === "user" || msg.kind === "team") {
    const p = participant(msg.who);
    return (
      <div className={`chat__msg chat__msg--${msg.kind}${msg.who === props.me ? " is-me" : ""}`}>
        <span className="chat__avatar chat__avatar--sm" style={{ background: p.color }}>
          {p.name[0]}
        </span>
        <div className="chat__bubble">
          <span className="chat__who">{p.name}</span>
          {msg.kind === "team" ? <span className="chat__check">✓ </span> : null}
          {msg.text}
          {msg.kind === "user" && msg.offer ? (
            <span className="chat__offer">
              {msg.offer.taken ? (
                <em>{msg.offer.taken === "task" ? "Added as task" : "Parked for later"}</em>
              ) : (
                <>
                  <button type="button" onClick={() => props.onOffer(msg.id, "task")}>
                    As task ·{" "}
                    {msg.offer.doer === null ? "anyone" : msg.offer.doer === "bot" ? "Bot" : participant(msg.offer.doer).name}
                  </button>
                  <button type="button" onClick={() => props.onOffer(msg.id, "later")}>
                    Later
                  </button>
                </>
              )}
            </span>
          ) : null}
        </div>
      </div>
    );
  }
  if (msg.kind === "agent") {
    return (
      <div className="chat__msg chat__msg--agent">
        <span className="chat__avatar chat__avatar--sm chat__avatar--agent">AI</span>
        <div className="chat__bubble">{msg.text}</div>
      </div>
    );
  }
  if (msg.kind === "brainstorm") {
    return (
      <div className="chat__card chat__card--think">
        <p className="chat__card-title">
          <span className={`chat__pulse${msg.done ? " is-done" : ""}`} /> Brainstorming {msg.done ? "· done" : "live…"}
        </p>
        <ul>
          {msg.lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        {msg.ideas?.length ? (
          <ul className="chat__ideas">
            {msg.ideas.map((idea, i) => (
              <li key={`${idea.who}-${i}`}>
                <span className="chat__avatar chat__avatar--sm" style={{ background: participant(idea.who).color }}>
                  {participant(idea.who).name[0]}
                </span>
                <span>
                  <strong>{participant(idea.who).name}:</strong> {idea.text}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  }
  if (msg.kind === "questions") return <QuestionBoard {...props} />;
  if (msg.kind === "prototype") return <PrototypeCard {...props} version={msg.version} />;
  if (msg.kind === "build") {
    return (
      <div className="chat__card chat__card--build">
        <p className="chat__card-title">
          <span className={`chat__pulse${msg.done ? " is-done" : ""}`} /> Building {msg.done ? "· done" : "live…"} · simulated, no real commands run
        </p>
        <ul className="chat__build">
          {msg.lines.map((l) => (
            <li key={l.text}>
              <span>{l.who}</span> {l.text}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (msg.kind === "fixing") {
    return (
      <div className={`chat__card chat__card--fixing${msg.background ? " is-background" : ""}`}>
        <p className="chat__card-title">
          <span className={`chat__pulse${msg.done ? " is-done" : ""}`} />
          {msg.background ? "Fixing in the background" : msg.done ? "Agents report fixed" : "Fixing first"} · {msg.subject} ·
          simulated
        </p>
        <ul>
          {msg.lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <ReviewCard
      {...props}
      focusId={msg.focusId}
      round={msg.round}
      shownVersion={msg.version}
      active={props.activeReviewId === msg.id}
    />
  );
}

function ReviewCard({
  focusId,
  round,
  active,
  reviewRecords,
  parts,
  versions,
  reviewBusy,
  onReview,
  shownVersion,
  me,
  onReopenCheck,
}: ViewProps & { focusId: string; round: number; shownVersion: number; active: boolean }) {
  const [mode, setMode] = useState<"ok_but" | "no" | null>(null);
  const [note, setNote] = useState("");
  const [ticked, setTicked] = useState<string[]>([]);
  const [compare, setCompare] = useState<"before" | "now">("now");
  const focus = parts.find((d) => d.id === focusId) ?? parts[0];
  const idx = parts.findIndex((d) => d.id === focusId);
  const lastRound = round > 0 ? reviewRecords[focusId]?.rounds?.[round - 1] : undefined;
  const carried = reviewRecords[focusId]?.carried ?? [];
  const checksLeft = focus.checkBeforeAnswer.filter((c) => !ticked.includes(c)).length;
  const notMine = Boolean(focus.owner && focus.owner !== me);
  const isProto = focus.preview === "prototype";
  const stale = isProto && versions.length > 0 && shownVersion !== versions.length;
  const viewingOld = compare === "before" && Boolean(reviewRecords[focusId]?.reopened);
  const locked = notMine || stale || viewingOld;
  const decideVersion = isProto ? shownVersion : undefined;
  useEffect(() => {
    setMode(null);
    setNote("");
    setTicked([]);
  }, [me, compare]);

  if (!active) {
    return (
      <p className="chat__review-past">
        Check {idx + 1}: {focus.subject}
        {round > 0 ? ` · round ${round + 1}` : ""}
      </p>
    );
  }

  return (
    <div className="chat__card chat__card--review">
      <p className="chat__card-title">
        Check {idx + 1} of {parts.length} · {focus.role.area} · {focus.role.reviewer}
        {round > 0 ? ` · round ${round + 1}` : ""}
      </p>
      <p className="chat__review-q">{focus.question}</p>
      {carried.length ? (
        <div className="chat__carried">
          <h4>Already applied from earlier checks</h4>
          <ul>
            {carried.map((c) => (
              <li key={`${c.subject}-${c.note}`}>
                {c.subject}: “{c.note}”
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {lastRound ? (
        <div className="chat__delta">
          <div>
            <h4>Your feedback before</h4>
            <p>“{lastRound.feedback}”</p>
          </div>
          <div>
            <h4>What the agents report</h4>
            <ul>
              {lastRound.changes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
      {(() => {
        const reopened = reviewRecords[focusId]?.reopened;
        const nowV = Math.max(1, Math.min(shownVersion, versions.length));
        const v = compare === "before" && reopened ? reopened.from : nowV;
        const ver = versions[v - 1];
        if (!ver) return null;
        const shown = ver.html ? { ...ver, html: highlightPart(ver.html, focus.owner ? focus.id : undefined) } : ver;
        return (
          <div className="chat__review-proto">
            {reopened ? (
              <div className="chat__compare" role="tablist" aria-label="Compare versions">
                <button type="button" role="tab" aria-selected={compare === "before"} className={compare === "before" ? "is-active" : ""} onClick={() => setCompare("before")}>
                  Before · V{reopened.from} (approved)
                </button>
                <button type="button" role="tab" aria-selected={compare === "now"} className={compare === "now" ? "is-active" : ""} onClick={() => setCompare("now")}>
                  Now · V{nowV}
                </button>
                <span>Why again: {reopened.reason}</span>
              </div>
            ) : null}
            <PrototypeView v={shown} title={`${focus.subject} · version ${v}`} />
            <p className="chat__review-caption">
              Prototype version {v} · the amber outline is what you decide on · simulated build, nothing is published
            </p>
          </div>
        );
      })()}
      {notMine ? (
        <p className="chat__notmine">
          This is {focus.role.reviewer}’s check. Only {focus.role.reviewer} can approve it — switch to them in
          Team, or leave a note with @{focus.role.reviewer}.
        </p>
      ) : null}
      {stale ? (
        <p className="chat__notmine">
          This card shows version {shownVersion}; version {versions.length} is current.{" "}
          <button type="button" className="chat__link" onClick={() => onReopenCheck(focusId)}>
            Check the current version
          </button>
        </p>
      ) : viewingOld ? (
        <p className="chat__notmine">You are looking at the approved old version. Switch to “Now” to decide.</p>
      ) : null}
      <fieldset className="chat__checks" disabled={locked}>
        <legend>Required before approving</legend>
        {focus.checkBeforeAnswer.map((c) => (
          <label key={c}>
            <input
              type="checkbox"
              checked={ticked.includes(c)}
              onChange={() => setTicked((t) => (t.includes(c) ? t.filter((x) => x !== c) : [...t, c]))}
            />
            <span>{c}</span>
          </label>
        ))}
      </fieldset>
      {mode ? (
        <form
          className="chat__change"
          onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return;
            onReview(mode, note.trim(), decideVersion);
            setNote("");
            setMode(null);
          }}
        >
          <input
            autoFocus
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={mode === "ok_but" ? "What should change?" : "Why stop?"}
            aria-label={mode === "ok_but" ? "What should change" : "Why stop"}
          />
          <button type="submit" className="btn btn--primary btn--sm" disabled={!note.trim()}>
            Send
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setMode(null)}>
            Back
          </button>
        </form>
      ) : (
        <div className="chat__actions">
          <button
            type="button"
            className="btn btn--primary"
            disabled={reviewBusy || checksLeft > 0 || locked}
            onClick={() => onReview("ok", undefined, decideVersion)}
            title={checksLeft > 0 ? `Tick ${checksLeft} more check${checksLeft === 1 ? "" : "s"} first` : undefined}
          >
            Approve this version
          </button>
          <button type="button" className="btn btn--ghost" disabled={reviewBusy || locked} onClick={() => setMode("ok_but")}>
            Request change
          </button>
          <button type="button" className="btn btn--ghost" disabled={reviewBusy || locked} onClick={() => setMode("no")}>
            Stop
          </button>
          {checksLeft > 0 && !locked ? (
            <span className="chat__hint">
              Tick {checksLeft} more check{checksLeft === 1 ? "" : "s"} to approve
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}

function QuestionBoard({ me, questions, qList, onAnswer, onEscalate, onTakeOver }: ViewProps) {
  const done = qList.filter((q) => questions[q.id]?.status === "answered").length;
  return (
    <div className="chat__card chat__card--questions">
      <p className="chat__card-title">
        Questions for the team · {done}/{qList.length} answered
      </p>
      <div className="chat__qgrid">
        {qList.map((q) => {
          const s = questions[q.id];
          if (!s) return null;
          const owner = participant(q.owner);
          const mine = q.owner === me || s.takenOverBy === me;
          return (
            <div
              key={q.id}
              className={`chat__q${mine && s.status === "open" ? " is-mine" : ""}${s.status === "answered" ? " is-answered" : ""}`}
              style={{ borderTopColor: owner.color }}
            >
              <p className="chat__q-meta">
                <span style={{ color: owner.color }}>{q.topic}</span> · for {owner.name}
                {q.askedBy ? <> · asked by {participant(q.askedBy).name}</> : null}
                {mine && s.status === "open" ? <strong className="chat__q-you"> · you</strong> : null}
              </p>
              <p className="chat__q-text">{q.text}</p>
              {s.opinions.length > 0 ? (
                <ul className="chat__opinions">
                  {s.opinions.map((o) => (
                    <li key={o.who}>
                      <strong>{participant(o.who).name}:</strong> {o.text}
                    </li>
                  ))}
                </ul>
              ) : null}
              {s.status === "answered" ? (
                <p className="chat__q-answer">
                  ✓ {s.answer} <span>— {participant(s.by ?? q.owner).name}</span>
                </p>
              ) : mine ? (
                <>
                  <div className="chat__options">
                    {q.options.map((o) => (
                      <button key={o} type="button" className="chat__chip" onClick={() => onAnswer(q, o)}>
                        {o}
                      </button>
                    ))}
                  </div>
                  {!s.escalated ? (
                    <button type="button" className="chat__link" onClick={() => onEscalate(q)}>
                      Escalate — ask the team’s opinion
                    </button>
                  ) : (
                    <p className="chat__muted">Escalated · team is weighing in</p>
                  )}
                </>
              ) : (
                <p className="chat__muted">
                  {s.typing ? `${owner.name} is answering…` : `Waiting for ${owner.name}`}
                  {" · "}
                  <button type="button" className="chat__link" onClick={() => onTakeOver(q)}>
                    Answer instead
                  </button>
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PrototypeCard({
  versions,
  version,
  stage,
  onBuild,
  onChange,
  changeOpen,
  onSubmitChange,
}: ViewProps & { version: number }) {
  const [note, setNote] = useState("");
  const v = versions[version];
  if (!v) return null;
  const latest = version === versions.length - 1;
  return (
    <div className={`chat__card chat__card--proto${latest ? "" : " is-old"}`}>
      <p className="chat__card-title">
        Prototype · version {version + 1}
        {latest ? "" : " (older)"}
      </p>
      {v.feedback ? (
        <div className="chat__delta">
          <div>
            <h4>Your feedback</h4>
            <p>“{v.feedback}”</p>
          </div>
          <div>
            <h4>What changed</h4>
            <ul>
              {(v.changes ?? []).map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
      <PrototypeView v={v} title={`Prototype v${version + 1}`} />
      {latest && stage === "prototype" ? (
        changeOpen ? (
          <form
            className="chat__change"
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim()) onSubmitChange(note.trim());
              setNote("");
            }}
          >
            <input
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. lighter look and a bigger headline"
              aria-label="What should change"
            />
            <button type="submit" className="btn btn--primary btn--sm" disabled={!note.trim()}>
              Update prototype
            </button>
          </form>
        ) : (
          <div className="chat__actions">
            <button type="button" className="btn btn--primary" onClick={onBuild}>
              Looks right — build it
            </button>
            <button type="button" className="btn btn--ghost" onClick={onChange}>
              Change something
            </button>
          </div>
        )
      ) : null}
    </div>
  );
}

function PrototypeView({ v, title }: { v: PrototypeVersion; title: string }) {
  if (v.html) {
    return <iframe className="chat__proto" title={title} srcDoc={v.html} sandbox="allow-scripts" />;
  }
  return (
    <ol className="chat__pmap">
      {(v.steps ?? []).map((st) => {
        const p = participant(st.owner);
        return (
          <li key={st.label} style={{ borderColor: p.color }}>
            <span>{st.label}</span>
            <em style={{ color: p.color }}>{p.name}</em>
          </li>
        );
      })}
    </ol>
  );
}
