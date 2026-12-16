import { describe, expect, it } from 'vitest';
import { exerciseVideo } from './exerciseVideos';
import { builtinExercises } from './model';

describe('exercise videos', () => {
  it('gives every built-in exercise a specific HTTPS video destination', () => {
    const exercises = builtinExercises();
    const destinations = new Set<string>();
    for (const exercise of exercises) {
      const video = exerciseVideo(exercise.id)!;
      const url = new URL(video.url);
      expect(url.protocol).toBe('https:');
      expect(url.pathname).not.toBe('/');
      expect(video.provider.length).toBeGreaterThan(0);
      destinations.add(video.url);
    }
    expect(destinations.size).toBe(exercises.length);
  });

  it('leaves custom and unsupported exercises without an exercise video', () => {
    for (const id of ['custom:squat', 'squat', 'builtin:unknown', 'builtin:constructor', 'builtin:__proto__']) {
      expect(exerciseVideo(id)).toBeNull();
    }
  });
});
