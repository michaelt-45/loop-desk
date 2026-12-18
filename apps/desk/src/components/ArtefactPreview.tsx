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
        <h2 id="preview-heading">Artefakt</h2>
        <p>
          Job-Status:{" "}
          <span className={`pill state-job-${job.state}`}>{jobStateLabel[job.state]}</span>
          {probing ? <span className="muted"> · prüfe Landing…</span> : null}
        </p>
      </header>

      {job.state === "error" || job.state === "offline" ? (
        <div className="empty fail" role="status">
          <p>
            {job.state === "offline"
              ? "Client-Job offline — Vorschau nicht verfügbar."
              : "Client-Job Fehler."}
          </p>
          {job.error ? <p className="muted">{job.error}</p> : null}
          {url ? (
            <p className="muted">
              Erwartete URL:{" "}
              <a href={url} target="_blank" rel="noreferrer">
                {url}
              </a>
            </p>
          ) : null}
          {onRetry ? (
            <button type="button" className="btn btn--ghost" onClick={onRetry} disabled={probing}>
              {probing ? "Prüfe…" : "Erneut prüfen"}
            </button>
          ) : null}
        </div>
      ) : !url ? (
        <div className="empty" role="status">
          <p>Noch keine ArtefactUrl — Client-Job liefert den Link via getJobStatus().</p>
        </div>
      ) : (
        <div className="preview">
          <div className="preview__bar">
            <a href={url} target="_blank" rel="noreferrer">
              {url}
            </a>
            <span className="muted">öffnet extern · iframe unten</span>
          </div>
          {showFrame ? (
            <iframe
              className="preview__frame"
              title="Artefakt-Vorschau"
              src={url}
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            />
          ) : null}
        </div>
      )}
    </section>
  );
}
