import { describe, expect, it } from 'vitest';
import { builtinExercises, newTrainingItem } from './model';
import { toDraft } from './draft';
import { defaultRestSettings } from './restTimer';
import { createDraftQueue, validWorkoutDraft } from './workoutDraft';

describe('unfinished workouts', () => {
  it('preserves partial input, empty sets and completion state without treating it as a completed log', () => {
    const item = toDraft(newTrainingItem(builtinExercises()[0]!));
    item.sets = [{ weightKg: '42,', reps: '', done: true }];
    const draft = { profileId: 'p', date: '2026-08-01', name: '', notes: 'Partial entry', items: [item], rest: defaultRestSettings(), updatedAt: new Date().toISOString() };
    expect(validWorkoutDraft(draft)).toBe(true);
    expect(validWorkoutDraft({ ...draft, items: [{ ...item, sets: [] }] })).toBe(true);
    expect(validWorkoutDraft({ ...draft, items: [item, item] })).toBe(false);
    expect(validWorkoutDraft({ ...draft, date: '2026-02-30' })).toBe(false);
    expect(validWorkoutDraft({ ...draft, items: [{ ...item, sets: [{ weightKg: '1'.repeat(31), reps: '2', done: false }] }] })).toBe(false);
  });
  it('serializes rapid edits and drains all pending writes before finalization', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const written: string[] = [];
    const queue = createDraftQueue<string>(async (value) => { if (value === 'first') await gate; written.push(value); });
    const first = queue.enqueue('first');
    const second = queue.enqueue('latest');
    let finished = false;
    const finalization = queue.drain().then(() => { finished = true; });
    await Promise.resolve();
    expect(written).toEqual([]); expect(finished).toBe(false);
    release(); await Promise.all([first, second, finalization]);
    expect(written).toEqual(['first', 'latest']); expect(finished).toBe(true);
  });
  it('keeps optional, blank and partial RPE input while rejecting unsafe draft shapes', () => {
    const item = toDraft(newTrainingItem(builtinExercises()[0]!));
    const draft = { profileId: 'p', date: '2026-08-01', name: '', notes: '', items: [item], rest: defaultRestSettings(), updatedAt: new Date().toISOString() };
    for (const rpe of [undefined, '', '8,', '8.5']) {
      item.sets[0]!.rpe = rpe;
      expect(validWorkoutDraft(draft)).toBe(true);
    }
    for (const rpe of [null, 8, {}, '1'.repeat(31)]) {
      expect(validWorkoutDraft({ ...draft, items: [{ ...item, sets: [{ ...item.sets[0], rpe }] }] })).toBe(false);
    }
  });
  it('allows recovery after a failed disk write', async () => {
    const written: string[] = [];
    const queue = createDraftQueue<string>(async (value) => { if (value === 'bad') throw new Error('disk full'); written.push(value); });
    await expect(queue.enqueue('bad')).rejects.toThrow('disk full');
    await queue.enqueue('retry'); await queue.drain();
    expect(written).toEqual(['retry']);
  });
});
