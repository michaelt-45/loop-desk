// Repo-Interface + Memory-Implementierung. Kein DB-Server nötig; später austauschbar.
export interface Note {
  id: number;
  title: string;
  body: string;
  createdAt: string;
}

export interface Store {
  addNote(title: string, body: string): Note;
  listNotes(query?: string): Note[];
}

export class MemoryStore implements Store {
  private notes: Note[] = [];
  private nextId = 1;

  addNote(title: string, body: string): Note {
    const note = { id: this.nextId++, title, body, createdAt: new Date().toISOString() };
    this.notes.push(note);
    return note;
  }

  listNotes(query = ""): Note[] {
    const q = query.trim().toLowerCase();
    if (!q) return [...this.notes];
    return this.notes.filter((n) => `${n.title}\n${n.body}`.toLowerCase().includes(q));
  }
}
