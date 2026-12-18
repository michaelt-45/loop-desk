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
          ? "Loaded from Mazed — work steps planned."
          : "Loaded with Mazed demo mode (no API key) — work steps planned.",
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
    <section
      id="brief-panel"
      className="panel panel--brief-edit"
      aria-labelledby="brief-edit-heading"
    >
      <header className="panel__head">
        <div>
          <span className="panel__eyebrow">Step 1</span>
          <h2 id="brief-edit-heading">Job brief</h2>
        </div>
        <p>
          Describe any job in plain language — a landing page, a product change,
          or an internal process. Agents turn it into work steps; you only decide
          later.
        </p>
      </header>

      <label className="field">
        <span>
          Quick paste (optional): line 1 = title, line 2 = summary, more lines =
          “done when”
        </span>
        <textarea
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          rows={3}
          placeholder={
            "Bike shop landing page\nShow a Vienna workshop and a book button\nPreview visible in Desk\nGate answers work"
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
          Fill fields from paste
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
            placeholder="Short name for this job"
          />
        </label>
        <label className="field">
          <span>Summary</span>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={3}
            placeholder="What should the agents deliver?"
          />
        </label>
        <label className="field">
          <span>Done when (one goal per line)</span>
          <textarea
            value={acceptanceText}
            onChange={(e) => setAcceptanceText(e.target.value)}
            rows={4}
            placeholder={"Website preview visible\nYou can answer ok / no at the gate"}
          />
        </label>
        <button type="submit" className="primary">
          Create work steps from brief
        </button>
      </form>
    </section>
  );
}
