import { describe, expect, it } from 'vitest';
import { fromDraft, toDraft } from './draft';
import { validRpe } from './effort';
import { builtinExercises, newTrainingItem, validItems, validProgram } from './model';

const item = newTrainingItem(builtinExercises()[0]!);
const rated = { ...item, sets: [{ weightKg: 60, reps: 8, rpe: 7.5 }] };

describe('optional set effort', () => {
  it('accepts half-point scores from 1 through 10 and rejects invalid values', () => {
    for (let value = 1; value <= 10; value += 0.5) expect(validRpe(value)).toBe(true);
    for (const value of [0, -1, 0.5, 10.5, 7.25, NaN, Infinity, null, undefined, '8']) expect(validRpe(value)).toBe(false);
    expect(validItems([item])).toBe(true); expect(validItems([rated])).toBe(true);
    for (const rpe of [null, '8', 7.25]) expect(validItems([{ ...item, sets: [{ ...rated.sets[0], rpe }] }])).toBe(false);
  });
  it('restores completed scores but clears them when reusing previous sets as targets', () => {
    expect(toDraft(rated, true).sets[0]).toEqual({ weightKg: '60', reps: '8', done: true, rpe: '7.5' });
    expect(fromDraft([toDraft(rated, true)], false)).toEqual([rated]);
    expect(toDraft(rated).sets[0]).toEqual({ weightKg: '60', reps: '8', done: false });
    const program = { id: 'p', profileId: 'user', name: 'Day', items: [rated] };
    expect(validProgram(program)).toBe(false);
    const targets = fromDraft([toDraft(rated, true)], true);
    expect(targets[0]!.sets[0]).toEqual({ weightKg: 60, reps: 8 });
    expect(validProgram({ ...program, items: targets })).toBe(true);
  });
  it('accepts decimal commas, treats blank scores as absent and only saves completed ratings', () => {
    const draft = toDraft(rated, true);
    draft.sets[0]!.rpe = ' 8,5 ';
    draft.sets.push({ weightKg: '40', reps: '10', done: false, rpe: 'invalid' });
    expect(fromDraft([draft], false)[0]!.sets).toEqual([{ weightKg: 60, reps: 8, rpe: 8.5 }]);
    for (const rpe of ['', ' ', undefined]) {
      draft.sets[0]!.rpe = rpe;
      expect(fromDraft([draft], false)[0]!.sets).toEqual([{ weightKg: 60, reps: 8 }]);
    }
    draft.sets[0]!.rpe = '8,';
    expect(validItems(fromDraft([draft], false))).toBe(false);
  });
});
