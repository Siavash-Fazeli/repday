import { describe, expect, it } from 'vitest';
import { expandedExercise } from '../expandedExercises';
import { exerciseVideo } from '../exerciseVideos';
import { builtinExercises } from '../model';
import { exerciseMotion } from './catalog';
import { motionGeometry } from './geometry';
import { cameraAngle, fitCamera, projectSolids, SCENE_HEIGHT, SCENE_WIDTH } from './projection';
import { otherSide, subtract } from './rig';
import { motionPositionForTime, motionTimeForPosition, sampleMotion } from './sequence';

describe('offline 3D exercise catalog', () => {
  const builtins = builtinExercises();

  it('provides a complete moving sequence and a video link for all 96 built-in exercises', () => {
    expect(builtins).toHaveLength(96);
    for (const exercise of builtins) {
      const motion = exerciseMotion(exercise.id)!;
      expect(motion, exercise.id).toBeDefined();
      expect(motion.frames[0]?.phase).toBe('setup');
      expect(motion.frames.length).toBeGreaterThanOrEqual(3);
      expect(new Set(motion.frames.map((frame) => JSON.stringify(frame.pose))).size, exercise.id).toBeGreaterThanOrEqual(2);
      const finish = motion.frames.length - 1;
      expect(motionPositionForTime(motion, motionTimeForPosition(motion, finish) + 1), exercise.id).toBe(finish);
      const expanded = expandedExercise(exercise.id);
      if (expanded) expect(exerciseVideo(exercise.id)).toEqual(expanded.video);
      else {
        expect(exerciseVideo(exercise.id)?.url).toMatch(/^https:\/\//);
        for (const language of ['en', 'tr'] as const) {
          expect(motion.variant?.[language].length, exercise.id).toBeGreaterThan(5);
          const instructions = motion.frames.flatMap((frame) => frame.instruction ? [frame.instruction] : []);
          expect(instructions.length, exercise.id).toBeGreaterThanOrEqual(3);
          for (const { title, cue } of instructions) {
            expect(title[language].length, exercise.id).toBeGreaterThan(0);
            expect(cue[language].length, exercise.id).toBeGreaterThan(15);
          }
        }
      }
    }
    for (const id of ['custom:squat', 'squat', 'builtin:unknown', 'builtin:constructor', 'builtin:__proto__']) {
      expect(exerciseMotion(id)).toBeUndefined();
    }
  });

  it('projects both angles and keeps intermediates inside the camera with reachable limbs', () => {
    for (const { id } of builtins) {
      const motion = exerciseMotion(id)!;
      const angles = [cameraAngle(motion, false), cameraAngle(motion, true)];
      const setup = motionGeometry(motion, 0).solids;
      expect(projectSolids(setup, fitCamera(motion, angles[0]!)), id).not.toEqual(projectSolids(setup, fitCamera(motion, angles[1]!)));
      for (const angle of angles) {
        const camera = fitCamera(motion, angle);
        for (let position = 0; position <= motion.frames.length - 1; position += 0.25) {
          const { rig, solids } = motionGeometry(motion, position);
          for (const side of [0, 1] as const) {
            expect(Math.hypot(...subtract(rig.hands[side], rig.shoulders[side])), id).toBeLessThan(65);
            expect(Math.hypot(...subtract(rig.ankles[side], rig.hips[side])), id).toBeLessThan(89);
            expect(Math.max(rig.knees[side][1], rig.elbows[side][1], rig.toes[side][1]), id).toBeLessThan(0);
          }
          const [x, y] = camera.project(rig.head);
          expect(x > 0 && x < SCENE_WIDTH && y > 0 && y < SCENE_HEIGHT, id).toBe(true);
          expect(projectSolids(solids, camera).every(({ path, depth }) => !/NaN|Infinity/.test(path) && Number.isFinite(depth)), id).toBe(true);
        }
      }
    }
  });

  it('holds planted contacts through the squat and supported push-up', () => {
    const contacts = [
      ['squat', 'ankles'], ['goblet-squat', 'ankles'], ['bench', 'ankles'], ['pullup', 'hands'],
      ['pushup', 'hands'], ['pushup', 'ankles'], ['incline-push-up', 'hands'], ['bridge', 'ankles'],
    ] as const;
    for (const [id, contact] of contacts) {
      const motion = exerciseMotion(`builtin:${id}`)!;
      for (const progress of [0.25, 0.5, 0.75, 1.25, 1.5, 1.75]) {
        expect(sampleMotion(motion, progress)[contact], id).toEqual(motion.frames[0]!.pose[contact]);
      }
    }
  });

  it('keeps the bicycle cranks circular and machine pedals on the feet during playback', () => {
    for (const id of ['builtin:bike', 'builtin:elliptical']) {
      const motion = exerciseMotion(id)!;
      const { pivot } = motion.attachments.find((attachment) => attachment.kind === 'pedals')!;
      expect(sampleMotion(motion, 4)).toEqual(sampleMotion(motion, 0));
      for (let position = 0; position < 4; position += 0.125) {
        const { rig, solids } = motionGeometry(motion, position);
        const pedals = solids.filter((solid) => solid.kind === 'box' && solid.material === 'pad' && solid.width === 13);
        expect(pedals).toHaveLength(2);
        for (const side of [0, 1] as const) {
          const [x, y, z] = rig.ankles[side];
          expect(Math.hypot(...subtract(pedals[side]!.from, [x - 4, y + 6, z]))).toBeCloseTo(0);
          if (id === 'builtin:bike') expect(Math.hypot(x + 7 - pivot[0], y + 6 - pivot[1])).toBeCloseTo(18);
        }
      }
    }
  });

  it('shows the rowing drive before the pull and both arms in a complete freestyle stroke', () => {
    const rowing = exerciseMotion('builtin:rowing')!;
    const [catchPose, drive, finish, recovery] = rowing.frames.map((frame) => frame.pose);
    const handDistance = (position: number) => {
      const { rig } = motionGeometry(rowing, position);
      return Math.hypot(...subtract(rig.hands[0], rig.shoulders[0]));
    };
    expect(drive!.hip[0]).toBeLessThan(catchPose!.hip[0]);
    expect(Math.abs(handDistance(1) - handDistance(0))).toBeLessThan(9);
    expect(handDistance(2)).toBeLessThan(handDistance(1));
    expect(handDistance(3)).toBeGreaterThan(handDistance(2));
    expect(finish!.ankles).toEqual(recovery!.ankles);
    expect(sampleMotion(rowing, 4)).toEqual(catchPose);

    const freestyle = exerciseMotion('builtin:swim')!;
    expect(sampleMotion(freestyle, 3)).toEqual(otherSide(sampleMotion(freestyle, 0)));
    expect(sampleMotion(freestyle, 4.5).hands).toEqual(otherSide(sampleMotion(freestyle, 1.5)).hands);
    expect(sampleMotion(freestyle, 6)).toEqual(sampleMotion(freestyle, 0));
  });

  it('holds a plank pose, then exits to the setup, and maps playback time to the same phase', () => {
    const motion = exerciseMotion('builtin:plank')!;
    expect(sampleMotion(motion, 1.5)).toEqual(sampleMotion(motion, 1));
    expect(sampleMotion(motion, 3)).toEqual(sampleMotion(motion, 0));
    for (const position of [0, 0.61, 1, 1.5, 2, 2.67, 3]) {
      expect(motionPositionForTime(motion, motionTimeForPosition(motion, position))).toBeCloseTo(position);
    }
  });
});
