import { DatabaseSync } from 'node:sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { migrateDatabase } from './migrations';
import { createRepositories } from './repositories';
import { createTrainingRepository } from './trainingRepository';
import { createWorkoutDraftRepository } from './workoutDraftRepository';
import { createVacationRepository } from './vacationRepository';
import { fromDraft, toDraft } from '@/features/training/draft';
import { repeatWorkoutStart } from '@/features/training/repeatWorkout';
import { defaultRestSettings, startRest } from '@/features/training/restTimer';
import { builtinExercises, newTrainingItem } from '@/features/training/model';
import { buildBackup, restoreBackup } from '@/features/settings/backupService';
import { validateBackup } from '@/features/settings/backup';

vi.mock('expo-document-picker', () => ({}));
vi.mock('expo-file-system/legacy', () => ({}));
vi.mock('expo-sharing', () => ({}));

const databases: DatabaseSync[] = [];
async function setup() {
  const sqlite = new DatabaseSync(':memory:'); databases.push(sqlite);
  const adapter = {
    execAsync: async (sql: string) => { sqlite.exec(sql); },
    runAsync: async (sql: string, ...params: (string | number | null)[]) => sqlite.prepare(sql).run(...params),
    getFirstAsync: async (sql: string, ...params: (string | number | null)[]) => sqlite.prepare(sql).get(...params) ?? null,
    getAllAsync: async (sql: string, ...params: (string | number | null)[]) => sqlite.prepare(sql).all(...params),
    withTransactionAsync: async (callback: () => Promise<void>) => {
      sqlite.exec('BEGIN');
      try { await callback(); sqlite.exec('COMMIT'); } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    },
  };
  const db = adapter as unknown as SQLiteDatabase;
  await migrateDatabase(db);
  const repositories = createRepositories(db);
  const training = createTrainingRepository(db);
  const profile = await repositories.profiles.create({ name: 'Sam', sex: 'MALE', heightCm: 180, weeklyGoal: 3 });
  const strength = { ...newTrainingItem(builtinExercises()[0]!), sets: [{ weightKg: 60, reps: 10 }] };
  const cardio = newTrainingItem(builtinExercises().find((e) => e.kind === 'CARDIO')!);
  const input = { profileId: profile.id, date: '2026-08-01', name: 'Mixed day', notes: 'Good session', items: [strength, cardio] };
  return { sqlite, db, adapter, repositories, training, profile, strength, cardio, input };
}
afterEach(() => { databases.splice(0).forEach((db) => db.close()); });

describe('offline training database integration', () => {
  it('upgrades v6 without losing workouts and round-trips profile vacations in v7 backups', async () => {
    const { sqlite, db, training, profile, input } = await setup();
    await training.saveSession(input);
    sqlite.exec('DROP TABLE profile_vacations; PRAGMA user_version = 6');
    await migrateDatabase(db);
    await migrateDatabase(db);
    const repository = createVacationRepository(db);
    const range = await repository.save(profile.id, { startDate: '2026-12-29', endDate: '2027-01-04' });
    const backup = await buildBackup(db);
    expect(backup.vacations).toEqual([range]);
    expect(backup.sessions).toHaveLength(1);
    const { vacations: _vacations, ...oldBackup } = backup;
    const legacy = validateBackup({ ...oldBackup, version: 6 });
    expect(legacy.vacations).toEqual([]);
    expect(legacy.sessions).toEqual(backup.sessions);
    await repository.remove(profile.id, range.id);
    await restoreBackup(db, validateBackup(JSON.parse(JSON.stringify(backup))));
    expect(await repository.list(profile.id)).toEqual([range]);
    expect(await training.sessions(profile.id)).toEqual(backup.sessions);
    for (const vacations of [
      [{ ...range, profileId: 'foreign' }],
      [{ ...range, endDate: '2027-02-01' }],
      [range, { ...range, id: 'overlap' }],
      [range, { ...range, startDate: '2027-06-01', endDate: '2027-06-02' }],
    ]) {
      expect(() => validateBackup({ ...backup, vacations })).toThrow(/vacation/);
    }
    expect(await repository.list(profile.id)).toEqual([range]);
  });

  it('enforces 30 days per profile and year during add/edit and returns days on deletion', async () => {
    const { db, profile, repositories } = await setup();
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 165, weeklyGoal: 3 });
    const repository = createVacationRepository(db);
    const first = await repository.save(profile.id, { startDate: '2026-06-01', endDate: '2026-06-07' });
    const laterDates = { startDate: '2026-08-01', endDate: '2026-08-23' };
    const later = await repository.save(profile.id, laterDates);
    await expect(repository.save(profile.id, { startDate: '2026-10-01', endDate: '2026-10-01' })).rejects.toThrow('vacationLimitReached');
    await expect(repository.save(profile.id, { startDate: '2026-06-07', endDate: '2026-06-08' })).rejects.toThrow('vacationOverlap');
    await expect(repository.save(profile.id, { ...laterDates, endDate: '2026-08-24' }, later.id)).rejects.toThrow('vacationLimitReached');
    const moved = await repository.save(profile.id, { startDate: '2026-09-01', endDate: '2026-09-07' }, first.id);
    expect(moved.id).toBe(first.id);
    await expect(repository.save(other.id, laterDates, later.id)).rejects.toThrow('not found');
    await expect(repository.remove(other.id, later.id)).rejects.toThrow('not found');
    await repository.save(other.id, { startDate: '2026-06-01', endDate: '2026-06-30' });
    expect(await repository.list(profile.id)).toEqual([later, moved]);
    await repository.remove(profile.id, moved.id);
    await repository.save(profile.id, { startDate: '2026-12-25', endDate: '2027-01-30' });
    expect(await repository.list(profile.id)).toHaveLength(2);
    await repositories.profiles.remove(profile.id);
    expect(await repository.listAll()).toHaveLength(1);
    expect((await repository.listAll())[0]!.profileId).toBe(other.id);
  });

  it('enforces the annual limit across simultaneous saves from separate repository instances', async () => {
    const { db, profile } = await setup();
    const results = await Promise.allSettled([
      createVacationRepository(db).save(profile.id, { startDate: '2026-01-01', endDate: '2026-01-20' }),
      createVacationRepository(db).save(profile.id, { startDate: '2026-07-01', endDate: '2026-07-20' }),
    ]);
    expect(results.map((result) => result.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(await createVacationRepository(db).list(profile.id)).toHaveLength(1);
  });

  it('blocks new entries and edits on inclusive vacation dates, without deleting saved data', async () => {
    const { db, profile, repositories, training, input, strength } = await setup();
    const vacations = createVacationRepository(db);
    const drafts = createWorkoutDraftRepository(db);
    const form = { date: input.date, weightKg: 80, waistCm: 85, neckCm: 37, hipsCm: null, estimatedBodyFatPercentage: 20 };
    const draft = { name: 'Draft', notes: '', items: [toDraft(strength)], rest: defaultRestSettings() };
    await training.saveSession(input);
    const measurement = await repositories.measurements.create(profile.id, form);
    await drafts.save(profile.id, input.date, draft);
    const before = await buildBackup(db);
    const range = await vacations.save(profile.id, { startDate: input.date, endDate: '2026-08-03' });
    const lastDay = range.endDate;
    await expect(repositories.workouts.upsert(profile.id, lastDay, 'CARDIO')).rejects.toThrow('vacationEntryBlocked');
    await expect(training.saveSession({ ...input, notes: 'Change' })).rejects.toThrow('vacationEntryBlocked');
    await expect(drafts.save(profile.id, input.date, { ...draft, notes: 'Change' })).rejects.toThrow('vacationEntryBlocked');
    await expect(repositories.measurements.create(profile.id, { ...form, date: lastDay })).rejects.toThrow('vacationEntryBlocked');
    await expect(repositories.measurements.update(measurement.id, { ...form, date: lastDay })).rejects.toThrow('vacationEntryBlocked');
    await expect(repositories.measurements.get(measurement.id)).resolves.toEqual(measurement);
    await expect(drafts.get(profile.id, input.date)).resolves.toMatchObject(draft);
    await expect(training.sessions(profile.id)).resolves.toEqual(before.sessions);

    const other = await repositories.profiles.create({ name: 'Other', sex: 'MALE', heightCm: 180, weeklyGoal: 3 });
    await expect(training.saveSession({ ...input, profileId: other.id })).resolves.toBeUndefined();
    await expect(repositories.workouts.upsert(profile.id, '2026-08-04', 'CARDIO')).resolves.toBeUndefined();
    await vacations.save(profile.id, { ...range, endDate: '2026-08-02' }, range.id);
    await expect(repositories.measurements.update(measurement.id, { ...form, date: lastDay })).resolves.toBeUndefined();
    await vacations.remove(profile.id, range.id);
    await expect(training.saveSession({ ...input, notes: 'Change' })).resolves.toBeUndefined();
  });
  it('persists repeated targets as a local draft, then saves only completed work without changing its source or creating a program', async () => {
    const { db, training, profile, input, strength, cardio } = await setup();
    const rated = { ...strength, sets: [{ weightKg: 60, reps: 8, rpe: 8.5 }, { weightKg: 50, reps: 10 }] };
    await training.saveSession({ ...input, items: [rated, cardio] });
    const history = await training.sessions(profile.id);
    const source = history[0]!;
    const repeat = repeatWorkoutStart(profile.id, '2026-08-02', source.workoutId, history, builtinExercises(), null);
    if (repeat.kind !== 'new') throw new Error('Expected new targets');
    const drafts = createWorkoutDraftRepository(db);
    await drafts.save(profile.id, '2026-08-02', repeat.content);
    expect(await drafts.get(profile.id, '2026-08-02')).toMatchObject(repeat.content);
    expect(await training.sessions(profile.id)).toEqual(history);
    expect((await buildBackup(db)).sessions).toEqual(history);
    repeat.content.items[0]!.sets[0]!.done = true;
    repeat.content.items[0]!.sets[0]!.weightKg = '62,5';
    await training.saveSession({ profileId: profile.id, date: '2026-08-02', name: repeat.content.name, notes: repeat.content.notes, items: fromDraft(repeat.content.items, false) });
    expect(await drafts.get(profile.id, '2026-08-02')).toBeNull();
    const completed = await training.sessions(profile.id);
    expect(completed).toHaveLength(2);
    expect(completed.find((entry) => entry.workoutId === source.workoutId)).toEqual(source);
    expect(completed[0]!.items).toEqual([{ ...strength, sets: [{ weightKg: 62.5, reps: 8 }] }]);
    expect(await training.programs(profile.id)).toEqual([]);
    expect(await training.weeklyPlan(profile.id)).toEqual([]);
  });
  it('creates independent program targets from saved work, excluding effort, notes and a newer draft', async () => {
    const { db, training, profile, input, strength, cardio } = await setup();
    const custom = await training.addExercise(profile.id, 'Custom press', 'STRENGTH');
    const rated = { ...newTrainingItem(custom), sets: [{ weightKg: 0, reps: 15, rpe: 8 }, { weightKg: 22.5, reps: 8, rpe: 7.5 }] };
    const zeroDistance = { ...newTrainingItem(builtinExercises().find((exercise) => exercise.id === 'builtin:walk')!), durationMinutes: 12.5, distanceKm: 0 };
    await training.saveSession({ ...input, items: [rated, cardio, zeroDistance] });
    const source = (await training.sessions(profile.id))[0]!;
    await training.saveProgram({ id: 'existing', profileId: profile.id, name: 'Existing', items: [strength] });
    await training.setPlanDay({ profileId: profile.id, weekday: 0, programId: 'existing' });
    const drafts = createWorkoutDraftRepository(db);
    const content = { name: 'Unfinished edits', notes: 'Draft note', items: [toDraft(strength)], rest: defaultRestSettings() };
    content.items[0]!.sets[0]!.weightKg = '900,';
    await drafts.save(profile.id, input.date, content);
    const before = await buildBackup(db);
    const program = await training.createProgramFromWorkout(profile.id, source.workoutId, '  New routine  ');
    expect(program.name).toBe('New routine'); expect(program.id).not.toBe('existing');
    expect(program.items).toEqual([{ ...rated, sets: [{ weightKg: 0, reps: 15 }, { weightKg: 22.5, reps: 8 }] }, cardio, zeroDistance]);
    expect(Object.keys(program).sort()).toEqual(['id', 'items', 'name', 'profileId']);
    expect(program.items.map((item) => toDraft(item))).toMatchObject([{ sets: [{ done: false }, { done: false }] }, { done: false }, { done: false }]);
    expect(await training.sessions(profile.id)).toEqual(before.sessions);
    expect(await drafts.get(profile.id, input.date)).toMatchObject(content);
    expect(await training.weeklyPlan(profile.id)).toEqual(before.weeklyPlan);
    const backup = await buildBackup(db);
    await restoreBackup(db, validateBackup(JSON.parse(JSON.stringify(backup))));
    expect(await training.programs(profile.id)).toContainEqual(program);
    program.items[0]!.sets[0]!.weightKg = 35;
    await training.saveProgram(program);
    expect(await training.sessions(profile.id)).toEqual(before.sessions);
    await training.removeProgram(profile.id, program.id);
    expect(await training.sessions(profile.id)).toEqual(before.sessions);
    expect(await training.programs(profile.id)).toEqual(before.programs);
  });
  it('supports strength-only and cardio-only sources while keeping names and missing/zero distance', async () => {
    const { training, profile, input, strength, cardio } = await setup();
    for (const items of [[strength], [cardio], [{ ...cardio, durationMinutes: 0.01, distanceKm: 0 }]]) {
      await training.saveSession({ ...input, items });
      const source = (await training.sessions(profile.id))[0]!;
      const program = await training.createProgramFromWorkout(profile.id, source.workoutId, 'X'.repeat(80));
      expect(program.items).toEqual(items); expect(program.name).toHaveLength(80);
    }
    expect(await training.programs(profile.id)).toHaveLength(3);
    expect(await training.weeklyPlan(profile.id)).toEqual([]);
  });
  it('rejects foreign, missing and calendar-only workout sources and invalid program names', async () => {
    const { training, repositories, profile, input } = await setup();
    await training.saveSession(input);
    const source = (await training.sessions(profile.id))[0]!;
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 165, weeklyGoal: 3 });
    await expect(training.createProgramFromWorkout(other.id, source.workoutId, 'Copy')).rejects.toThrow('this profile');
    await expect(training.createProgramFromWorkout(profile.id, 'missing', 'Copy')).rejects.toThrow('this profile');
    await repositories.workouts.upsert(profile.id, '2026-08-02', 'CARDIO');
    const mark = (await repositories.workouts.listForProfile(profile.id)).find((workout) => workout.date === '2026-08-02')!;
    await expect(training.createProgramFromWorkout(profile.id, mark.id, 'Copy')).rejects.toThrow('this profile');
    for (const name of [' ', 'X'.repeat(81)]) await expect(training.createProgramFromWorkout(profile.id, source.workoutId, name)).rejects.toThrow('Invalid program');
    expect(await training.programs()).toEqual([]);
    expect(await training.sessions(profile.id)).toEqual([source]);
    expect(await training.sessions(other.id)).toEqual([]);
  });
  it('rejects corrupt saved values and foreign exercise references before creating a program', async () => {
    const { sqlite, training, repositories, profile, input, strength } = await setup();
    await training.saveSession(input);
    const source = (await training.sessions(profile.id))[0]!;
    sqlite.prepare('UPDATE training_sessions SET items = ? WHERE workout_id = ?').run(JSON.stringify([{ ...strength, sets: [{ weightKg: 60, reps: 8, rpe: 7.2 }] }]), source.workoutId);
    await expect(training.createProgramFromWorkout(profile.id, source.workoutId, 'Copy')).rejects.toThrow('Invalid workout');
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 165, weeklyGoal: 3 });
    const foreign = await training.addExercise(other.id, 'Foreign', 'STRENGTH');
    sqlite.prepare('UPDATE training_sessions SET items = ? WHERE workout_id = ?').run(JSON.stringify([newTrainingItem(foreign)]), source.workoutId);
    await expect(training.createProgramFromWorkout(profile.id, source.workoutId, 'Copy')).rejects.toThrow('this profile');
    expect(await training.programs()).toEqual([]);
  });
  it('rolls back failed workout-to-program writes and lets a retry create exactly one program', async () => {
    const { db, adapter, training, profile, input } = await setup();
    await training.saveSession(input);
    const source = (await training.sessions(profile.id))[0]!;
    const before = await buildBackup(db);
    const broken = { ...adapter, runAsync: async (sql: string, ...params: (string | number | null)[]) => {
      const result = await adapter.runAsync(sql, ...params);
      if (sql.startsWith('INSERT INTO training_programs')) throw new Error('disk full');
      return result;
    } } as unknown as SQLiteDatabase;
    await expect(createTrainingRepository(broken).createProgramFromWorkout(profile.id, source.workoutId, 'Copy')).rejects.toThrow('disk full');
    expect(await training.programs()).toEqual([]);
    expect(await training.sessions()).toEqual(before.sessions);
    expect(await createRepositories(db).workouts.listForProfile(profile.id)).toEqual(before.workouts);
    await training.createProgramFromWorkout(profile.id, source.workoutId, 'Copy');
    expect(await training.programs()).toHaveLength(1);
  });
  it('round-trips optional effort in v6 backups and allows clearing it without changing completed values', async () => {
    const { db, training, profile, strength, input } = await setup();
    const rated = { ...strength, sets: [{ weightKg: 60, reps: 8, rpe: 8.5 }, { weightKg: 50, reps: 10 }] };
    await training.saveSession({ ...input, items: [rated, input.items[1]!] });
    const backup = await buildBackup(db);
    expect(backup.version).toBe(7);
    await restoreBackup(db, validateBackup(JSON.parse(JSON.stringify(backup))));
    expect(await training.sessions(profile.id)).toEqual(backup.sessions);
    const cleared = { ...rated, sets: rated.sets.map(({ weightKg, reps }) => ({ weightKg, reps })) };
    await training.saveSession({ ...input, items: [cleared, input.items[1]!] });
    expect((await training.sessions(profile.id))[0]!.items[0]).toEqual(cleared);
  });
  it('rejects invalid completed effort without losing the partial draft or previous saved log', async () => {
    const { db, training, profile, strength, input } = await setup();
    await training.saveSession(input);
    const drafts = createWorkoutDraftRepository(db);
    const content = { name: input.name, notes: '', items: input.items.map((item) => toDraft(item, true)), rest: defaultRestSettings() };
    content.items[0]!.sets[0]!.rpe = '8,';
    await drafts.save(profile.id, input.date, content);
    expect(await drafts.get(profile.id, input.date)).toMatchObject(content);
    const before = await buildBackup(db);
    for (const rpe of [0, 7.1, 11, NaN]) {
      const rated = { ...strength, sets: [{ weightKg: 60, reps: 10, rpe }] };
      await expect(training.saveSession({ ...input, items: [rated] })).rejects.toThrow('Invalid workout');
    }
    expect(await training.sessions(profile.id)).toEqual(before.sessions);
    expect(await drafts.get(profile.id, input.date)).toMatchObject(content);
    const rated = { ...strength, sets: [{ weightKg: 60, reps: 10, rpe: 8.5 }] };
    await expect(training.saveProgram({ id: 'rpe-program', profileId: profile.id, name: 'A', items: [rated] })).rejects.toThrow('Invalid program');
    await training.saveSession({ ...input, items: [rated] });
    expect(await drafts.get(profile.id, input.date)).toBeNull();
    expect((await training.sessions(profile.id))[0]!.items).toEqual([rated]);
  });
  it('rejects malformed effort in a backup before replacing existing local data', async () => {
    const { db, training, input, strength } = await setup();
    await training.saveSession(input);
    const backup = await buildBackup(db);
    for (const rpe of [null, '8', 7.25, 0, 11]) {
      const malformed = { ...backup, sessions: [{ ...backup.sessions[0]!, items: [{ ...strength, sets: [{ weightKg: 60, reps: 8, rpe }] }] }] };
      expect(() => validateBackup(malformed)).toThrow('invalid training');
      await expect(restoreBackup(db, malformed as unknown as typeof backup)).rejects.toThrow('invalid training');
    }
    expect(await training.sessions()).toEqual(backup.sessions);
  });
  it('imports v5 backups without inventing ratings or losing weekly assignments', async () => {
    const { db, training, profile, strength, input } = await setup();
    await training.saveProgram({ id: 'p', profileId: profile.id, name: 'A', items: [strength] });
    await training.setPlanDay({ profileId: profile.id, weekday: 2, programId: 'p' });
    await training.saveSession(input);
    const current = await buildBackup(db);
    const legacy = validateBackup({ ...current, version: 5 });
    expect(legacy.version).toBe(7); expect(legacy.weeklyPlan).toEqual(current.weeklyPlan);
    await restoreBackup(db, legacy);
    expect(await training.sessions(profile.id)).toEqual(current.sessions);
    expect(await training.weeklyPlan(profile.id)).toEqual(current.weeklyPlan);
    expect((await training.sessions(profile.id))[0]!.items[0]!.sets[0]!.rpe).toBeUndefined();
  });
  it('edits a custom exercise without changing its identity, history, targets, drafts or favorites', async () => {
    const { db, training, profile, input } = await setup();
    const exercise = await training.addExercise(profile.id, 'Old row', 'STRENGTH', 'Old notes', { muscleGroup: 'back', equipment: ['cable'] });
    const item = { ...newTrainingItem(exercise), sets: [{ weightKg: 25, reps: 12 }] };
    const program = { id: 'custom-plan', profileId: profile.id, name: 'Day A', items: [item] };
    await training.saveProgram(program);
    await training.saveSession({ ...input, items: [item] });
    await training.setFavorite(profile.id, exercise.id, true);
    await training.setPlanDay({ profileId: profile.id, weekday: 0, programId: program.id });
    const drafts = createWorkoutDraftRepository(db);
    const draft = { name: 'Unfinished', notes: '', items: [toDraft(item)], rest: defaultRestSettings() };
    await drafts.save(profile.id, input.date, draft);
    const before = await buildBackup(db);
    const updated = await training.updateExercise(profile.id, exercise.id, '  New row  ', '  New technique  ', { muscleGroup: 'arms', equipment: ['dumbbell'] });
    expect(updated).toEqual({ ...exercise, name: 'New row', instructions: 'New technique', muscleGroup: 'arms', equipment: ['dumbbell'] });
    expect(await training.exercises(profile.id)).toEqual([updated]);
    const after = await buildBackup(db);
    expect(after.sessions).toEqual(before.sessions); expect(after.programs).toEqual(before.programs);
    expect(after.weeklyPlan).toEqual(before.weeklyPlan); expect(after.favorites).toEqual(before.favorites);
    expect(await drafts.get(profile.id, input.date)).toMatchObject(draft);
    await restoreBackup(db, validateBackup(after));
    expect(await training.exercises(profile.id)).toEqual([updated]);
    expect(await training.sessions(profile.id)).toEqual(before.sessions);
  });
  it('rejects foreign, built-in, missing and invalid exercise edits and allows clearing optional tags', async () => {
    const { training, repositories, profile } = await setup();
    const exercise = await training.addExercise(profile.id, 'Custom', 'CARDIO', 'Notes', { muscleGroup: 'legs', equipment: ['bike'] });
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 165, weeklyGoal: 3 });
    for (const [owner, id] of [[other.id, exercise.id], [profile.id, 'builtin:squat'], [profile.id, 'missing']]) {
      await expect(training.updateExercise(owner!, id!, 'Changed')).rejects.toThrow('this profile');
    }
    for (const name of [' ', 'x'.repeat(81)]) await expect(training.updateExercise(profile.id, exercise.id, name)).rejects.toThrow('Invalid exercise');
    await expect(training.updateExercise(profile.id, exercise.id, 'Changed', 'x'.repeat(2001))).rejects.toThrow('Invalid exercise');
    await expect(training.updateExercise(profile.id, exercise.id, 'Changed', '', { equipment: ['invalid'] as never })).rejects.toThrow('Invalid exercise');
    expect(await training.exercises(profile.id)).toEqual([exercise]);
    const cleared = await training.updateExercise(profile.id, exercise.id, 'Custom cardio');
    expect(cleared).toEqual({ id: exercise.id, profileId: profile.id, name: 'Custom cardio', kind: 'CARDIO', instructions: '', equipment: [] });
    expect(await training.exercises(profile.id)).toEqual([cleared]);
  });
  it('copies mixed targets independently without assigning days or recording workouts', async () => {
    const { db, training, profile, input, strength, cardio } = await setup();
    const program = { id: 'source', profileId: profile.id, name: 'Day A', items: [strength, { ...cardio, durationMinutes: 25, distanceKm: 3.5 }] };
    await training.saveProgram(program); await training.saveSession(input);
    const day = { profileId: profile.id, weekday: 0, programId: program.id };
    await training.setPlanDay(day);
    const history = await training.sessions(profile.id);
    const copy = await training.duplicateProgram(profile.id, program.id, '  Day B  ');
    expect(copy.id).not.toBe(program.id); expect(copy.name).toBe('Day B'); expect(copy.items).toEqual(program.items);
    expect(await training.weeklyPlan(profile.id)).toEqual([day]); expect(await training.sessions(profile.id)).toEqual(history);
    copy.items[0]!.sets[0]!.weightKg = 80; copy.items[1]!.durationMinutes = 40;
    await training.saveProgram(copy);
    expect((await training.programs(profile.id)).find((p) => p.id === program.id)).toEqual(program);
    await training.removeProgram(profile.id, program.id);
    expect(await training.programs(profile.id)).toEqual([copy]); expect(await training.weeklyPlan(profile.id)).toEqual([]);
    const backup = await buildBackup(db); await restoreBackup(db, validateBackup(backup));
    expect(await training.programs(profile.id)).toEqual([copy]); expect(await training.sessions(profile.id)).toEqual(history);
  });
  it('rejects foreign or missing source programs and invalid copy names without writing', async () => {
    const { training, repositories, profile, strength } = await setup();
    const program = { id: 'source', profileId: profile.id, name: 'A', items: [strength] };
    await training.saveProgram(program);
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 165, weeklyGoal: 3 });
    await expect(training.duplicateProgram(other.id, program.id, 'Copy')).rejects.toThrow('this profile');
    await expect(training.duplicateProgram(profile.id, 'missing', 'Copy')).rejects.toThrow('this profile');
    for (const name of [' ', 'x'.repeat(81)]) await expect(training.duplicateProgram(profile.id, program.id, name)).rejects.toThrow('Invalid program');
    expect(await training.programs()).toEqual([program]);
  });
  it('keeps existing data when exercise updates or program copy writes fail', async () => {
    const { db, adapter, training, profile, strength, input } = await setup();
    const exercise = await training.addExercise(profile.id, 'Custom', 'STRENGTH');
    await training.saveProgram({ id: 'source', profileId: profile.id, name: 'A', items: [strength] });
    await training.saveSession(input);
    const before = await buildBackup(db);
    const broken = { ...adapter, runAsync: async (sql: string, ...params: (string | number | null)[]) => {
      if (sql.startsWith('UPDATE training_exercises') || sql.startsWith('INSERT INTO training_programs')) throw new Error('disk full');
      return adapter.runAsync(sql, ...params);
    } } as unknown as SQLiteDatabase;
    await expect(createTrainingRepository(broken).updateExercise(profile.id, exercise.id, 'New name')).rejects.toThrow('disk full');
    await expect(createTrainingRepository(broken).duplicateProgram(profile.id, 'source', 'Copy')).rejects.toThrow('disk full');
    const after = await buildBackup(db);
    expect(after.exercises).toEqual(before.exercises); expect(after.programs).toEqual(before.programs); expect(after.sessions).toEqual(before.sessions);
    // A retry succeeds with a healthy connection and creates exactly one copy.
    await training.duplicateProgram(profile.id, 'source', 'Copy'); expect(await training.programs()).toHaveLength(2);
  });
  it('upgrades v5 while retaining programs, favorites, logs and unfinished drafts', async () => {
    const { sqlite, db, training, profile, input, strength } = await setup();
    await training.saveProgram({ id: 'plan-a', profileId: profile.id, name: 'Day A', items: [strength] });
    await training.saveSession(input); await training.setFavorite(profile.id, strength.exerciseId, true);
    const drafts = createWorkoutDraftRepository(db);
    const content = { name: input.name, notes: 'Unfinished', items: input.items.map((item) => toDraft(item)), rest: defaultRestSettings() };
    await drafts.save(profile.id, input.date, content);
    const before = await buildBackup(db);
    sqlite.exec('DROP TABLE profile_vacations; DROP TABLE training_weekly_plan; PRAGMA user_version = 5');
    await migrateDatabase(db); await migrateDatabase(db);
    const after = await buildBackup(db);
    expect(after.weeklyPlan).toEqual([]);
    expect(after.programs).toEqual(before.programs); expect(after.sessions).toEqual(before.sessions); expect(after.favorites).toEqual(before.favorites);
    expect(await drafts.get(profile.id, input.date)).toMatchObject(content);
    expect(sqlite.prepare('PRAGMA user_version').get()).toMatchObject({ user_version: 7 });
  });
  it('stores one recurring choice per weekday without creating workouts or changing goals', async () => {
    const { training, repositories, profile, strength } = await setup();
    const program = { id: 'plan-a', profileId: profile.id, name: 'Day A', items: [strength] };
    await training.saveProgram(program);
    const monday = { profileId: profile.id, weekday: 0, programId: program.id };
    await training.setPlanDay(monday); await training.setPlanDay(monday);
    expect(await training.weeklyPlan(profile.id)).toEqual([monday]);
    await training.setPlanDay({ ...monday, programId: null });
    expect(await training.weeklyPlan(profile.id)).toEqual([{ ...monday, programId: null }]);
    await training.clearPlanDay(profile.id, 0); expect(await training.weeklyPlan(profile.id)).toEqual([]);
    for (let weekday = 0; weekday < 7; weekday++) await training.setPlanDay({ ...monday, weekday });
    expect(await training.weeklyPlan(profile.id)).toHaveLength(7);
    expect(await training.sessions(profile.id)).toEqual([]);
    expect(await repositories.workouts.listForProfile(profile.id)).toEqual([]);
    expect((await repositories.profiles.get(profile.id))?.weeklyGoal).toBe(profile.weeklyGoal);
  });
  it('isolates plans and rejects invalid weekdays, missing programs and another profile’s programs', async () => {
    const { training, repositories, profile, strength } = await setup();
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 165, weeklyGoal: 3 });
    await training.saveProgram({ id: 'plan-a', profileId: profile.id, name: 'Day A', items: [strength] });
    const monday = { profileId: profile.id, weekday: 0, programId: 'plan-a' };
    await training.setPlanDay(monday);
    expect(await training.weeklyPlan(other.id)).toEqual([]);
    await expect(training.setPlanDay({ ...monday, profileId: other.id })).rejects.toThrow('this profile');
    await expect(training.setPlanDay({ ...monday, programId: 'missing' })).rejects.toThrow('this profile');
    for (const weekday of [-1, 7, 1.5]) {
      await expect(training.setPlanDay({ ...monday, weekday })).rejects.toThrow('Invalid weekly');
      await expect(training.clearPlanDay(profile.id, weekday)).rejects.toThrow('Invalid weekly');
    }
    await training.clearPlanDay(other.id, 0); expect(await training.weeklyPlan(profile.id)).toEqual([monday]);
    await training.setPlanDay({ profileId: other.id, weekday: 0, programId: null });
    expect(await training.weeklyPlan(other.id)).toEqual([{ profileId: other.id, weekday: 0, programId: null }]);
  });
  it('clears deleted-program assignments, keeps logs/drafts and retains plans through workout resets', async () => {
    const { db, training, repositories, profile, input, strength } = await setup();
    await training.saveProgram({ id: 'plan-a', profileId: profile.id, name: 'Day A', items: [strength] });
    await training.saveProgram({ id: 'plan-b', profileId: profile.id, name: 'Day B', items: [strength] });
    await training.setPlanDay({ profileId: profile.id, weekday: 0, programId: 'plan-a' });
    await training.setPlanDay({ profileId: profile.id, weekday: 1, programId: null });
    await training.setPlanDay({ profileId: profile.id, weekday: 2, programId: 'plan-b' });
    await training.saveSession(input);
    const drafts = createWorkoutDraftRepository(db);
    await drafts.save(profile.id, input.date, { name: input.name, notes: '', items: input.items.map((item) => toDraft(item)), rest: defaultRestSettings() });
    await training.removeProgram(profile.id, 'plan-a');
    expect((await training.weeklyPlan(profile.id)).map((day) => day.weekday)).toEqual([1, 2]);
    expect(await training.sessions(profile.id)).toHaveLength(1); expect(await drafts.list(profile.id)).toHaveLength(1);
    await repositories.workouts.reset(profile.id); expect(await training.weeklyPlan(profile.id)).toHaveLength(2);
    await repositories.profiles.remove(profile.id); expect(await training.weeklyPlan()).toEqual([]);
  });
  it('imports v4 backups retaining favorites and metadata with an empty weekly plan', async () => {
    const { db, training, profile, strength } = await setup();
    await training.saveProgram({ id: 'p', profileId: profile.id, name: 'A', items: [strength] });
    await training.setFavorite(profile.id, strength.exerciseId, true);
    await training.addExercise(profile.id, 'Custom', 'STRENGTH', 'Notes', { muscleGroup: 'back', equipment: ['cable'] });
    const { weeklyPlan: _weeklyPlan, ...backup } = await buildBackup(db);
    const old = validateBackup({ ...backup, version: 4 });
    expect(old.weeklyPlan).toEqual([]); expect(old.favorites).toEqual(backup.favorites);
    await training.setPlanDay({ profileId: profile.id, weekday: 0, programId: 'p' });
    await restoreBackup(db, old);
    expect(await training.weeklyPlan()).toEqual([]);
    expect(await training.favorites()).toEqual(backup.favorites); expect(await training.exercises()).toEqual(backup.exercises);
  });
  it('validates backup plan days, duplicate choices and profile/program references', async () => {
    const { db, training, repositories, profile, strength } = await setup();
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 165, weeklyGoal: 3 });
    await training.saveProgram({ id: 'p', profileId: profile.id, name: 'A', items: [strength] });
    const backup = await buildBackup(db);
    const day = { profileId: profile.id, weekday: 0, programId: 'p' };
    for (const weeklyPlan of [undefined, null, [{ ...day, weekday: 7 }], [{ ...day, weekday: 0.5 }], [{ ...day, programId: undefined }], [day, { ...day, programId: null }], [{ ...day, profileId: 'missing' }], [{ ...day, programId: 'missing' }], [{ ...day, profileId: other.id }]]) {
      expect(() => validateBackup({ ...backup, weeklyPlan })).toThrow('weekly plan');
    }
    expect(validateBackup({ ...backup, weeklyPlan: [{ ...day, programId: null }] }).weeklyPlan).toHaveLength(1);
  });
  it('preserves the previous plan and all data if a plan save or restore write fails', async () => {
    const { db, adapter, training, profile, input, strength } = await setup();
    await training.saveProgram({ id: 'p', profileId: profile.id, name: 'A', items: [strength] });
    const day = { profileId: profile.id, weekday: 0, programId: 'p' };
    await training.setPlanDay(day); await training.saveSession(input);
    const backup = await buildBackup(db);
    const broken = { ...adapter, runAsync: async (sql: string, ...params: (string | number | null)[]) => {
      if (sql.includes('INSERT INTO training_weekly_plan')) throw new Error('disk full');
      return adapter.runAsync(sql, ...params);
    } } as unknown as SQLiteDatabase;
    await expect(createTrainingRepository(broken).setPlanDay({ ...day, programId: null })).rejects.toThrow('disk full');
    expect(await training.weeklyPlan(profile.id)).toEqual([day]);
    await expect(restoreBackup(broken, backup)).rejects.toThrow('disk full');
    expect(await training.weeklyPlan()).toEqual(backup.weeklyPlan); expect(await training.sessions()).toEqual(backup.sessions);
  });
  it('upgrades v3 while preserving programs and completed sessions', async () => {
    const { sqlite, db, training, input, strength, profile } = await setup();
    await training.saveSession(input);
    await training.saveProgram({ id: 'old', profileId: profile.id, name: 'Old program', items: [strength] });
    sqlite.exec('DROP TABLE profile_vacations; DROP TABLE training_weekly_plan; DROP TABLE workout_drafts; DROP TABLE training_favorites; ALTER TABLE training_exercises DROP COLUMN muscle_group; ALTER TABLE training_exercises DROP COLUMN equipment; PRAGMA user_version = 3');
    await migrateDatabase(db); await migrateDatabase(db);
    expect(await training.sessions(profile.id)).toHaveLength(1);
    expect(await training.programs(profile.id)).toHaveLength(1);
    expect(await createWorkoutDraftRepository(db).list(profile.id)).toEqual([]);
  });
  it('restores partial drafts and timer deadlines without adding workout history', async () => {
    const { db, repositories, training, profile, input } = await setup();
    const drafts = createWorkoutDraftRepository(db);
    const content = { name: input.name, notes: input.notes, items: input.items.map((item) => toDraft(item)), rest: { ...defaultRestSettings(), timer: startRest(90, 1000) } };
    content.items[0]!.sets[0]!.weightKg = '42,';
    content.items[0]!.sets[0]!.done = true;
    await drafts.save(profile.id, input.date, content);
    await drafts.save(profile.id, input.date, { ...content, notes: 'Latest edit' });
    expect(await createWorkoutDraftRepository(db).get(profile.id, input.date)).toMatchObject({ ...content, notes: 'Latest edit' });
    expect(await drafts.list(profile.id)).toHaveLength(1);
    expect(await training.sessions(profile.id)).toEqual([]);
    expect(await repositories.workouts.listForProfile(profile.id)).toEqual([]);
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 170, weeklyGoal: 2 });
    expect(await drafts.get(other.id, input.date)).toBeNull();
    const custom = await training.addExercise(profile.id, 'Private exercise', 'STRENGTH');
    await expect(drafts.save(other.id, input.date, { ...content, items: [toDraft(newTrainingItem(custom))] })).rejects.toThrow('this profile');
  });
  it('finalizes history and removes the draft in one transaction, retaining the draft if finalization fails', async () => {
    const { db, adapter, training, profile, input } = await setup();
    const drafts = createWorkoutDraftRepository(db);
    const content = { name: input.name, notes: input.notes, items: input.items.map((item) => toDraft(item, true)), rest: defaultRestSettings() };
    await drafts.save(profile.id, input.date, content);
    const broken = { ...adapter, runAsync: async (sql: string, ...params: (string | number | null)[]) => {
      if (sql.startsWith('DELETE FROM workout_drafts')) throw new Error('disk full');
      return adapter.runAsync(sql, ...params);
    } } as unknown as SQLiteDatabase;
    await expect(createTrainingRepository(broken).saveSession(input)).rejects.toThrow('disk full');
    expect(await training.sessions(profile.id)).toEqual([]);
    expect(await drafts.get(profile.id, input.date)).toMatchObject(content);
    await training.saveSession(input);
    expect(await drafts.get(profile.id, input.date)).toBeNull();
    expect(await training.sessions(profile.id)).toHaveLength(1);
    await drafts.save(profile.id, input.date, { ...content, notes: 'Unsaved edit' });
    await drafts.remove(profile.id, input.date);
    expect((await training.sessions(profile.id))[0]!.notes).toBe(input.notes);
  });
  it('clears drafts on day deletion, reset, restore and profile deletion', async () => {
    const { db, repositories, profile, input } = await setup();
    const drafts = createWorkoutDraftRepository(db);
    const content = { name: input.name, notes: '', items: input.items.map((item) => toDraft(item)), rest: defaultRestSettings() };
    await drafts.save(profile.id, input.date, content);
    await repositories.workouts.removeForDate(profile.id, input.date);
    expect(await drafts.list(profile.id)).toEqual([]);
    await drafts.save(profile.id, input.date, content);
    await repositories.workouts.reset(profile.id);
    expect(await drafts.list(profile.id)).toEqual([]);
    await drafts.save(profile.id, input.date, content);
    const backup = await buildBackup(db);
    expect(backup).not.toHaveProperty('drafts');
    await restoreBackup(db, backup);
    expect(await drafts.list(profile.id)).toEqual([]);
    await drafts.save(profile.id, input.date, content);
    await repositories.profiles.remove(profile.id);
    expect(await drafts.list(profile.id)).toEqual([]);
  });
  it('upgrades version 2 without losing old workouts and can initialize again', async () => {
    const { sqlite, db, repositories, profile } = await setup();
    await repositories.workouts.upsert(profile.id, '2026-08-01', 'CARDIO');
    sqlite.exec('DROP TABLE profile_vacations; DROP TABLE training_weekly_plan; DROP TABLE workout_drafts; DROP TABLE training_favorites; DROP TABLE training_sessions; DROP TABLE training_programs; DROP TABLE training_exercises; PRAGMA user_version = 2');
    await migrateDatabase(db); await migrateDatabase(db);
    expect((await repositories.workouts.listForProfile(profile.id))[0]!.type).toBe('CARDIO');
    expect(sqlite.prepare('PRAGMA user_version').get()).toMatchObject({ user_version: 7 });
  });
  it('atomically saves and edits one mixed day, preserving its id and exposing calendar details', async () => {
    const { training, repositories, profile, input, strength } = await setup();
    await training.saveSession(input);
    const first = (await training.sessions(profile.id))[0]!;
    expect((await repositories.workouts.listRange(profile.id, '2026-08-01', '2026-08-31'))[0]).toMatchObject({ type: 'STRENGTH_CARDIO', hasDetails: true });
    await expect(repositories.workouts.upsert(profile.id, input.date, 'CARDIO')).rejects.toThrow('detailed workout');
    await training.saveSession({ ...input, items: [strength] });
    expect(await training.sessions(profile.id)).toHaveLength(1);
    expect((await training.sessions(profile.id))[0]!.workoutId).toBe(first.workoutId);
    expect((await repositories.workouts.listForProfile(profile.id))[0]!.type).toBe('STRENGTH');
    expect((await repositories.profiles.get(profile.id))!.trackingStartDate).toBe(input.date);
  });
  it('keeps historical sets independent of program edits or program deletion', async () => {
    const { training, profile, input, strength } = await setup();
    const program = { id: 'program1', profileId: profile.id, name: 'Day A', items: [strength] };
    await training.saveProgram(program); await training.saveSession(input);
    await training.saveProgram({ ...program, items: [{ ...strength, sets: [{ weightKg: 90, reps: 5 }] }] });
    await training.removeProgram(profile.id, program.id);
    expect((await training.sessions(profile.id))[0]!.items[0]!.sets[0]!.weightKg).toBe(60);
  });
  it('isolates custom exercises and programs between profiles', async () => {
    const { training, repositories, profile, input, strength } = await setup();
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 165, weeklyGoal: 3 });
    const custom = await training.addExercise(profile.id, 'Custom row', 'STRENGTH', 'My setup');
    await expect(training.saveSession({ ...input, profileId: other.id, items: [newTrainingItem(custom)] })).rejects.toThrow('this profile');
    expect(await training.sessions(other.id)).toEqual([]);
    await training.saveProgram({ id: 'shared-id', profileId: profile.id, name: 'A', items: [strength] });
    await expect(training.saveProgram({ id: 'shared-id', profileId: other.id, name: 'B', items: [strength] })).rejects.toThrow('not found');
    await training.removeProgram(other.id, 'shared-id');
    expect(await training.programs(profile.id)).toHaveLength(1);
  });
  it('cascades date deletion and workout resets while keeping reusable programs', async () => {
    const { training, repositories, profile, input, strength } = await setup();
    await training.saveProgram({ id: 'p', profileId: profile.id, name: 'A', items: [strength] });
    await training.saveSession(input); await repositories.workouts.removeForDate(profile.id, input.date);
    expect(await training.sessions(profile.id)).toEqual([]);
    await training.saveSession(input); await repositories.workouts.reset(profile.id);
    expect(await training.sessions(profile.id)).toEqual([]); expect(await training.programs(profile.id)).toHaveLength(1);
    await repositories.profiles.remove(profile.id);
    expect(await training.programs()).toEqual([]);
  });
  it('round-trips guides, tags, favorites, plans, programs, strength and cardio in current backups', async () => {
    const { training, db, profile, input } = await setup();
    const custom = await training.addExercise(profile.id, 'Custom ride', 'CARDIO', 'Set the saddle first', { muscleGroup: 'legs', equipment: ['bike'] });
    await training.setFavorite(profile.id, custom.id, true);
    await training.setFavorite(profile.id, 'builtin:squat', true);
    const items = [...input.items, newTrainingItem(custom)];
    await training.saveProgram({ id: 'p', profileId: profile.id, name: 'A', items });
    await training.setPlanDay({ profileId: profile.id, weekday: 0, programId: 'p' });
    await training.setPlanDay({ profileId: profile.id, weekday: 1, programId: null });
    await training.saveSession({ ...input, items });
    const backup = await buildBackup(db);
    expect(validateBackup(JSON.parse(JSON.stringify(backup)))).toMatchObject({ version: 7, exercises: [custom], favorites: backup.favorites, weeklyPlan: backup.weeklyPlan });
    await restoreBackup(db, backup);
    const restored = await buildBackup(db);
    expect(restored.sessions).toEqual(backup.sessions); expect(restored.programs).toEqual(backup.programs); expect(restored.exercises).toEqual(backup.exercises);
    expect(restored.favorites).toEqual(backup.favorites);
    expect(restored.weeklyPlan).toEqual(backup.weeklyPlan);
  });
  it('upgrades v4 without changing existing drafts, guides or logged sets', async () => {
    const { sqlite, db, training, profile, input } = await setup();
    const custom = await training.addExercise(profile.id, 'Older custom', 'STRENGTH', 'My guide');
    const content = { name: input.name, notes: '', items: input.items.map((item) => toDraft(item)), rest: defaultRestSettings() };
    await training.saveSession(input);
    await createWorkoutDraftRepository(db).save(profile.id, input.date, content);
    sqlite.exec('DROP TABLE profile_vacations; DROP TABLE training_weekly_plan; DROP TABLE training_favorites; ALTER TABLE training_exercises DROP COLUMN muscle_group; ALTER TABLE training_exercises DROP COLUMN equipment; PRAGMA user_version = 4');
    await migrateDatabase(db); await migrateDatabase(db);
    expect(await training.exercises(profile.id)).toEqual([custom]);
    expect(await training.favorites(profile.id)).toEqual([]);
    expect((await training.sessions(profile.id))[0]).toMatchObject(input);
    expect(await createWorkoutDraftRepository(db).get(profile.id, input.date)).toMatchObject(content);
  });
  it('keeps favorites idempotent and profile-scoped, retaining them on workout reset', async () => {
    const { training, repositories, profile } = await setup();
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 165, weeklyGoal: 3 });
    const custom = await training.addExercise(profile.id, 'Custom', 'STRENGTH');
    await training.setFavorite(profile.id, custom.id, true); await training.setFavorite(profile.id, custom.id, true);
    expect(await training.favorites(profile.id)).toEqual([{ profileId: profile.id, exerciseId: custom.id }]);
    expect(await training.favorites(other.id)).toEqual([]);
    await expect(training.setFavorite(other.id, custom.id, true)).rejects.toThrow('this profile');
    await expect(training.setFavorite(profile.id, 'missing', true)).rejects.toThrow('this profile');
    await training.setFavorite(other.id, custom.id, false);
    await repositories.workouts.reset(profile.id);
    expect(await training.favorites(profile.id)).toHaveLength(1);
    await training.setFavorite(profile.id, custom.id, false);
    expect(await training.favorites(profile.id)).toEqual([]);
    await training.setFavorite(profile.id, 'builtin:run', true);
    await repositories.profiles.remove(profile.id);
    expect(await training.favorites()).toEqual([]);
  });
  it('restores v3 custom exercises and completed sessions with no favorites or metadata required', async () => {
    const { db, training, profile, input } = await setup();
    const custom = await training.addExercise(profile.id, 'Legacy', 'STRENGTH', 'Old notes');
    await training.saveSession({ ...input, items: [newTrainingItem(custom)] });
    const { favorites: _favorites, ...backup } = await buildBackup(db);
    const { equipment: _equipment, ...legacyExercise } = custom;
    const imported = validateBackup({ ...backup, version: 3, exercises: [legacyExercise] });
    expect(imported.favorites).toEqual([]);
    await restoreBackup(db, imported);
    expect(await training.sessions(profile.id)).toEqual(backup.sessions);
    expect(await training.exercises(profile.id)).toEqual([custom]);
  });
  it('rejects invalid tags and missing, duplicate or foreign favorites before restore', async () => {
    const { db, training, repositories, profile } = await setup();
    const custom = await training.addExercise(profile.id, 'Tagged', 'STRENGTH', '', { muscleGroup: 'back', equipment: ['cable', 'machine'] });
    const other = await repositories.profiles.create({ name: 'Other', sex: 'FEMALE', heightCm: 165, weeklyGoal: 3 });
    const backup = await buildBackup(db);
    const favorite = { profileId: profile.id, exerciseId: custom.id };
    for (const favorites of [undefined, [{ ...favorite, profileId: 'missing' }], [{ ...favorite, exerciseId: 'missing' }], [{ ...favorite, profileId: other.id }], [favorite, favorite]]) {
      expect(() => validateBackup({ ...backup, favorites })).toThrow('favorites');
    }
    for (const metadata of [{ muscleGroup: 'unknown' }, { equipment: ['cable', 'cable'] }, { equipment: null }, { equipment: ['unknown'] }]) {
      expect(() => validateBackup({ ...backup, exercises: [{ ...custom, ...metadata }] })).toThrow('training records');
    }
  });
  it('rejects corrupt backups with mismatched workout or foreign exercise references', async () => {
    const { db, training, input } = await setup(); await training.saveSession(input);
    const backup = await buildBackup(db);
    expect(() => validateBackup({ ...backup, sessions: [{ ...backup.sessions[0], profileId: 'missing' }] })).toThrow();
    expect(() => validateBackup({ ...backup, sessions: [{ ...backup.sessions[0], date: '2026-08-02' }] })).toThrow('workout reference');
    expect(() => validateBackup({ ...backup, sessions: [{ ...backup.sessions[0], items: [{ ...input.items[0], exerciseId: 'missing' }] }] })).toThrow('exercise reference');
    expect(() => validateBackup({ ...backup, sessions: [...backup.sessions, ...backup.sessions] })).toThrow('training records');
  });
  it('rolls back the calendar and detailed records if a disk write fails', async () => {
    const { db, adapter, training, profile, input } = await setup();
    await training.saveSession(input);
    const broken = { ...adapter, runAsync: async (sql: string, ...params: (string | number | null)[]) => {
      if (sql.includes('INSERT INTO training_sessions')) throw new Error('disk full');
      return adapter.runAsync(sql, ...params);
    } } as unknown as SQLiteDatabase;
    await expect(createTrainingRepository(broken).saveSession({ ...input, date: '2026-08-02' })).rejects.toThrow('disk full');
    expect(await training.sessions(profile.id)).toHaveLength(1);
    expect(await createRepositories(db).workouts.listForProfile(profile.id)).toHaveLength(1);
    const backup = await buildBackup(db);
    await expect(restoreBackup(broken, backup)).rejects.toThrow('disk full');
    expect(await training.sessions(profile.id)).toEqual(backup.sessions);
  });
});
