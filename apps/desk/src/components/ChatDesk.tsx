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
  questionsFor,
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
import { clearChat, loadChat, onOtherTabChange, saveChat } from "../chatPersist";
import { fixLines, isApproved, resolveGate, type StepRecord } from "../reviewFlow";
import { SpotlightPreview } from "./SpotlightPreview";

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
  | { id: string; kind: "user"; who: ParticipantId; text: string }
  | { id: string; kind: "agent"; text: string }
  | { id: string; kind: "team"; who: ParticipantId; text: string }
  | { id: string; kind: "brainstorm"; lines: string[]; done: boolean }
  | { id: string; kind: "questions" }
  | { id: string; kind: "prototype"; version: number }
  | { id: string; kind: "build"; lines: { who: string; text: string }[]; done: boolean }
  | { id: string; kind: "review"; focusId: string; round: number }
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
  partsMode: "example" | "criteria";
  added: DecisionFocus[];
};

function isSnapshot(s: unknown): s is ChatSnapshot {
  const v = s as ChatSnapshot;
  return Boolean(v && typeof v.task === "string" && Array.isArray(v.messages) && typeof v.stage === "string");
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

  const qList: ClarifyQuestion[] = questionsFor(kind);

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
  }, [messages, questions, versions, reviewRecords, activeReviewId, shipped, parts, stage, me]);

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
      partsMode: partsRef.current[0]?.preview === "prototype" ? "criteria" : "example",
      added: partsRef.current.filter((p) => p.added).map(({ keywords: _k, ...rest }) => rest),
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
    const base =
      snap.partsMode === "criteria"
        ? criteriaChecks(snap.task, snap.kind, questionsFor(snap.kind), answersOf(qs))
        : DECISIONS;
    partsRef.current = [...base, ...(snap.added ?? [])];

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
      later(() => (allAnswered ? showPrototype() : scheduleTeammates(questionsFor(snap.kind))), 300);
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
    push({ id: bId, kind: "brainstorm", lines: [], done: false });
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
    const qs = questionsFor(k);
    const init: Record<string, QuestionState> = {};
    for (const q of qs) init[q.id] = { status: "open", opinions: [] };
    qRef.current = init;
    setQuestions(init);
    setStage("clarify");
    push({
      kind: "agent",
      text: `I need ${qs.length} answers before building. I split them by role, so everyone answers at the same time. Not sure? Escalate and the others weigh in.`,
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
    const useExample = kindRef.current === "website" && /speiche/i.test(taskRef.current);
    const list = useExample
      ? DECISIONS
      : criteriaChecks(taskRef.current, kindRef.current, questionsFor(kindRef.current), currentAnswers());
    partsRef.current = list;
    setPartsState(list);
    const result = kindRef.current === "process" ? "process map" : "prototype";
    push({
      kind: "agent",
      text: useExample
        ? `Built (simulated). Now ${list.length} checks, one part at a time — the part is marked amber in the SPEICHE example.`
        : `Built (simulated). Now ${list.length} checks — one per agreed answer, against the latest ${result}.`,
    });
    presentReview(list[0].id);
  }

  function presentReview(focusId: string) {
    reviewFocusRef.current = focusId;
    const rounds = recordsRef.current[focusId]?.rounds?.length ?? 0;
    const id = nextId();
    push({ id, kind: "review", focusId, round: rounds });
    setActiveReviewId(id);
    setReviewBusy(false);
  }

  function setRecords(next: Record<string, StepRecord>) {
    recordsRef.current = next;
    setReviewRecords(next);
  }

  function answerReview(answerKind: GateAnswerKind, note?: string) {
    const focus = partsRef.current.find((d) => d.id === reviewFocusRef.current) ?? partsRef.current[0];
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
        const preview = partsRef.current[0]?.preview;
        partsRef.current = [...partsRef.current, { ...ripple.added, preview }];
        setPartsState(partsRef.current);
      }
      const lines = [
        ...ripple.touched.map(({ part, settled, wasApproved }) =>
          settled
            ? `${part.subject}: changed too — your note says enough, so no separate check.`
            : wasApproved
              ? `${part.subject}: changed too — you approved it before, so it comes back for a quick look.`
              : `${part.subject}: changed too — you'll see it with this note already applied.`,
        ),
        ...(ripple.added ? [`New check added at the end: ${ripple.added.subject.replace(/^New: /, "")}.`] : []),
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
      [id]: { ...recordsRef.current[id], answer: undefined, settledBy: undefined, reverted: true },
    });
    push({ kind: "agent", text: `Reopened the ${d.subject}. Other parts stay as they are.` });
    presentReview(id);
  }

  function switchMe(id: ParticipantId) {
    meRef.current = id;
    setMe(id);
    if (stage === "clarify") scheduleTeammates(questionsFor(kindRef.current));
  }

  function submitDraft(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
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
    if (stage === "prototype") {
      requestChange(text);
      return;
    }
    if (stage === "review" && activeReviewId && !reviewBusy) {
      answerReview("ok_but", text);
      return;
    }
    push({ kind: "user", who: me, text });
    later(() => push({ kind: "agent", text: "Noted — it goes into the brief for the next round." }), 500);
  }

  const stageIdx = STAGES.findIndex((s) => s.id === stage);
  const openFor = (id: ParticipantId) =>
    qList.filter((q) => questions[q.id]?.status === "open" && q.owner === id).length;

  const placeholder =
    stage === "task"
      ? "Describe what you want to build or change…"
      : stage === "clarify"
        ? "Type your own answer to your open question…"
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
            {stage === "review" && kind === "website" ? (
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
                        {rec?.settledBy ? <small> · covered by your note on {rec.settledBy.subject}</small> : null}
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
        <span className="chat__avatar chat__avatar--sm" style={{ background: participant(me).color }}>
          {participant(me).name[0]}
        </span>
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
  activeReviewId: string | null;
  reviewBusy: boolean;
  onReview: (kind: GateAnswerKind, note?: string) => void;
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
  return <ReviewCard {...props} focusId={msg.focusId} round={msg.round} active={props.activeReviewId === msg.id} />;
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
}: ViewProps & { focusId: string; round: number; active: boolean }) {
  const [mode, setMode] = useState<"ok_but" | "no" | null>(null);
  const [note, setNote] = useState("");
  const [ticked, setTicked] = useState<string[]>([]);
  const focus = parts.find((d) => d.id === focusId) ?? parts[0];
  const idx = parts.findIndex((d) => d.id === focusId);
  const lastRound = round > 0 ? reviewRecords[focusId]?.rounds?.[round - 1] : undefined;
  const carried = reviewRecords[focusId]?.carried ?? [];
  const checksLeft = focus.checkBeforeAnswer.filter((c) => !ticked.includes(c)).length;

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
      {focus.preview === "prototype" ? (
        <div className="chat__review-proto">
          {versions.length ? <PrototypeView v={versions[versions.length - 1]} title={focus.subject} /> : null}
          <p className="chat__review-caption">
            Version {versions.length} of your prototype · simulated build, nothing is published
          </p>
        </div>
      ) : (
        <>
          <SpotlightPreview
            focus={focus}
            mode="decide"
            reloadKey={`${focusId}-${round}`}
            job={null}
            probing={false}
            onRetry={() => undefined}
            compact
          />
          <p className="chat__review-caption">
            SPEICHE example · fixed demo copy — requested changes are described, not re-rendered
          </p>
        </>
      )}
      <fieldset className="chat__checks">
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
            onReview(mode, note.trim());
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
            disabled={reviewBusy || checksLeft > 0}
            onClick={() => onReview("ok")}
            title={checksLeft > 0 ? `Tick ${checksLeft} more check${checksLeft === 1 ? "" : "s"} first` : undefined}
          >
            Approve this version
          </button>
          <button type="button" className="btn btn--ghost" disabled={reviewBusy} onClick={() => setMode("ok_but")}>
            Request change
          </button>
          <button type="button" className="btn btn--ghost" disabled={reviewBusy} onClick={() => setMode("no")}>
            Stop
          </button>
          {checksLeft > 0 ? (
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
