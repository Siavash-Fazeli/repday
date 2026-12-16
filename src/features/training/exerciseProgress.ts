import { addDays, daysInclusive } from '@/utils/date';
import { TrainingItem, TrainingSession } from './model';
import { cardioMetrics } from './cardioMetrics';

export type ProgressMetric = 'weight' | 'volume' | 'reps' | 'duration' | 'distance' | 'rpe' | 'pace' | 'speed';
export type ProgressRange = 30 | 90 | 'ALL';
export interface ProgressPoint { date: string; value: number }
export const metricLabels = { weight: 'progressWeight', volume: 'totalVolume', reps: 'progressReps', duration: 'durationMinutes', distance: 'progressDistance', rpe: 'progressRpe', pace: 'averagePace', speed: 'averageSpeed' } as const;

function itemValue(item: TrainingItem, metric: ProgressMetric): number | null {
  if (item.kind === 'CARDIO') {
    if (metric === 'duration') return item.durationMinutes;
    if (metric === 'distance') return item.distanceKm;
    const metrics = cardioMetrics(item.durationMinutes, item.distanceKm, item.exerciseId);
    return metric === 'pace' ? metrics?.paceSeconds ?? null : metric === 'speed' ? metrics?.speedKmh ?? null : null;
  }
  if (!item.sets.length) return null;
  if (metric === 'weight') return Math.max(...item.sets.map((set) => set.weightKg));
  if (metric === 'volume') return item.sets.reduce((total, set) => total + set.weightKg * set.reps, 0);
  if (metric === 'reps') return item.sets.reduce((total, set) => total + set.reps, 0);
  if (metric === 'rpe') {
    const ratings = item.sets.flatMap((set) => set.rpe === undefined ? [] : [set.rpe]);
    return ratings.length ? ratings.reduce((total, value) => total + value, 0) / ratings.length : null;
  }
  return null;
}

// Accept only saved sessions: unfinished drafts and program targets never enter this series.
export function exerciseProgress(sessions: TrainingSession[], exerciseId: string, metric: ProgressMetric, range: ProgressRange, today: string) {
  const start = range === 'ALL' ? null : addDays(today, 1 - range);
  const all: ProgressPoint[] = [];
  for (const session of sessions) {
    if (session.date > today || (start !== null && session.date < start)) continue;
    const item = session.items.find((entry) => entry.exerciseId === exerciseId);
    const value = item ? itemValue(item, metric) : null;
    if (value !== null && Number.isFinite(value)) all.push({ date: session.date, value });
  }
  all.sort((a, b) => a.date.localeCompare(b.date));
  return { points: all.slice(-40), total: all.length };
}

export function progressCoordinates(points: ProgressPoint[], fixedMax?: number) {
  const max = Math.max(fixedMax ?? 1, ...points.map((point) => point.value));
  const first = points[0]?.date;
  const last = points.at(-1)?.date;
  const days = first && last ? daysInclusive(first, last) - 1 : 0;
  return { max, points: points.map((point) => ({ ...point,
    x: days && first ? 20 + (daysInclusive(first, point.date) - 1) / days * 280 : 160,
    y: 150 - point.value / max * 130,
  })) };
}
