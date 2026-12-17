// Beispiel-Tools: eines lesend (frei), eines schreibend (Freigabe). Kopieren und anpassen.
import { LookupNotesInput, SaveNoteInput } from "../../../shared/schemas";
import { wrapUntrusted } from "../fremdinhalt";
import { defineTool } from "../tool";

export const lookupNotes = defineTool({
  name: "lookup_notes",
  description:
    "Durchsucht gespeicherte Notizen (leere Suche = alle). Gibt Fremdinhalt im Umschlag zurück.",
  inputSchema: LookupNotesInput,
  run: ({ query }, { store }) => {
    const notes = store.listNotes(query);
    if (notes.length === 0) return "Keine Notizen gefunden.";
    return notes.map((n) => wrapUntrusted(`${n.title}\n${n.body}`, `notiz-${n.id}`)).join("\n");
  },
});

export const saveNote = defineTool({
  name: "save_note",
  description: "Speichert eine Notiz dauerhaft. Wirkt nach außen, braucht Freigabe des Nutzers.",
  inputSchema: SaveNoteInput,
  needsApproval: true,
  run: ({ title, body }, { store }) => {
    const note = store.addNote(title, body);
    return `Notiz #${note.id} gespeichert.`;
  },
});
