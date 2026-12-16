export type Vector = readonly [x: number, y: number, z: number];
export type Sides<T> = readonly [T, T];
export type Side = 0 | 1;

export const add = (a: Vector, b: Vector): Vector => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (point: Vector, multiplier: number): Vector => [point[0] * multiplier, point[1] * multiplier, point[2] * multiplier];
export const subtract = (a: Vector, b: Vector): Vector => add(a, scale(b, -1));
export const dot = (a: Vector, b: Vector): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0],
];
export const unit = (point: Vector): Vector => scale(point, 1 / (Math.hypot(...point) || 1));
export const mix = (a: Vector, b: Vector, fraction: number): Vector => add(a, scale(subtract(b, a), fraction));
export const radians = (degrees: number): number => degrees * Math.PI / 180;
export const mapSides = <T>(fn: (side: Side) => T): Sides<T> => [fn(0), fn(1)];
export const pair = (x: number, y: number, width: number): Sides<Vector> => [[x, y, -width], [x, y, width]];
export const mirror = ([x, y, z]: Vector): Vector => [x, y, -z];

export interface PoseTargets {
  hip: Vector;
  lean: number;
  roll: number;
  headTilt: number;
  hands: Sides<Vector>;
  ankles: Sides<Vector>;
  elbowGuide: Sides<Vector>;
  kneeGuide: Sides<Vector>;
  footDirection: Sides<Vector>;
}

const standing: PoseTargets = {
  hip: [0, -89, 0],
  lean: 0,
  roll: 0,
  headTilt: 0,
  hands: pair(5, -79, 24),
  ankles: pair(0, -7, 16),
  elbowGuide: pair(-1, 0, 0.4),
  kneeGuide: pair(1, 0, 0.1),
  footDirection: pair(1, 0, 0.13),
};

export const pose = (overrides: Partial<PoseTargets> = {}): PoseTargets => ({ ...standing, ...overrides });

export function otherSide(target: PoseTargets): PoseTargets {
  const flipped = (positions: Sides<Vector>) => mapSides((side) => mirror(positions[side === 0 ? 1 : 0]));
  return {
    hip: mirror(target.hip), lean: target.lean, roll: -target.roll, headTilt: target.headTilt,
    hands: flipped(target.hands), ankles: flipped(target.ankles),
    elbowGuide: flipped(target.elbowGuide), kneeGuide: flipped(target.kneeGuide), footDirection: flipped(target.footDirection),
  };
}

export function translatedPose(target: PoseTargets, offset: Vector): PoseTargets {
  return {
    ...target, hip: add(target.hip, offset),
    hands: mapSides((side) => add(target.hands[side], offset)),
    ankles: mapSides((side) => add(target.ankles[side], offset)),
  };
}

export function interpolatePose(from: PoseTargets, to: PoseTargets, fraction: number): PoseTargets {
  const both = (a: Sides<Vector>, b: Sides<Vector>) => mapSides((side) => mix(a[side], b[side], fraction));
  return {
    hip: mix(from.hip, to.hip, fraction),
    lean: from.lean + (to.lean - from.lean) * fraction,
    roll: from.roll + (to.roll - from.roll) * fraction,
    headTilt: from.headTilt + (to.headTilt - from.headTilt) * fraction,
    hands: both(from.hands, to.hands), ankles: both(from.ankles, to.ankles),
    elbowGuide: both(from.elbowGuide, to.elbowGuide), kneeGuide: both(from.kneeGuide, to.kneeGuide),
    footDirection: both(from.footDirection, to.footDirection),
  };
}

export interface Rig {
  hip: Vector;
  hips: Sides<Vector>;
  chest: Vector;
  shoulders: Sides<Vector>;
  neck: Vector;
  head: Vector;
  forward: Vector;
  lateral: Vector;
  up: Vector;
  elbows: Sides<Vector>;
  hands: Sides<Vector>;
  knees: Sides<Vector>;
  ankles: Sides<Vector>;
  toes: Sides<Vector>;
}

function bend(origin: Vector, end: Vector, length: number, lower: number, guide: Vector, floor: number): Vector {
  const span = subtract(end, origin);
  const distance = Math.hypot(...span);
  const axis = distance > 0.001 ? unit(span) : [1, 0, 0] as const;
  const reach = Math.min(length + lower - 0.05, Math.max(Math.abs(length - lower) + 0.05, distance));
  const lead = (reach ** 2 + length ** 2 - lower ** 2) / (2 * reach);
  const height = Math.sqrt(Math.max(0, length ** 2 - lead ** 2));
  const preferred = subtract(guide, scale(axis, dot(guide, axis)));
  const fallback = cross(axis, Math.abs(axis[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0]);
  const center = mix(origin, end, lead / reach);
  const direction = unit(Math.hypot(...preferred) < 0.01 ? fallback : preferred);
  const natural = add(center, scale(direction, height));
  if (natural[1] <= floor) return natural;
  // Keep the joint on its circle of possible bends while limiting contact to the floor.
  const vertical = unit(subtract([0, 1, 0], scale(axis, axis[1])));
  const verticalRange = height * vertical[1];
  if (verticalRange < 0.001) return natural;
  const limit = Math.max(-1, (floor - center[1]) / verticalRange);
  const planar = subtract(direction, scale(vertical, dot(direction, vertical)));
  const tangent = unit(Math.hypot(...planar) > 0.01 ? planar : cross(axis, vertical));
  return add(center, scale(add(scale(vertical, limit), scale(tangent, Math.sqrt(1 - limit ** 2))), height));
}

export function buildRig(target: PoseTargets): Rig {
  const lean = radians(target.lean);
  const roll = radians(target.roll);
  const up: Vector = [Math.sin(lean), -Math.cos(lean), 0];
  const lateral = add([0, 0, Math.cos(roll)], scale(cross(up, [0, 0, 1]), Math.sin(roll)));
  const forward = cross(lateral, up);
  const chest = add(target.hip, scale(up, 48));
  const headAngle = lean + radians(target.headTilt);
  const headUp: Vector = [Math.sin(headAngle), -Math.cos(headAngle), 0];
  const neck = add(chest, scale(headUp, 10));
  const head = add(add(neck, scale(headUp, 12)), scale(cross(lateral, headUp), 1.5));
  const hips = mapSides((side) => add(target.hip, scale(lateral, side === 0 ? -12 : 12)));
  const shoulders = mapSides((side) => add(chest, scale(lateral, side === 0 ? -19 : 19)));
  return {
    hip: target.hip, hips, chest, shoulders, neck, head, up, lateral, forward,
    elbows: mapSides((side) => bend(shoulders[side], target.hands[side], 32, 29, target.elbowGuide[side], -3.5)),
    hands: target.hands,
    knees: mapSides((side) => bend(hips[side], target.ankles[side], 43, 42, target.kneeGuide[side], -4)),
    ankles: target.ankles,
    toes: mapSides((side) => {
      const [x, y, z] = add(add(target.ankles[side], [0, 2, 0]), scale(unit(target.footDirection[side]), 13));
      return [x, Math.min(y, -3.8), z];
    }),
  };
}
