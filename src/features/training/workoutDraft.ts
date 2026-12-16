import { isDateKey, todayKey } from '@/utils/date';
import { ItemDraft } from './draft';
import { RestSettings, validRestSettings } from './restTimer';

export interface WorkoutDraftContent { name: string; notes: string; items: ItemDraft[]; rest: RestSettings }
export interface WorkoutDraft extends WorkoutDraftContent { profileId: string; date: string; updatedAt: string }
const text = (v: unknown, length: number) => typeof v === 'string' && v.length <= length;
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

// Partial number strings (including an empty field or "12,") must survive an interruption.
export function validWorkoutDraft(value: unknown): value is WorkoutDraft {
  if (!object(value) || !text(value.profileId, 160) || !value.profileId || typeof value.date !== 'string' ||
      !isDateKey(value.date) || value.date > todayKey() || !text(value.name, 80) || !text(value.notes, 2000) ||
      typeof value.updatedAt !== 'string' || !Number.isFinite(Date.parse(value.updatedAt)) || !validRestSettings(value.rest) ||
      !Array.isArray(value.items) || value.items.length > 50) return false;
  const ids = new Set<string>();
  return value.items.every((item: unknown) => {
    if (!object(item) || typeof item.exerciseId !== 'string' || !item.exerciseId || item.exerciseId.length > 160 || ids.has(item.exerciseId) ||
        !text(item.name, 80) || !item.name || !['STRENGTH', 'CARDIO'].includes(String(item.kind)) || typeof item.done !== 'boolean' ||
        !text(item.durationMinutes, 30) || !text(item.distanceKm, 30) || !Array.isArray(item.sets) || item.sets.length > 50) return false;
    ids.add(item.exerciseId);
    return (item.kind !== 'CARDIO' || item.sets.length === 0) && item.sets.every((set: unknown) => object(set) && text(set.weightKg, 30) && text(set.reps, 30) && typeof set.done === 'boolean' && (set.rpe === undefined || text(set.rpe, 30)));
  });
}

// Serialize writes so an older keystroke cannot overwrite a newer snapshot.
export function createDraftQueue<T>(write: (value: T) => Promise<void>) {
  let tail = Promise.resolve();
  return {
    enqueue(value: T) { const result = tail.catch(() => undefined).then(() => write(value)); tail = result; return result; },
    drain() { return tail.catch(() => undefined); },
  };
}
