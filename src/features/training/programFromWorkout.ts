import { TrainingItem } from './model';

// Copy recorded work into targets. Effort belongs to the original session,
// and every nested set must be independent of that saved record.
export function programTargetsFromWorkout(items: TrainingItem[]): TrainingItem[] {
  return items.map((item) => ({
    exerciseId: item.exerciseId, name: item.name, kind: item.kind,
    sets: item.sets.map(({ weightKg, reps }) => ({ weightKg, reps })),
    durationMinutes: item.durationMinutes, distanceKm: item.distanceKm,
  }));
}
