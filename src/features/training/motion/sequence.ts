import { interpolatePose, PoseTargets, Side, Vector } from './rig';

export type Phase = 'setup' | 'lower' | 'lift' | 'press' | 'pull' | 'extend' | 'step' | 'switch' | 'hold' | 'land' | 'jump' | 'return';
export type Material = 'skin' | 'shirt' | 'shorts' | 'shoe' | 'hair' | 'metal' | 'pad' | 'load' | 'accent' | 'cable';

export interface Box {
  kind: 'box';
  from: Vector;
  to: Vector;
  thickness: number;
  width: number;
  material: Material;
}

export type Attachment =
  | { kind: 'dumbbells'; side?: Side; axis?: 'vertical' | 'forearm' }
  | { kind: 'barbell' | 'ezBar' }
  | { kind: 'kettlebell'; swings?: boolean }
  | { kind: 'cable'; anchor: Vector; split?: boolean }
  | { kind: 'anklePad' | 'kneePad' | 'band' | 'thighBand' | 'wheel' | 'rope' | 'assistPad' }
  | { kind: 'lever'; pivot: Vector; grip: 'hands' | 'elbows' | 'ankles' }
  | { kind: 'pedals'; pivot: Vector; pivotWidth?: number }
  | { kind: 'footplate' | 'slidingSeat' }
  | { kind: 'flywheel'; center: Vector; radius: number };

export type MotionCopy = { en: string; tr: string };

export interface MotionFrame {
  phase: Phase;
  pose: PoseTargets;
  seconds?: number;
  instruction?: { title: MotionCopy; cue: MotionCopy };
}

export interface ExerciseMotion {
  frames: readonly MotionFrame[];
  equipment: readonly Box[];
  attachments: readonly Attachment[];
  frontAngle?: number;
  surface?: 'water';
  variant?: MotionCopy;
  poseAt?: (position: number) => PoseTargets;
}

export type Stage = Omit<ExerciseMotion, 'frames'>;
export const stage = (attachments: readonly Attachment[] = [], equipment: readonly Box[] = [], frontAngle?: number): Stage => ({
  attachments, equipment, frontAngle,
});
export const step = (phase: Phase, pose: PoseTargets, seconds?: number): MotionFrame => ({ phase, pose, seconds });
export const sequence = (frames: readonly MotionFrame[], scene = stage()): ExerciseMotion => ({ ...scene, frames });

export function repetition(start: PoseTargets, end: PoseTargets, action: Phase, scene = stage()): ExerciseMotion {
  return sequence([step('setup', start), step(action, end), step('return', start)], scene);
}

export function sampleMotion(motion: ExerciseMotion, position: number): PoseTargets {
  const bounded = Math.max(0, Math.min(motion.frames.length - 1, position));
  if (motion.poseAt) return motion.poseAt(bounded);
  const index = Math.floor(bounded);
  const current = motion.frames[index]!;
  const next = motion.frames[index + 1];
  if (!next || bounded === index) return current.pose;
  const fraction = bounded - index;
  const eased = fraction * fraction * (3 - 2 * fraction);
  return interpolatePose(current.pose, next.pose, eased);
}

export function motionTimeForPosition(motion: ExerciseMotion, position: number): number {
  return motion.frames.slice(1).reduce((total, frame, index) =>
    total + Math.max(0, Math.min(1, position - index)) * (frame.seconds ?? 1.15), 0);
}

export function motionPositionForTime(motion: ExerciseMotion, time: number): number {
  let remaining = Math.max(0, time);
  for (let index = 1; index < motion.frames.length; index += 1) {
    const duration = motion.frames[index]!.seconds ?? 1.15;
    if (remaining < duration) return index - 1 + remaining / duration;
    remaining -= duration;
  }
  return motion.frames.length - 1;
}
