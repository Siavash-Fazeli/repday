export interface RestTimerState { endsAt: number | null; remainingMs: number }
export interface RestSettings { seconds: number; autoStart: boolean; timer: RestTimerState | null }
export const defaultRestSettings = (): RestSettings => ({ seconds: 90, autoStart: false, timer: null });
const MAX_MS = 60 * 60 * 1000;

export function remainingRestMs(timer: RestTimerState | null, now = Date.now()): number {
  return timer ? Math.max(0, Math.min(MAX_MS, timer.remainingMs, timer.endsAt === null ? timer.remainingMs : timer.endsAt - now)) : 0;
}
export function startRest(seconds: number, now = Date.now()): RestTimerState {
  const remainingMs = Math.max(0, Math.min(MAX_MS, seconds * 1000));
  return { endsAt: now + remainingMs, remainingMs };
}
export function pauseRest(timer: RestTimerState, now = Date.now()): RestTimerState {
  return { endsAt: null, remainingMs: remainingRestMs(timer, now) };
}
export function resumeRest(timer: RestTimerState, now = Date.now()): RestTimerState {
  return startRest(remainingRestMs(timer, now) / 1000, now);
}
export function extendRest(timer: RestTimerState, now = Date.now()): RestTimerState {
  const remainingMs = Math.min(MAX_MS, remainingRestMs(timer, now) + 30_000);
  return { endsAt: timer.endsAt === null ? null : now + remainingMs, remainingMs };
}
export function validRestSettings(value: unknown): value is RestSettings {
  if (!value || typeof value !== 'object') return false;
  const v = value as RestSettings;
  if (![30, 60, 90, 120, 180].includes(v.seconds) || typeof v.autoStart !== 'boolean') return false;
  return v.timer === null || (typeof v.timer === 'object' &&
    (v.timer.endsAt === null || (Number.isSafeInteger(v.timer.endsAt) && v.timer.endsAt >= 0)) &&
    Number.isFinite(v.timer.remainingMs) && v.timer.remainingMs >= 0 && v.timer.remainingMs <= MAX_MS);
}
