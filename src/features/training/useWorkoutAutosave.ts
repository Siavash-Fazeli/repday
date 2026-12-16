import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { createWorkoutDraftRepository } from '@/database/workoutDraftRepository';
import { createDraftQueue, WorkoutDraftContent } from './workoutDraft';

export function useWorkoutAutosave(repository: ReturnType<typeof createWorkoutDraftRepository>, profileId: string, date: string, enabled: boolean, content: WorkoutDraftContent | null) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const suspended = useRef(false);
  const revision = useRef(0);
  const serialized = JSON.stringify(content);
  const queue = useMemo(() => createDraftQueue<string>((value) => {
    const snapshot = JSON.parse(value) as WorkoutDraftContent | null;
    return snapshot ? repository.save(profileId, date, snapshot) : repository.remove(profileId, date);
  }), [repository, profileId, date]);
  const flush = useCallback(async () => {
    if (!enabled || suspended.current) return;
    const current = ++revision.current;
    setStatus('saving');
    try {
      await queue.enqueue(serialized);
      if (current === revision.current) setStatus(serialized === 'null' ? 'idle' : 'saved');
    } catch (error) {
      if (current === revision.current) setStatus('error');
      throw error;
    }
  }, [enabled, queue, serialized]);
  useEffect(() => { void flush().catch(() => undefined); }, [flush]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => { if (state !== 'active') void flush().catch(() => undefined); });
    return () => subscription.remove();
  }, [flush]);
  const finish = async (operation: () => Promise<void>) => {
    suspended.current = true;
    await queue.drain();
    try { await operation(); }
    catch (error) { suspended.current = false; void flush().catch(() => undefined); throw error; }
  };
  return { status, flush, finish };
}
