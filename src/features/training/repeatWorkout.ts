import { isDateKey, todayKey } from '@/utils/date';
import { toDraft } from './draft';
import { Exercise, TrainingSession, validSession } from './model';
import { defaultRestSettings } from './restTimer';
import { WorkoutDraft, WorkoutDraftContent } from './workoutDraft';

export type RepeatWorkoutStart = { kind: 'draft' | 'saved' } | { kind: 'new'; sourceDate: string; content: WorkoutDraftContent };

export function repeatWorkoutStart(profileId: string, date: string, sourceId: string, sessions: TrainingSession[], exercises: Exercise[], draft: WorkoutDraft | null): RepeatWorkoutStart {
  if (!isDateKey(date) || date > todayKey()) throw new Error('Invalid workout date.');
  // Existing work takes precedence even when the requested source was deleted.
  if (draft?.profileId === profileId && draft.date === date) return { kind: 'draft' };
  if (sessions.some((session) => session.profileId === profileId && session.date === date)) return { kind: 'saved' };
  const source = sessions.find((session) => session.profileId === profileId && session.workoutId === sourceId);
  if (!source || !validSession(source) || source.date >= date) throw new Error('Earlier workout not found in this profile.');
  const library = exercises.filter((exercise) => exercise.profileId === null || exercise.profileId === profileId);
  const items = source.items.map((item) => {
    const exercise = library.find((entry) => entry.id === item.exerciseId && entry.kind === item.kind);
    if (!exercise) throw new Error('Exercise not found in this profile.');
    return toDraft({ ...item, name: exercise.name });
  });
  return { kind: 'new', sourceDate: source.date, content: { name: source.name, notes: '', items, rest: defaultRestSettings() } };
}
