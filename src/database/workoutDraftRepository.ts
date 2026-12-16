import type { SQLiteDatabase } from 'expo-sqlite';
import { WorkoutDraft, WorkoutDraftContent, validWorkoutDraft } from '@/features/training/workoutDraft';
import { builtinExercises } from '@/features/training/model';
import { VacationEntryError } from '@/features/vacations/vacations';
import { VACATION_ON_DATE } from './vacationRepository';

interface DraftRow { profile_id: string; date: string; content: string; updated_at: string }
function mapDraft(row: DraftRow): WorkoutDraft {
  const draft = { ...JSON.parse(row.content), profileId: row.profile_id, date: row.date, updatedAt: row.updated_at };
  if (!validWorkoutDraft(draft)) throw new Error('Invalid workout draft.');
  return draft;
}
export function createWorkoutDraftRepository(db: SQLiteDatabase) {
  return {
    async list(profileId: string): Promise<WorkoutDraft[]> {
      return (await db.getAllAsync<DraftRow>('SELECT * FROM workout_drafts WHERE profile_id = ? ORDER BY updated_at DESC', profileId)).map(mapDraft);
    },
    async get(profileId: string, date: string): Promise<WorkoutDraft | null> {
      const row = await db.getFirstAsync<DraftRow>('SELECT * FROM workout_drafts WHERE profile_id = ? AND date = ?', profileId, date);
      return row ? mapDraft(row) : null;
    },
    async save(profileId: string, date: string, content: WorkoutDraftContent): Promise<void> {
      const updatedAt = new Date().toISOString();
      if (!validWorkoutDraft({ ...content, profileId, date, updatedAt })) throw new Error('Invalid workout draft.');
      const custom = await db.getAllAsync<{ id: string; kind: string }>('SELECT id, kind FROM training_exercises WHERE profile_id = ?', profileId);
      const library = [...builtinExercises(), ...custom];
      if (content.items.some((item) => !library.some((exercise) => exercise.id === item.exerciseId && exercise.kind === item.kind))) throw new Error('Exercise not found in this profile.');
      const result = await db.runAsync(`INSERT INTO workout_drafts (profile_id, date, content, updated_at)
        SELECT ?, ?, ?, ? WHERE NOT EXISTS (${VACATION_ON_DATE})
        ON CONFLICT(profile_id, date) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at`,
        profileId, date, JSON.stringify(content), updatedAt, profileId, date);
      if (!result.changes) throw new VacationEntryError();
    },
    async remove(profileId: string, date: string): Promise<void> {
      await db.runAsync('DELETE FROM workout_drafts WHERE profile_id = ? AND date = ?', profileId, date);
    },
  };
}
