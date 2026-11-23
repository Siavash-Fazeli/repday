import { describe, expect, it } from 'vitest';
import { builtinExercises } from './model';
import { BodyPose, exerciseVideo, exerciseVisual, visualCopy } from './exerciseVisuals';

describe('bundled exercise illustrations', () => {
  it('covers every strength exercise and the rowing ergometer with localized key positions', () => {
    const supported = builtinExercises().filter((e) => e.kind === 'STRENGTH' || e.id === 'builtin:rowing');
    expect(supported).toHaveLength(13);
    for (const exercise of supported) {
      const visual = exerciseVisual(exercise.id)!;
      expect(visual.scene).toBe(exercise.id.slice(8));
      expect(visual.frames.length).toBeGreaterThanOrEqual(3);
      for (const language of ['en', 'tr']) {
        expect(visualCopy(visual.variant, language).trim().length).toBeGreaterThan(5);
        for (const frame of visual.frames) {
          expect(visualCopy(frame.title, language).length).toBeGreaterThan(0);
          expect(visualCopy(frame.cue, language).length).toBeGreaterThan(15);
        }
      }
      expect(visualCopy(visual.variant, 'de')).toBe(visual.variant.en);
    }
  });
  it('does not assign an unrelated picture or link to custom or unsupported exercises', () => {
    for (const id of ['custom:squat', 'squat', 'builtin:run', 'builtin:swim', 'builtin:elliptical', 'builtin:bike', 'builtin:walk', 'builtin:unknown', 'builtin:constructor', 'builtin:__proto__']) {
      expect(exerciseVisual(id)).toBeNull();
      expect(exerciseVideo(id)).toBeNull();
    }
  });
  it('keeps joints and direction arrows finite and inside the drawing canvas', () => {
    for (const exercise of builtinExercises()) {
      const visual = exerciseVisual(exercise.id);
      if (!visual) continue;
      for (const frame of visual.frames) {
        const { head, facing: _facing, ...limbs } = frame.pose;
        const coordinates = [head, ...Object.values(limbs).flat(), ...(frame.arrow ?? [])];
        for (const [x, y] of coordinates) {
          expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
          expect(x).toBeGreaterThanOrEqual(18); expect(x).toBeLessThanOrEqual(302);
          expect(y).toBeGreaterThanOrEqual(8); expect(y).toBeLessThanOrEqual(240);
        }
        expect(head[0] - 13).toBeGreaterThan(0); expect(head[1] - 13).toBeGreaterThan(0);
        expect(frame.pose.shoulders).not.toEqual(frame.pose.hips);
        if (frame.arrow) expect(frame.arrow[0]).not.toEqual(frame.arrow[1]);
      }
    }
  });
  it('keeps the supporting points fixed during the illustrated strength movements', () => {
    const fixed: [string, (keyof BodyPose)[]][] = [
      ['squat', ['ankles', 'feet']], ['bench', ['head', 'shoulders', 'hips', 'knees', 'ankles']],
      ['row', ['head', 'shoulders', 'hips', 'knees', 'ankles']], ['curl', ['head', 'shoulders', 'elbows', 'hips', 'feet']],
      ['triceps', ['head', 'shoulders', 'elbows', 'hips', 'feet']], ['pullup', ['hands']], ['pushup', ['hands', 'ankles', 'feet']],
      ['legpress', ['head', 'shoulders', 'hips']],
    ];
    for (const [id, joints] of fixed) {
      const frames = exerciseVisual(`builtin:${id}`)!.frames;
      for (const frame of frames.slice(1)) for (const joint of joints) expect(frame.pose[joint], `${id}: ${joint}`).toEqual(frames[0]!.pose[joint]);
    }
  });
  it('shows rowing leg drive before the arm pull, with legs extended for the start of recovery', () => {
    const frames = exerciseVisual('builtin:rowing')!.frames;
    expect(frames.map((f) => f.title.en)).toEqual(['Catch', 'Leg drive', 'Finish', 'Recovery']);
    expect(frames[1]!.pose.hips[1][0]).toBeLessThan(frames[0]!.pose.hips[1][0]);
    for (const frame of frames.slice(1)) expect(frame.pose.knees).toEqual(frames[1]!.pose.knees);
    expect(frames[2]!.pose.hands[1][0]).toBeLessThan(frames[1]!.pose.hands[1][0]);
    expect(frames[3]!.pose.hands).toEqual(frames[1]!.pose.hands);
    for (const frame of frames) expect(frame.pose.feet).toEqual(frames[0]!.pose.feet);
  });
  it('offers only explicit HTTPS links to reviewed video providers', () => {
    const linked = builtinExercises().filter((e) => exerciseVideo(e.id));
    expect(linked).toHaveLength(10);
    for (const exercise of linked) {
      const video = exerciseVideo(exercise.id)!;
      const url = new URL(video.url);
      expect(url.protocol).toBe('https:');
      expect(['www.mayoclinic.org', 'www.nasm.org', 'www.concept2.com']).toContain(url.hostname);
      expect(video.provider.length).toBeGreaterThan(0);
      expect(exerciseVisual(exercise.id)).not.toBeNull();
    }
  });
});
