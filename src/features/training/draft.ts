import { TrainingItem } from './model';

export interface ItemDraft extends Omit<TrainingItem, 'sets' | 'durationMinutes' | 'distanceKm'> {
  sets: { weightKg: string; reps: string; done: boolean; rpe?: string }[];
  durationMinutes: string;
  distanceKm: string;
  done: boolean;
}
export function toDraft(item: TrainingItem, done = false): ItemDraft {
  // New/previous-value targets must not claim the effort of an earlier workout.
  return { ...item, sets: item.sets.map((set) => ({ weightKg: String(set.weightKg), reps: String(set.reps), done,
    ...(done && set.rpe !== undefined ? { rpe: String(set.rpe) } : {}) })),
    durationMinutes: item.durationMinutes === null ? '' : String(item.durationMinutes),
    distanceKm: item.distanceKm === null ? '' : String(item.distanceKm), done };
}
export function parseTrainingNumber(value: string): number {
  const trimmed = value.trim().replace(',', '.');
  return /^\d+(?:\.\d+)?$/.test(trimmed) ? Number(trimmed) : NaN;
}
export function fromDraft(items: ItemDraft[], program: boolean): TrainingItem[] {
  return items.flatMap((item) => {
    const sets = item.sets.filter((set) => program || set.done).map((set) => ({ weightKg: parseTrainingNumber(set.weightKg), reps: parseTrainingNumber(set.reps),
      ...(!program && set.rpe?.trim() ? { rpe: parseTrainingNumber(set.rpe) } : {}) }));
    if (!program && (item.kind === 'STRENGTH' ? !sets.length : !item.done)) return [];
    return [{ exerciseId: item.exerciseId, name: item.name, kind: item.kind, sets,
      durationMinutes: item.kind === 'CARDIO' ? parseTrainingNumber(item.durationMinutes) : null,
      distanceKm: item.kind === 'CARDIO' && item.distanceKm.trim() ? parseTrainingNumber(item.distanceKm) : null }];
  });
}
