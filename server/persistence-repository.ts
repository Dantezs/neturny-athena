export interface NoteRecord {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PreferencesRecord {
  userId: string;
  theme: 'light' | 'dark';
  accent: 'salmao' | 'azul' | 'verde' | 'violeta' | 'ambar' | 'prata';
  updatedAt: Date;
}

export interface PersistenceRepository {
  listNotes(userId: string): Promise<NoteRecord[]>;
  findNote(userId: string, id: string): Promise<NoteRecord | null>;
  createNote(userId: string, title: string, body: string): Promise<NoteRecord>;
  updateNote(userId: string, id: string, title: string, body: string): Promise<NoteRecord | null>;
  deleteNote(userId: string, id: string): Promise<boolean>;
  getPreferences(userId: string): Promise<PreferencesRecord>;
  setPreferences(userId: string, theme: PreferencesRecord['theme'], accent: PreferencesRecord['accent']): Promise<PreferencesRecord>;
}

export class PersistenceService {
  constructor(private readonly repository: PersistenceRepository) {}

  listNotes(userId: string) { return this.repository.listNotes(userId); }
  findNote(userId: string, id: string) { return this.repository.findNote(userId, id); }
  createNote(userId: string, title: string, body: string) { return this.repository.createNote(userId, title, body); }
  updateNote(userId: string, id: string, title: string, body: string) { return this.repository.updateNote(userId, id, title, body); }
  deleteNote(userId: string, id: string) { return this.repository.deleteNote(userId, id); }
  getPreferences(userId: string) { return this.repository.getPreferences(userId); }
  setPreferences(userId: string, theme: PreferencesRecord['theme'], accent: PreferencesRecord['accent']) {
    return this.repository.setPreferences(userId, theme, accent);
  }
}
