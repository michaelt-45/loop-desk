import type { Attention } from "../attention";

type Props = {
  attention: Attention;
};

export function NeedsYouBar({ attention }: Props) {
  function jump() {
    if (!attention.targetId) return;
    const el = document.getElementById(attention.targetId);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div
      className={`needs-you needs-you--${attention.mode}${attention.needsYou ? " is-urgent" : ""}`}
      role="status"
      aria-live="polite"
    >
      <div className="needs-you__body">
        <span className="needs-you__pulse" aria-hidden="true" />
        <div>
          {attention.youAre ? (
            <p className="needs-you__you">{attention.youAre}</p>
          ) : null}
          <strong className="needs-you__title">{attention.title}</strong>
          <p className="needs-you__detail">{attention.detail}</p>
        </div>
      </div>
      {attention.cta && attention.targetId ? (
        <button type="button" className="needs-you__cta" onClick={jump}>
          {attention.cta}
        </button>
      ) : null}
    </div>
  );
}
