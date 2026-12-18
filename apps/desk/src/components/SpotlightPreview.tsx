import { useCallback, useEffect, useRef } from "react";
import type { JobStatus } from "@loop-desk/shared";
import type { DecisionFocus, MarkMode } from "../decisions";
import { STATIC_ARTEFACT_URL, isStaticArtefactFallback } from "../job";

type Props = {
  focus: DecisionFocus;
  mode: MarkMode;
  /** Changes when a build lands so the preview reloads */
  reloadKey: string;
  job: JobStatus | null;
  probing: boolean;
  onRetry: () => void;
  /** Inline in chat: no live-site chip, smaller frame */
  compact?: boolean;
};

const MARK_STYLE_ID = "loopdesk-mark-style";

const MARK_CSS = `
[data-loopdesk-mark] {
  position: relative;
  z-index: 5;
  outline: 3px solid var(--ld-c);
  outline-offset: 6px;
  border-radius: 10px;
  transition: outline-color .3s ease, box-shadow .4s ease;
}
[data-loopdesk-mark][data-loopdesk-tag]::after {
  content: attr(data-loopdesk-tag);
  position: absolute;
  left: -6px;
  padding: .32rem .6rem;
  border-radius: 999px;
  background: var(--ld-c);
  color: #12110d;
  font: 700 11px/1.1 system-ui, sans-serif;
  letter-spacing: .02em;
  text-transform: none;
  white-space: nowrap;
  pointer-events: none;
  z-index: 6;
}
[data-loopdesk-place="above"]::after { bottom: calc(100% + 12px); }
[data-loopdesk-place="below"]::after { top: calc(100% + 12px); }
[data-loopdesk-mode="decide"] { --ld-c: #f5b83d; box-shadow: 0 0 0 100vmax rgba(6, 8, 7, .42); }
[data-loopdesk-mode="build"] { --ld-c: #5fd3bc; animation: loopdesk-pulse 1.1s ease-in-out infinite; }
[data-loopdesk-mode="blocked"] { --ld-c: #ff8a7a; }
[data-loopdesk-mode="intro"] { --ld-c: rgba(255, 255, 255, .55); }
@keyframes loopdesk-pulse { 50% { outline-color: rgba(95, 211, 188, .15); } }
@media (prefers-reduced-motion: reduce) { [data-loopdesk-mode="build"] { animation: none; } }
`;

const TAG_PREFIX: Record<MarkMode, string> = {
  decide: "Decide",
  build: "Building",
  blocked: "Stopped",
  intro: "Deliverable",
};

function applyMark(doc: Document, focus: DecisionFocus, mode: MarkMode) {
  if (!doc.getElementById(MARK_STYLE_ID)) {
    const style = doc.createElement("style");
    style.id = MARK_STYLE_ID;
    style.textContent = MARK_CSS;
    doc.head.appendChild(style);
  }

  for (const el of Array.from(doc.querySelectorAll("[data-loopdesk-mark]"))) {
    el.removeAttribute("data-loopdesk-mark");
    el.removeAttribute("data-loopdesk-mode");
    el.removeAttribute("data-loopdesk-tag");
    el.removeAttribute("data-loopdesk-place");
  }

  if (focus.needsBookingClick && mode !== "intro") {
    const button = doc.querySelector<HTMLButtonElement>("#book-ride");
    if (button && !button.disabled) button.click();
  }

  const target = doc.querySelector(mode === "intro" ? ".hero-copy" : focus.selector);
  if (!target) return;
  target.setAttribute("data-loopdesk-mark", "");
  target.setAttribute("data-loopdesk-mode", mode);
  if (focus.tagPlacement !== "none" && mode !== "intro") {
    target.setAttribute("data-loopdesk-tag", `${TAG_PREFIX[mode]} · ${focus.subject}`);
    target.setAttribute("data-loopdesk-place", focus.tagPlacement);
  }
  target.scrollIntoView({ block: "center", behavior: "smooth" });
}

export function SpotlightPreview({
  focus,
  mode,
  reloadKey,
  job,
  probing,
  onRetry,
  compact = false,
}: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  const mark = useCallback(() => {
    try {
      const doc = frameRef.current?.contentDocument;
      if (doc?.body) applyMark(doc, focus, mode);
    } catch {
      /* cross-origin or not loaded yet — preview still shows, just unmarked */
    }
  }, [focus, mode]);

  useEffect(() => {
    mark();
  }, [mark]);

  const liveUrl =
    job?.artefactUrl && !isStaticArtefactFallback(job.artefactUrl)
      ? job.artefactUrl
      : null;

  const caption =
    mode === "intro"
      ? "This is the deliverable agents will work on."
      : mode === "build"
        ? "Teal pulse = what agents are changing right now."
        : mode === "blocked"
          ? "Red outline = what you stopped."
          : "Amber = what you are deciding on. You can click it.";

  return (
    <section
      className={`spotlight spotlight--${mode}${compact ? " spotlight--compact" : ""}`}
      aria-label="Deliverable preview"
    >
      <header className="spotlight__head">
        <div>
          <p className="spotlight__eyebrow">Deliverable · SPEICHE landing</p>
          <p className="spotlight__where" aria-label="Marked element">
            {mode === "intro"
              ? "Whole first screen"
              : focus.where.map((part, i) => (
                  <span key={part}>
                    {i > 0 ? <span className="spotlight__sep">›</span> : null}
                    {part}
                  </span>
                ))}
          </p>
        </div>
        <div className="spotlight__live" hidden={compact}>
          {probing ? (
            <span className="chip chip--muted">Checking :4173…</span>
          ) : liveUrl ? (
            <a className="chip chip--ok" href={liveUrl} target="_blank" rel="noreferrer">
              Live site ↗
            </a>
          ) : (
            <button type="button" className="chip chip--warn" onClick={onRetry}>
              Live site offline · retry
            </button>
          )}
        </div>
      </header>

      <div className="spotlight__frame">
        <iframe
          key={reloadKey}
          ref={frameRef}
          title="SPEICHE landing preview"
          src={STATIC_ARTEFACT_URL}
          onLoad={mark}
        />
      </div>
      <p className="spotlight__caption">
        <span className={`spotlight__swatch spotlight__swatch--${mode}`} aria-hidden="true" />
        {caption}
      </p>
    </section>
  );
}
