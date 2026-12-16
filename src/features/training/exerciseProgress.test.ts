import { describe, expect, it } from 'vitest';
import { addDays } from '@/utils/date';
import { builtinExercises, newTrainingItem, TrainingItem, TrainingSession } from './model';
import { exerciseProgress, progressCoordinates } from './exerciseProgress';

const strength = { ...newTrainingItem(builtinExercises()[0]!), sets: [{ weightKg: 60, reps: 10 }, { weightKg: 70, reps: 5 }] };
const cardio = { ...newTrainingItem(builtinExercises().find((exercise) => exercise.id === 'builtin:run')!), durationMinutes: 20, distanceKm: 3 };
const session = (date: string, items: TrainingItem[] = [strength, cardio]): TrainingSession => ({ workoutId: date, profileId: 'p', date, name: 'Day', notes: '', items });

describe('saved exercise progress', () => {
  it('derives pace and speed per session without treating missing or zero distance as a pace record', () => {
    const sessions = [
      session('2026-10-11', [{ ...cardio, durationMinutes: 25, distanceKm: 5 }]),
      session('2026-10-10', [{ ...cardio, distanceKm: 0 }]),
      session('2026-10-09', [{ ...cardio, distanceKm: null }]),
      session('2026-10-08', [{ ...cardio, durationMinutes: 30, distanceKm: 5 }]),
      session('2026-10-12', [{ ...cardio, durationMinutes: 10, distanceKm: 5 }]),
    ];
    const original = structuredClone(sessions);
    expect(exerciseProgress(sessions, cardio.exerciseId, 'pace', 30, '2026-10-11')).toEqual({ total: 2, points: [{ date: '2026-10-08', value: 360 }, { date: '2026-10-11', value: 300 }] });
    expect(exerciseProgress(sessions, cardio.exerciseId, 'speed', 30, '2026-10-11').points.map((point) => point.value)).toEqual([10, 12]);
    expect(exerciseProgress(sessions, cardio.exerciseId, 'duration', 30, '2026-10-11').total).toBe(4);
    expect(exerciseProgress(sessions, cardio.exerciseId, 'distance', 30, '2026-10-11').points.map((point) => point.value)).toEqual([5, 0, 5]);
    expect(exerciseProgress([session('2026-10-11')], strength.exerciseId, 'pace', 'ALL', '2026-10-11').total).toBe(0);
    expect(exerciseProgress([session('2026-10-11')], strength.exerciseId, 'speed', 'ALL', '2026-10-11').total).toBe(0);
    expect(sessions).toEqual(original);
  });
  it('keeps rowing/swimming pace units consistent and omits nonfinite derived values', () => {
    const rowing = { ...cardio, exerciseId: 'builtin:rowing', durationMinutes: 8, distanceKm: 2 };
    const swim = { ...cardio, exerciseId: 'builtin:swim', durationMinutes: 20, distanceKm: 1 };
    const sessions = [session('2026-10-01', [rowing, swim]), session('2026-10-02', [{ ...rowing, distanceKm: Number.MIN_VALUE }, { ...swim, durationMinutes: Infinity }])];
    for (const item of [rowing, swim]) {
      const data = exerciseProgress(sessions, item.exerciseId, 'pace', 'ALL', '2026-10-11');
      expect(data).toEqual({ total: 1, points: [{ date: '2026-10-01', value: 120 }] });
      expect(progressCoordinates(data.points).points[0]).toMatchObject({ x: 160, y: 20 });
    }
  });
  it('averages rated sets only, excludes unrated sessions and fixes the effort scale at 10', () => {
    const sessions = [session('2026-10-01'), session('2026-10-02', [{ ...strength, sets: [
      { weightKg: 50, reps: 10, rpe: 7 }, { weightKg: 60, reps: 8, rpe: 8.5 }, { weightKg: 65, reps: 6 },
    ] }]), session('2026-10-03', [{ ...strength, sets: [{ weightKg: 60, reps: 10, rpe: 9 }] }])];
    const data = exerciseProgress(sessions, strength.exerciseId, 'rpe', 30, '2026-10-11');
    expect(data.points).toEqual([{ date: '2026-10-02', value: 7.75 }, { date: '2026-10-03', value: 9 }]);
    expect(data.total).toBe(2);
    expect(exerciseProgress(sessions, cardio.exerciseId, 'rpe', 'ALL', '2026-10-11').points).toEqual([]);
    expect(progressCoordinates(data.points, 10).max).toBe(10);
    expect(progressCoordinates([], 10)).toEqual({ max: 10, points: [] });
    expect(exerciseProgress(sessions, strength.exerciseId, 'volume', 30, '2026-10-11').points[1]!.value).toBe(1370);
  });
  it('separates highest load, entered volume and total repetitions in chronological order', () => {
    const sessions = [session('2026-10-11'), session('2026-10-01', [{ ...strength, sets: [{ weightKg: 50, reps: 12 }] }])];
    expect(exerciseProgress(sessions, strength.exerciseId, 'weight', 'ALL', '2026-10-11').points).toEqual([{ date: '2026-10-01', value: 50 }, { date: '2026-10-11', value: 70 }]);
    expect(exerciseProgress(sessions, strength.exerciseId, 'volume', 'ALL', '2026-10-11').points.map((point) => point.value)).toEqual([600, 950]);
    expect(exerciseProgress(sessions, strength.exerciseId, 'reps', 'ALL', '2026-10-11').points.map((point) => point.value)).toEqual([12, 15]);
    expect(exerciseProgress(sessions, 'missing', 'weight', 'ALL', '2026-10-11').points).toEqual([]);
    expect(exerciseProgress(sessions, strength.exerciseId, 'duration', 'ALL', '2026-10-11').points).toEqual([]);
  });
  it('excludes missing distance but retains an explicitly recorded zero and bodyweight reps', () => {
    const sessions = [session('2026-10-09', [{ ...cardio, distanceKm: null }]), session('2026-10-10', [{ ...cardio, distanceKm: 0 }]), session('2026-10-11')];
    expect(exerciseProgress(sessions, cardio.exerciseId, 'distance', 30, '2026-10-11').points.map((point) => point.value)).toEqual([0, 3]);
    expect(exerciseProgress(sessions, cardio.exerciseId, 'duration', 30, '2026-10-11').points).toHaveLength(3);
    const bodyweight = [session('2026-10-11', [{ ...strength, sets: [{ weightKg: 0, reps: 20 }] }])];
    expect(exerciseProgress(bodyweight, strength.exerciseId, 'weight', 30, '2026-10-11').points[0]!.value).toBe(0);
    expect(exerciseProgress(bodyweight, strength.exerciseId, 'reps', 30, '2026-10-11').points[0]!.value).toBe(20);
  });
  it('includes today and the local-day boundary, excludes future dates, and limits to the latest 40', () => {
    const today = '2026-10-11';
    const sessions = Array.from({ length: 100 }, (_, index) => session(addDays(today, 1 - index)));
    const month = exerciseProgress(sessions, strength.exerciseId, 'weight', 30, today);
    expect(month.total).toBe(30);
    expect(month.points[0]!.date).toBe(addDays(today, -29));
    expect(month.points.at(-1)!.date).toBe(today);
    expect(exerciseProgress(sessions, strength.exerciseId, 'weight', 90, today).total).toBe(90);
    const all = exerciseProgress(sessions, strength.exerciseId, 'weight', 'ALL', today);
    expect(all.total).toBe(99); expect(all.points).toHaveLength(40);
    expect(all.points[0]!.date).toBe(addDays(today, -39));
  });
  it('spaces points by calendar date and gives empty, single and zero series finite coordinates', () => {
    expect(progressCoordinates([])).toEqual({ max: 1, points: [] });
    expect(progressCoordinates([{ date: '2026-10-01', value: 0 }]).points[0]).toMatchObject({ x: 160, y: 150 });
    const plot = progressCoordinates([{ date: '2026-10-01', value: 10 }, { date: '2026-10-02', value: 10 }, { date: '2026-10-11', value: 10 }]);
    expect(plot.points.map((point) => point.x)).toEqual([20, 48, 300]);
    expect(plot.points.every((point) => point.y === 20)).toBe(true);
  });
});
