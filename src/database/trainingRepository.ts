import type { SQLiteDatabase } from 'expo-sqlite';
import { builtinExercises, Exercise, ExerciseKind, TrainingItem, TrainingProgram, TrainingSession, trainingType, validExercise, validProgram, validSession } from '@/features/training/model';
import { createId } from '@/utils/id';
import { ExerciseMetadata, MuscleGroup } from '@/features/training/exerciseCatalog';
import { validPlanDay, validWeekday, WeeklyPlanDay } from '@/features/training/weeklyPlan';
import { programTargetsFromWorkout } from '@/features/training/programFromWorkout';

export interface ExerciseFavorite { profileId: string; exerciseId: string }

interface ProgramRow { id: string; profile_id: string; name: string; items: string }
interface SessionRow { workout_id: string; profile_id: string; date: string; name: string; notes: string; items: string }
const mapProgram = (row: ProgramRow): TrainingProgram => ({ id: row.id, profileId: row.profile_id, name: row.name, items: JSON.parse(row.items) });
const mapSession = (row: SessionRow): TrainingSession => ({ workoutId: row.workout_id, profileId: row.profile_id, date: row.date, name: row.name, notes: row.notes, items: JSON.parse(row.items) });

export function createTrainingRepository(db: SQLiteDatabase) {
  const repository = {
    async exercises(profileId?: string): Promise<Exercise[]> {
      const rows = await db.getAllAsync<{ id: string; profile_id: string; name: string; kind: ExerciseKind; instructions: string; muscle_group: MuscleGroup | null; equipment: string }>(
        `SELECT * FROM training_exercises${profileId ? ' WHERE profile_id = ?' : ''} ORDER BY name`, ...(profileId ? [profileId] : []));
      return rows.map((row) => ({ id: row.id, profileId: row.profile_id, name: row.name, kind: row.kind, instructions: row.instructions, ...(row.muscle_group ? { muscleGroup: row.muscle_group } : {}), equipment: JSON.parse(row.equipment) }));
    },
    async addExercise(profileId: string, name: string, kind: ExerciseKind, instructions = '', metadata: ExerciseMetadata = {}): Promise<Exercise> {
      const exercise = { id: createId('exercise'), profileId, name: name.trim(), kind, instructions: instructions.trim(), ...(metadata.muscleGroup ? { muscleGroup: metadata.muscleGroup } : {}), equipment: metadata.equipment ?? [] };
      if (!validExercise(exercise)) throw new Error('Invalid exercise.');
      await db.runAsync('INSERT INTO training_exercises (id, profile_id, name, kind, instructions, muscle_group, equipment) VALUES (?, ?, ?, ?, ?, ?, ?)', exercise.id, profileId, exercise.name, kind, exercise.instructions, exercise.muscleGroup ?? null, JSON.stringify(exercise.equipment));
      return exercise;
    },
    async updateExercise(profileId: string, id: string, name: string, instructions = '', metadata: ExerciseMetadata = {}): Promise<Exercise> {
      // Keep the identity and kind stable: programs, logs and drafts refer to them.
      const existing = await db.getFirstAsync<{ kind: ExerciseKind }>('SELECT kind FROM training_exercises WHERE id = ? AND profile_id = ?', id, profileId);
      if (!existing) throw new Error('Exercise not found in this profile.');
      const exercise: Exercise = { id, profileId, kind: existing.kind, name: name.trim(), instructions: instructions.trim(), ...(metadata.muscleGroup ? { muscleGroup: metadata.muscleGroup } : {}), equipment: metadata.equipment ?? [] };
      if (!validExercise(exercise)) throw new Error('Invalid exercise.');
      const result = await db.runAsync('UPDATE training_exercises SET name = ?, instructions = ?, muscle_group = ?, equipment = ? WHERE id = ? AND profile_id = ?', exercise.name, exercise.instructions ?? '', exercise.muscleGroup ?? null, JSON.stringify(exercise.equipment), id, profileId);
      if (!result.changes) throw new Error('Exercise not found in this profile.');
      return exercise;
    },
    async favorites(profileId?: string): Promise<ExerciseFavorite[]> {
      const rows = await db.getAllAsync<{ profile_id: string; exercise_id: string }>(`SELECT * FROM training_favorites${profileId ? ' WHERE profile_id = ?' : ''} ORDER BY exercise_id`, ...(profileId ? [profileId] : []));
      return rows.map((row) => ({ profileId: row.profile_id, exerciseId: row.exercise_id }));
    },
    async setFavorite(profileId: string, exerciseId: string, favorite: boolean): Promise<void> {
      if (!favorite) { await db.runAsync('DELETE FROM training_favorites WHERE profile_id = ? AND exercise_id = ?', profileId, exerciseId); return; }
      const library = [...builtinExercises(), ...await repository.exercises(profileId)];
      if (!library.some((exercise) => exercise.id === exerciseId)) throw new Error('Exercise not found in this profile.');
      await db.runAsync('INSERT OR IGNORE INTO training_favorites (profile_id, exercise_id) VALUES (?, ?)', profileId, exerciseId);
    },
    async programs(profileId?: string): Promise<TrainingProgram[]> {
      return (await db.getAllAsync<ProgramRow>(`SELECT * FROM training_programs${profileId ? ' WHERE profile_id = ?' : ''} ORDER BY name`, ...(profileId ? [profileId] : []))).map(mapProgram);
    },
    async weeklyPlan(profileId?: string): Promise<WeeklyPlanDay[]> {
      const rows = await db.getAllAsync<{ profile_id: string; weekday: number; program_id: string | null }>(
        `SELECT * FROM training_weekly_plan${profileId ? ' WHERE profile_id = ?' : ''} ORDER BY profile_id, weekday`, ...(profileId ? [profileId] : []));
      return rows.map((row) => ({ profileId: row.profile_id, weekday: row.weekday, programId: row.program_id }));
    },
    async setPlanDay(day: WeeklyPlanDay): Promise<void> {
      if (!validPlanDay(day)) throw new Error('Invalid weekly plan day.');
      await db.withTransactionAsync(async () => {
        if (day.programId !== null) {
          const program = await db.getFirstAsync<{ id: string }>('SELECT id FROM training_programs WHERE id = ? AND profile_id = ?', day.programId, day.profileId);
          if (!program) throw new Error('Program not found in this profile.');
        }
        await db.runAsync(`INSERT INTO training_weekly_plan (profile_id, weekday, program_id) VALUES (?, ?, ?)
          ON CONFLICT(profile_id, weekday) DO UPDATE SET program_id = excluded.program_id`, day.profileId, day.weekday, day.programId);
      });
    },
    async clearPlanDay(profileId: string, weekday: number): Promise<void> {
      if (!validWeekday(weekday)) throw new Error('Invalid weekly plan day.');
      await db.runAsync('DELETE FROM training_weekly_plan WHERE profile_id = ? AND weekday = ?', profileId, weekday);
    },
    async checkItems(profileId: string, items: TrainingItem[]) {
      const exercises = [...builtinExercises(), ...await repository.exercises(profileId)];
      if (items.some((item) => !exercises.some((exercise) => exercise.id === item.exerciseId && exercise.kind === item.kind))) throw new Error('Exercise not found in this profile.');
    },
    async saveProgram(program: TrainingProgram): Promise<void> {
      if (!validProgram(program)) throw new Error('Invalid program.');
      await db.withTransactionAsync(async () => {
        await repository.checkItems(program.profileId, program.items);
        const existing = await db.getFirstAsync<{ profile_id: string }>('SELECT profile_id FROM training_programs WHERE id = ?', program.id);
        if (existing && existing.profile_id !== program.profileId) throw new Error('Program not found.');
        await db.runAsync(`INSERT INTO training_programs (id, profile_id, name, items) VALUES (?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET name = excluded.name, items = excluded.items`, program.id, program.profileId, program.name.trim(), JSON.stringify(program.items));
      });
    },
    async removeProgram(profileId: string, id: string): Promise<void> {
      await db.runAsync('DELETE FROM training_programs WHERE profile_id = ? AND id = ?', profileId, id);
    },
    async duplicateProgram(profileId: string, id: string, name: string): Promise<TrainingProgram> {
      const source = await db.getFirstAsync<ProgramRow>('SELECT * FROM training_programs WHERE id = ? AND profile_id = ?', id, profileId);
      if (!source) throw new Error('Program not found in this profile.');
      const copy = { ...mapProgram(source), id: createId('program'), name: name.trim() };
      await repository.saveProgram(copy);
      return copy;
    },
    async sessions(profileId?: string): Promise<TrainingSession[]> {
      return (await db.getAllAsync<SessionRow>(`SELECT s.*, w.profile_id, w.date FROM training_sessions s
        JOIN workout_entries w ON w.id = s.workout_id${profileId ? ' WHERE w.profile_id = ?' : ''} ORDER BY w.date DESC`, ...(profileId ? [profileId] : []))).map(mapSession);
    },
    async createProgramFromWorkout(profileId: string, workoutId: string, name: string): Promise<TrainingProgram> {
      // Read the saved log by ownership; an unfinished draft is never a source.
      const row = await db.getFirstAsync<SessionRow>(`SELECT s.*, w.profile_id, w.date FROM training_sessions s
        JOIN workout_entries w ON w.id = s.workout_id WHERE s.workout_id = ? AND w.profile_id = ?`, workoutId, profileId);
      if (!row) throw new Error('Workout not found in this profile.');
      const source = mapSession(row);
      if (!validSession(source)) throw new Error('Invalid workout.');
      const program: TrainingProgram = { id: createId('program'), profileId, name: name.trim(), items: programTargetsFromWorkout(source.items) };
      await repository.saveProgram(program);
      return program;
    },
    async saveSession(input: Omit<TrainingSession, 'workoutId'>): Promise<void> {
      if (!validSession({ ...input, workoutId: 'pending' })) throw new Error('Invalid workout.');
      const now = new Date().toISOString();
      await db.withTransactionAsync(async () => {
        await repository.checkItems(input.profileId, input.items);
        await db.runAsync(`INSERT INTO workout_entries (id, profile_id, date, type, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(profile_id, date) DO UPDATE SET type = excluded.type, updated_at = excluded.updated_at`,
          createId('workout'), input.profileId, input.date, trainingType(input.items), now, now);
        const workout = await db.getFirstAsync<{ id: string }>('SELECT id FROM workout_entries WHERE profile_id = ? AND date = ?', input.profileId, input.date);
        if (!workout) throw new Error('Workout not found.');
        await db.runAsync(`INSERT INTO training_sessions (workout_id, name, notes, items) VALUES (?, ?, ?, ?)
          ON CONFLICT(workout_id) DO UPDATE SET name = excluded.name, notes = excluded.notes, items = excluded.items`,
          workout.id, input.name.trim(), input.notes.trim(), JSON.stringify(input.items));
        await db.runAsync('UPDATE profiles SET tracking_start_date = ? WHERE id = ? AND (tracking_start_date IS NULL OR ? < tracking_start_date)', input.date, input.profileId, input.date);
        await db.runAsync('DELETE FROM workout_drafts WHERE profile_id = ? AND date = ?', input.profileId, input.date);
      });
    },
  };
  return repository;
}
