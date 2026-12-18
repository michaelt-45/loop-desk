import type { JobStatus } from "@loop-desk/shared";
import { jobStateLabel } from "../labels";

type Props = {
  job: JobStatus;
  probing?: boolean;
  onRetry?: () => void;
};

export function ArtefactPreview({ job, probing = false, onRetry }: Props) {
  const url = job.artefactUrl;
  const showFrame = Boolean(url) && job.state !== "offline" && job.state !== "error";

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
          {probing ? <span className="muted"> · checking landing…</span> : null}
        </p>
      </header>

      {job.state === "error" || job.state === "offline" ? (
        <div className="empty fail" role="status">
          <h3>{job.state === "offline" ? "Landing offline" : "Job error"}</h3>
          <p>
            {job.state === "offline"
              ? "SPEICHE landing is offline — preview paused. Brief, roadmap, and gates still work."
              : "Client job hit an error — preview paused. You can still answer the gate."}
          </p>
          {job.error ? <p className="muted">{job.error}</p> : null}
          {url ? (
            <p className="muted">
              Expected:{" "}
              <a href={url} target="_blank" rel="noreferrer">
                {url}
              </a>{" "}
              · start with <code>cd packages/client-job && npm start</code>
            </p>
          ) : null}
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
              {url}
            </a>
            <span className="muted">opens externally · live iframe below</span>
          </div>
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
