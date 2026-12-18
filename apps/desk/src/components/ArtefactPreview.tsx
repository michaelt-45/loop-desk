import type { JobStatus } from "@loop-desk/shared";
import { isStaticArtefactFallback } from "../job";
import { jobStateLabel } from "../labels";

type Props = {
  job: JobStatus;
  probing?: boolean;
  onRetry?: () => void;
};

export function ArtefactPreview({ job, probing = false, onRetry }: Props) {
  const url = job.artefactUrl;
  const usingFallback = isStaticArtefactFallback(url);
  const showFrame =
    Boolean(url) && job.state !== "error" && (job.state !== "offline" || usingFallback);

  return (
    <section className="panel panel--preview" aria-labelledby="preview-heading">
      <header className="panel__head">
        <div>
          <span className="panel__eyebrow">Client artefact</span>
          <h2 id="preview-heading">Preview</h2>
        </div>
        <p>
          Job status:{" "}
          <span className={`pill state-job-${job.state}`}>{jobStateLabel[job.state]}</span>
          {usingFallback ? (
            <span className="muted"> · bundled fallback</span>
          ) : null}
          {probing ? <span className="muted"> · checking landing…</span> : null}
        </p>
      </header>

      {job.state === "error" ? (
        <div className="empty fail" role="status">
          <h3>Job error</h3>
          <p>Client job hit an error — preview paused. You can still answer the gate.</p>
          {job.error ? <p className="muted">{job.error}</p> : null}
          {onRetry ? (
            <button type="button" className="btn btn--ghost" onClick={onRetry} disabled={probing}>
              {probing ? "Checking…" : "Check again"}
            </button>
          ) : null}
        </div>
      ) : job.state === "offline" && !usingFallback ? (
        <div className="empty fail" role="status">
          <h3>Landing offline</h3>
          <p>
            SPEICHE landing is offline and no bundled fallback is available. Brief,
            roadmap, and gates still work.
          </p>
          {job.error ? <p className="muted">{job.error}</p> : null}
          {onRetry ? (
            <button type="button" className="btn btn--ghost" onClick={onRetry} disabled={probing}>
              {probing ? "Checking…" : "Check again"}
            </button>
          ) : null}
        </div>
      ) : !url ? (
        <div className="empty" role="status">
          <h3>Waiting for artefact</h3>
          <p>
            No artefact URL yet. When the client job is ready, Desk will iframe it
            here via <code>getJobStatus()</code>.
          </p>
        </div>
      ) : (
        <div className="preview">
          <div className="preview__bar">
            <a href={url} target="_blank" rel="noreferrer">
              {usingFallback ? "Bundled SPEICHE (/artefact/index.html)" : url}
            </a>
            <span className="muted">
              {usingFallback
                ? "static fallback · live :4173 optional"
                : "opens externally · live iframe below"}
            </span>
          </div>
          {usingFallback && job.error ? (
            <p className="preview__note muted" role="status">
              {job.error}
              {onRetry ? (
                <>
                  {" "}
                  <button
                    type="button"
                    className="btn btn--ghost btn--inline"
                    onClick={onRetry}
                    disabled={probing}
                  >
                    {probing ? "Checking…" : "Try live again"}
                  </button>
                </>
              ) : null}
            </p>
          ) : null}
          {showFrame ? (
            <div className="preview__stage">
              <iframe
                className="preview__frame"
                title="Artefact preview"
                src={url}
                sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              />
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
