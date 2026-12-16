import { describe, expect, it } from 'vitest';
import { bestSet, builtinExercises, exerciseHistory, newTrainingItem, TrainingSession, trainingTotals, trainingType, validItems } from './model';
import { fromDraft, parseTrainingNumber, toDraft } from './draft';
import { exerciseGuide } from './guides';
import { expandedExercise } from './expandedExercises';
import { exerciseVideo } from './exerciseVideos';

const strength = newTrainingItem(builtinExercises()[0]!);
const cardio = newTrainingItem(builtinExercises().find((e) => e.kind === 'CARDIO')!);
function session(date: string, weight: number): TrainingSession {
  return { workoutId: date, profileId: 'p1', date, name: 'Workout', notes: '', items: [{ ...strength, sets: [{ weightKg: weight, reps: 8 }] }] };
}
describe('training records', () => {
  it('records checked work only and never counts program targets as completed sets', () => {
    const drafts = [toDraft(strength), toDraft(cardio)];
    expect(fromDraft(drafts, false)).toEqual([]);
    expect(fromDraft(drafts, true)).toEqual([strength, cardio]);
    drafts[0]!.sets.push({ weightKg: '42,5', reps: '8', done: true });
    const completed = fromDraft(drafts, false);
    expect(completed).toHaveLength(1);
    expect(completed[0]!.sets).toEqual([{ weightKg: 42.5, reps: 8 }]);
  });
  it('rejects blank, negative, nonfinite, fractional reps and mismatched exercise metrics', () => {
    for (const value of ['', ' ', '-1', 'Infinity', 'NaN', '0x10', '1e4']) expect(parseTrainingNumber(value)).toBeNaN();
    expect(parseTrainingNumber('0')).toBe(0);
    expect(validItems([{ ...strength, sets: [{ weightKg: 0, reps: 8 }] }])).toBe(true);
    expect(validItems([{ ...strength, sets: [{ weightKg: 20, reps: 8.5 }] }])).toBe(false);
    expect(validItems([{ ...cardio, durationMinutes: 0 }])).toBe(false);
    expect(validItems([{ ...cardio, sets: strength.sets }])).toBe(false);
    expect(validItems([strength, strength])).toBe(false);
  });
  it('finds latest performance by workout date, separately from the heaviest set', () => {
    const records = [session('2026-08-01', 80), session('2026-09-01', 60), session('2026-07-01', 90)];
    expect(exerciseHistory(records, strength.exerciseId)[0]!.item.sets[0]!.weightKg).toBe(60);
    expect(bestSet(records, strength.exerciseId)).toEqual({ weightKg: 90, reps: 8 });
    expect(exerciseHistory(records, strength.exerciseId, '2026-09-01')[0]!.date).toBe('2026-08-01');
  });
  it('combines strength and cardio into one day and computes entered volume', () => {
    expect(trainingType([strength, cardio])).toBe('STRENGTH_CARDIO');
    expect(trainingTotals([{ ...strength, sets: [{ weightKg: 40, reps: 10 }, { weightKg: 50, reps: 8 }] }, { ...cardio, distanceKm: 2.5 }])).toEqual({ sets: 2, volumeKg: 800, minutes: 20, distanceKm: 2.5 });
  });
  it('bundles English and Turkish technique instructions or position cues for every built-in exercise', () => {
    for (const exercise of builtinExercises()) for (const language of ['en', 'tr']) {
      const illustrated = expandedExercise(exercise.id);
      if (illustrated) {
        expect(illustrated.cue[language === 'tr' ? 'tr' : 'en'].length).toBeGreaterThan(20);
        expect(exerciseVideo(illustrated.id)?.url).toMatch(/^https:\/\//);
        continue;
      }
      const guide = exerciseGuide(exercise.id, language);
      expect(guide?.steps.length).toBeGreaterThanOrEqual(3);
      expect(guide?.equipment).toBeTruthy(); expect(guide?.tip).toBeTruthy();
      expect(guide?.source).toMatch(/^https:\/\//);
    }
    expect(exerciseGuide('custom:run', 'tr')).toBeNull();
  });
});
