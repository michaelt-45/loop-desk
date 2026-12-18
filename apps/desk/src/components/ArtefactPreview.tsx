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
          <span className="panel__eyebrow">Step 4 · Result</span>
          <h2 id="preview-heading">Deliverable preview</h2>
        </div>
        <p>
          Status:{" "}
          <span className={`pill state-job-${job.state}`}>{jobStateLabel[job.state]}</span>
          {usingFallback ? (
            <span className="muted"> · offline copy inside Desk</span>
          ) : null}
          {probing ? <span className="muted"> · checking site…</span> : null}
        </p>
      </header>

      {job.state === "error" ? (
        <div className="empty fail" role="status">
          <h3>Something went wrong</h3>
          <p>Preview paused. You can still send a decision above.</p>
          {job.error ? <p className="muted">{job.error}</p> : null}
          {onRetry ? (
            <button type="button" className="btn btn--ghost" onClick={onRetry} disabled={probing}>
              {probing ? "Checking…" : "Check again"}
            </button>
          ) : null}
        </div>
      ) : job.state === "offline" && !usingFallback ? (
        <div className="empty fail" role="status">
          <h3>Website offline</h3>
          <p>
            The live SPEICHE site is down and no backup copy is available. You can
            still edit the brief and send decisions.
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
          <h3>Waiting for the website</h3>
          <p>
            Nothing to show yet. When agents finish a deliverable, the site preview
            appears here.
          </p>
        </div>
      ) : (
        <div className="preview">
          <div className="preview__bar">
            <a href={url} target="_blank" rel="noreferrer">
              {usingFallback ? "Backup SPEICHE copy (inside Desk)" : url}
            </a>
            <span className="muted">
              {usingFallback
                ? "live site optional · backup shown below"
                : "opens in a new tab · live preview below"}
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
                title="Website preview"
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
