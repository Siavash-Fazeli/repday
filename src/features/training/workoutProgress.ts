import { fromDraft, ItemDraft } from './draft';
import { historyItemTotals } from './history';
import { TrainingItem, validItems } from './model';

// This is a preview, never a filtered save payload. Saving still rejects any
// invalid checked entry instead of silently dropping it from the workout.
export function workoutProgress(items: ItemDraft[]) {
  const validEntries: TrainingItem[] = [];
  const exercises = items.map((item) => {
    const total = item.kind === 'STRENGTH' ? item.sets.length : 1;
    const pending: number[] = [];
    const invalid: number[] = [];
    let completed = 0;
    if (item.kind === 'STRENGTH') {
      item.sets.forEach((set, index) => {
        if (!set.done) { pending.push(index + 1); return; }
        const entry = fromDraft([{ ...item, sets: [set] }], false);
        if (!validItems(entry)) { invalid.push(index + 1); return; }
        completed += 1;
        validEntries.push(...entry);
      });
    } else if (!item.done) pending.push(1);
    else {
      const entry = fromDraft([item], false);
      if (validItems(entry)) { completed = 1; validEntries.push(...entry); }
      else invalid.push(1);
    }
    return { exerciseId: item.exerciseId, name: item.name, kind: item.kind, total, completed, pending, invalid,
      complete: total > 0 && completed === total };
  });
  const completedExercises = exercises.filter((exercise) => exercise.complete).length;
  return {
    exercises,
    completedExercises,
    remainingExercises: exercises.length - completedExercises,
    totalSets: items.reduce((sum, item) => sum + (item.kind === 'STRENGTH' ? item.sets.length : 0), 0),
    totalCardio: items.filter((item) => item.kind === 'CARDIO').length,
    pendingEntries: exercises.reduce((sum, exercise) => sum + exercise.pending.length, 0),
    invalidEntries: exercises.reduce((sum, exercise) => sum + exercise.invalid.length, 0),
    totals: historyItemTotals(validEntries),
  };
}

export type WorkoutProgress = ReturnType<typeof workoutProgress>;
