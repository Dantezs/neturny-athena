import type { PrismaClient } from '@prisma/client';
import type { NoteRecord, PersistenceRepository, PreferencesRecord } from './persistence-repository';

export class PrismaPersistenceRepository implements PersistenceRepository {
  constructor(private readonly prisma: PrismaClient) {}

  listNotes(userId: string): Promise<NoteRecord[]> {
    return this.prisma.athenaNote.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' } });
  }
  findNote(userId: string, id: string): Promise<NoteRecord | null> {
    return this.prisma.athenaNote.findFirst({ where: { id, userId } });
  }
  createNote(userId: string, title: string, body: string): Promise<NoteRecord> {
    return this.prisma.athenaNote.create({ data: { userId, title, body } });
  }
  async updateNote(userId: string, id: string, title: string, body: string): Promise<NoteRecord | null> {
    const result = await this.prisma.athenaNote.updateMany({ where: { id, userId }, data: { title, body } });
    return result.count ? this.findNote(userId, id) : null;
  }
  async deleteNote(userId: string, id: string): Promise<boolean> {
    const result = await this.prisma.athenaNote.deleteMany({ where: { id, userId } });
    return result.count > 0;
  }
  async getPreferences(userId: string): Promise<PreferencesRecord> {
    return await this.prisma.userPreferences.upsert({
      where: { userId }, create: { userId }, update: {},
    }) as PreferencesRecord;
  }
  async setPreferences(userId: string, theme: PreferencesRecord['theme'], accent: PreferencesRecord['accent']): Promise<PreferencesRecord> {
    return await this.prisma.userPreferences.upsert({
      where: { userId }, create: { userId, theme, accent }, update: { theme, accent },
    }) as PreferencesRecord;
  }
}
