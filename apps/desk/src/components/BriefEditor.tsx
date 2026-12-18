import { useEffect, useState } from "react";
import type { ClientBrief } from "@loop-desk/shared";
import { normalizeClientBrief } from "@loop-desk/shared";
import { importBriefFromMazed } from "../mazed";

type Props = {
  brief: ClientBrief;
  onPlan: (brief: ClientBrief) => void;
};

export function BriefEditor({ brief, onPlan }: Props) {
  const [title, setTitle] = useState(brief.title);
  const [summary, setSummary] = useState(brief.summary);
  const [acceptanceText, setAcceptanceText] = useState(
    brief.acceptance.join("\n"),
  );
  const [paste, setPaste] = useState("");
  const [importing, setImporting] = useState(false);
  const [importNote, setImportNote] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const acceptanceKey = brief.acceptance.join("\n");
  useEffect(() => {
    setTitle(brief.title);
    setSummary(brief.summary);
    setAcceptanceText(acceptanceKey);
  }, [brief.id, brief.title, brief.summary, acceptanceKey]);

  function applyPaste() {
    const text = paste.trim();
    if (!text) return;
    const lines = text
      .split(/\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    setTitle(lines[0] ?? title);
    setSummary(lines[1] ?? summary);
    if (lines.length > 2) {
      setAcceptanceText(lines.slice(2).join("\n"));
    }
    setPaste("");
    setImportNote(null);
    setImportError(null);
  }

  async function importFromMazed() {
    setImporting(true);
    setImportError(null);
    setImportNote(null);
    try {
      const { brief: next, mode } = await importBriefFromMazed(paste);
      setTitle(next.title);
      setSummary(next.summary);
      setAcceptanceText(next.acceptance.join("\n"));
      setPaste("");
      setImportNote(
        mode === "api"
          ? "Imported via Mazed API (Percept-1)."
          : "Imported via Mazed mock (no MAZED_API_KEY).",
      );
      onPlan(next);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : String(err));
    } finally {
      setImporting(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next = normalizeClientBrief({
      id: brief.id.startsWith("brief-") ? undefined : brief.id,
      title,
      summary,
      acceptanceText,
      source: "manual",
    });
    onPlan(next);
  }

  return (
    <section className="panel panel--brief-edit" aria-labelledby="brief-edit-heading">
      <header className="panel__head">
        <h2 id="brief-edit-heading">Client brief</h2>
        <p>
          Paste a voice transcript, import from Mazed, or edit — agents plan a
          BlockStatus roadmap from it.
        </p>
      </header>

      <label className="field">
        <span>Paste brief or Mazed transcript (title, summary, then acceptance lines)</span>
        <textarea
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          rows={3}
          placeholder={
            "Imploa Demo Landing\nClickable client artefact…\nDesk shows blocks\nArtefact preview visible"
          }
        />
      </label>
      <div className="brief-actions">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={applyPaste}
          disabled={!paste.trim()}
        >
          Apply paste into fields
        </button>
        <button
          type="button"
          className="btn btn--mazed"
          onClick={() => void importFromMazed()}
          disabled={importing}
        >
          {importing ? "Importing…" : "Import from Mazed"}
        </button>
      </div>
      {importNote ? <p className="brief-import-note">{importNote}</p> : null}
      {importError ? (
        <p className="brief-import-error" role="alert">
          {importError}
        </p>
      ) : null}

      <form className="brief-form" onSubmit={submit}>
        <label className="field">
          <span>Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Client job title"
          />
        </label>
        <label className="field">
          <span>Summary</span>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={3}
            placeholder="What should the loop deliver?"
          />
        </label>
        <label className="field">
          <span>Acceptance (one per line)</span>
          <textarea
            value={acceptanceText}
            onChange={(e) => setAcceptanceText(e.target.value)}
            rows={4}
            placeholder={
              "Desk shows roadmap and gate answers\nArtefact preview visible"
            }
          />
        </label>
        <button type="submit" className="primary">
          Plan blocks from brief
        </button>
      </form>
    </section>
  );
}
