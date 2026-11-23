import { describe, expect, it } from 'vitest';
import { cardioMetrics, formatPace, formatSpeed, paceReference } from './cardioMetrics';
import { parseTrainingNumber } from './draft';

describe('derived cardio averages', () => {
  it('calculates speed and pace directly from time and distance, including fractional minutes', () => {
    expect(cardioMetrics(30, 5, 'builtin:run')).toEqual({ speedKmh: 10, paceSeconds: 360 });
    expect(cardioMetrics(45, 15, 'builtin:bike')).toEqual({ speedKmh: 20, paceSeconds: 180 });
    const result = cardioMetrics(parseTrainingNumber(' 12,5 '), parseTrainingNumber('2,5'), 'builtin:walk');
    expect(result).toEqual({ speedKmh: 12, paceSeconds: 300 });
  });

  it('uses 500 m for the rowing ergometer, 100 m for swimming and km for other and custom exercises', () => {
    expect(cardioMetrics(8, 2, 'builtin:rowing')).toEqual({ speedKmh: 15, paceSeconds: 120 });
    expect(cardioMetrics(20, 1, 'builtin:swim')).toEqual({ speedKmh: 3, paceSeconds: 120 });
    expect(paceReference('builtin:rowing').unitKey).toBe('pacePer500m');
    expect(paceReference('builtin:swim').unitKey).toBe('pacePer100m');
    for (const id of ['builtin:run', 'builtin:bike', 'builtin:walk', 'builtin:elliptical', 'custom:swim', 'swim', 'custom:rowing']) {
      expect(paceReference(id)).toEqual({ distanceKm: 1, unitKey: 'pacePerKm' });
      expect(cardioMetrics(20, 1, id)?.paceSeconds).toBe(1200);
    }
  });

  it('omits missing/zero distance, incomplete text and values outside the saved input bounds', () => {
    for (const distance of [null, 0, -1, 1000.01, NaN, Infinity, Number.MIN_VALUE]) expect(cardioMetrics(30, distance, 'builtin:run')).toBeNull();
    for (const minutes of [null, 0, -1, 0.009, 1440.01, NaN, Infinity]) expect(cardioMetrics(minutes, 5, 'builtin:run')).toBeNull();
    for (const text of ['', '2,', '2.', '1e2', '-1', ' ']) expect(cardioMetrics(30, parseTrainingNumber(text), 'builtin:run')).toBeNull();
    expect(cardioMetrics(0.01, 1000, 'builtin:run')).not.toBeNull();
    expect(cardioMetrics(1440, 0.01, 'builtin:run')).not.toBeNull();
  });

  it('rounds seconds with minute carry, keeps long durations and never displays 60 seconds', () => {
    expect(formatPace(299.49, 'en-GB')).toBe('4:59');
    expect(formatPace(299.5, 'en-GB')).toBe('5:00');
    expect(formatPace(3599.9, 'tr-TR')).toBe('60:00');
    expect(formatPace(6005, 'tr-TR')).toBe('100:05');
    expect(formatPace(0.1, 'en-GB')).toBe('<0:01');
    expect(formatPace(0, 'en-GB')).toBe('0:00');
    for (const value of [NaN, Infinity, -1, Number.MAX_VALUE]) expect(formatPace(value, 'en-GB')).toBe('—');
  });

  it('formats speed with the locale decimal separator and preserves a nonzero lower bound', () => {
    expect(formatSpeed(11.53846, 'en-GB')).toBe('11.54');
    expect(formatSpeed(11.53846, 'tr-TR')).toBe('11,54');
    expect(formatSpeed(0.001, 'en-GB')).toBe('<0.01');
    expect(formatSpeed(0.001, 'tr-TR')).toBe('<0,01');
    for (const value of [NaN, Infinity, -1]) expect(formatSpeed(value, 'tr-TR')).toBe('—');
  });
});
