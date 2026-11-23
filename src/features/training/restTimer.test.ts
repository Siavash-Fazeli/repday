import { describe, expect, it } from 'vitest';
import { defaultRestSettings, extendRest, pauseRest, remainingRestMs, resumeRest, startRest, validRestSettings } from './restTimer';

describe('offline rest timer', () => {
  it('uses elapsed wall time across backgrounding and process restart without ticking', () => {
    const timer = JSON.parse(JSON.stringify(startRest(90, 1000)));
    expect(remainingRestMs(timer, 31000)).toBe(60000);
    expect(remainingRestMs(timer, 91000)).toBe(0);
    expect(remainingRestMs(timer, 600000)).toBe(0);
    expect(remainingRestMs(timer, 0)).toBe(90000);
  });
  it('preserves paused time and starts a new deadline on resume', () => {
    const paused = pauseRest(startRest(90, 1000), 31000);
    expect(remainingRestMs(paused, 600000)).toBe(60000);
    const resumed = resumeRest(paused, 600000);
    expect(remainingRestMs(resumed, 615000)).toBe(45000);
  });
  it('extends running, paused and expired timers without negative or unbounded values', () => {
    expect(remainingRestMs(extendRest(startRest(30, 1000), 41000), 41000)).toBe(30000);
    expect(extendRest(pauseRest(startRest(30, 1000), 11000), 90000)).toEqual({ endsAt: null, remainingMs: 50000 });
    expect(remainingRestMs(extendRest(startRest(3600, 1000), 1000), 1000)).toBe(3600000);
  });
  it('rejects malformed persisted timer settings', () => {
    expect(validRestSettings(defaultRestSettings())).toBe(true);
    for (const timer of [undefined, {}, { endsAt: -1, remainingMs: 20 }, { endsAt: null, remainingMs: NaN }, { endsAt: null, remainingMs: 3600001 }]) {
      expect(validRestSettings({ ...defaultRestSettings(), timer })).toBe(false);
    }
  });
});
