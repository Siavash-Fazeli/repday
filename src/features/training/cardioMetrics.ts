export function paceReference(exerciseId: string) {
  if (exerciseId === 'builtin:swim') return { distanceKm: 0.1, unitKey: 'pacePer100m' } as const;
  if (exerciseId === 'builtin:rowing') return { distanceKm: 0.5, unitKey: 'pacePer500m' } as const;
  return { distanceKm: 1, unitKey: 'pacePerKm' } as const;
}

// Use the entered total time, including any breaks the user included in it.
// Apply the same input bounds as saved cardio records, without requiring distance.
export function cardioMetrics(durationMinutes: number | null, distanceKm: number | null, exerciseId: string) {
  if (durationMinutes === null || distanceKm === null || !Number.isFinite(durationMinutes) || !Number.isFinite(distanceKm) ||
      durationMinutes < 0.01 || durationMinutes > 1440 || distanceKm <= 0 || distanceKm > 1000) return null;
  const speedKmh = distanceKm / durationMinutes * 60;
  const paceSeconds = durationMinutes / distanceKm * 60 * paceReference(exerciseId).distanceKm;
  if (!Number.isFinite(speedKmh) || speedKmh <= 0 || !Number.isFinite(paceSeconds) || paceSeconds <= 0 || !Number.isSafeInteger(Math.round(paceSeconds))) return null;
  return { speedKmh, paceSeconds };
}

// Round the whole duration before splitting, so 4:59.8 becomes 5:00, never 4:60.
export function formatPace(seconds: number, locale: string): string {
  if (!Number.isFinite(seconds) || seconds < 0 || !Number.isSafeInteger(Math.round(seconds))) return '—';
  const rounded = Math.round(seconds);
  const minutes = Math.floor(rounded / 60).toLocaleString(locale, { useGrouping: false });
  const remainder = (rounded % 60).toLocaleString(locale, { minimumIntegerDigits: 2, useGrouping: false });
  return `${seconds > 0 && rounded === 0 ? '<' : ''}${minutes}:${seconds > 0 && rounded === 0 ? (1).toLocaleString(locale, { minimumIntegerDigits: 2, useGrouping: false }) : remainder}`;
}

export function formatSpeed(speed: number, locale: string): string {
  if (!Number.isFinite(speed) || speed < 0) return '—';
  return speed > 0 && speed < 0.01 ? `<${(0.01).toLocaleString(locale)}` : speed.toLocaleString(locale, { maximumFractionDigits: 2 });
}
