import { todayKey } from '@/utils/date';
import { ItemDraft } from './draft';
import { exerciseHistory, TrainingItem, TrainingSession } from './model';

export function recentPerformances(sessions: TrainingSession[], profileId: string, item: Pick<TrainingItem, 'exerciseId' | 'kind'>, beforeDate?: string, today = todayKey()) {
  return exerciseHistory(sessions.filter((session) => session.profileId === profileId && session.date <= today), item.exerciseId, beforeDate)
    .filter((entry) => entry.item.kind === item.kind).slice(0, 5);
}
export type PreviousPerformance = ReturnType<typeof recentPerformances>[number];

// Match saved set order, preserving the current plan and any completed work.
export function copyPreviousValues(current: ItemDraft, previous: TrainingItem, setIndex?: number): ItemDraft {
  if (current.exerciseId !== previous.exerciseId || current.kind !== previous.kind) return current;
  if (current.kind === 'CARDIO') {
    if (current.done || setIndex !== undefined) return current;
    const durationMinutes = previous.durationMinutes === null ? '' : String(previous.durationMinutes);
    const distanceKm = previous.distanceKm === null ? '' : String(previous.distanceKm);
    return current.durationMinutes === durationMinutes && current.distanceKm === distanceKm
      ? current : { ...current, durationMinutes, distanceKm };
  }
  const sets = current.sets.map((set, index) => {
    const source = previous.sets[index];
    if (set.done || !source || (setIndex !== undefined && setIndex !== index)) return set;
    const weightKg = String(source.weightKg), reps = String(source.reps);
    if (set.weightKg === weightKg && set.reps === reps && set.rpe === undefined) return set;
    return { weightKg, reps, done: false };
  });
  return sets.every((set, index) => set === current.sets[index]) ? current : { ...current, sets };
}

export interface PreviousCopy { before: ItemDraft; after: ItemDraft; setIndex?: number }

// Item edits create a new object. An old undo must never erase a subsequent edit.
export function undoPreviousCopy(current: ItemDraft, copy?: PreviousCopy): ItemDraft {
  return copy && current === copy.after ? copy.before : current;
}
