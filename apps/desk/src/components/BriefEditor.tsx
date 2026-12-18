import { useEffect, useState } from "react";
import type { ClientBrief } from "@loop-desk/shared";
import { normalizeClientBrief } from "@loop-desk/shared";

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
        <p>Paste or edit the brief — agents plan a BlockStatus roadmap from it.</p>
      </header>

      <label className="field">
        <span>Paste brief (title, summary, then acceptance lines)</span>
        <textarea
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          rows={3}
          placeholder={"Imploa Demo Landing\nClickable client artefact…\nDesk shows blocks\nArtefact preview visible"}
        />
      </label>
      <button type="button" className="btn btn--ghost" onClick={applyPaste} disabled={!paste.trim()}>
        Apply paste into fields
      </button>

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
            placeholder={"Desk shows roadmap and gate answers\nArtefact preview visible"}
          />
        </label>
        <button type="submit" className="primary">
          Plan blocks from brief
        </button>
      </form>
    </section>
  );
}
