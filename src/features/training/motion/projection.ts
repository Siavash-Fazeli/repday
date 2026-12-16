import { Solid, motionGeometry } from './geometry';
import { add, cross, dot, mix, radians, scale, subtract, unit, Vector } from './rig';
import type { Box, ExerciseMotion, Material } from './sequence';

export const SCENE_WIDTH = 400;
export const SCENE_HEIGHT = 272;
export type ScreenPoint = readonly [x: number, y: number, depth: number];
type Project = (point: Vector) => ScreenPoint;

export interface Camera {
  project: Project;
  view: Vector;
  zoom: number;
}

export interface Painted {
  path: string;
  material: Material;
  depth: number;
  light: 'shade' | 'light' | 'surface';
  border?: boolean;
}

export function cameraAngle(motion: ExerciseMotion, alternate: boolean): number {
  const defaultAngle = motion.frontAngle ?? 20;
  if (!alternate) return defaultAngle;
  return defaultAngle >= 48 ? 14 : 61;
}

function cameraBasis(angle: number) {
  const yaw = radians(angle);
  const tilt = radians(9);
  return {
    right: [Math.cos(yaw), 0, -Math.sin(yaw)] as Vector,
    down: [Math.sin(yaw) * Math.sin(tilt), Math.cos(tilt), Math.cos(yaw) * Math.sin(tilt)] as Vector,
    view: [Math.sin(yaw) * Math.cos(tilt), -Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)] as Vector,
  };
}

function boxVertices(box: Box): readonly Vector[] {
  const along = unit(subtract(box.to, box.from));
  const width = Math.abs(along[1]) > 0.96 ? [0, 0, 1] as const : unit(cross([0, -1, 0], along));
  const height = cross(width, along);
  const ring = (center: Vector): Vector[] => [
    add(add(center, scale(width, -box.width / 2)), scale(height, -box.thickness / 2)),
    add(add(center, scale(width, box.width / 2)), scale(height, -box.thickness / 2)),
    add(add(center, scale(width, box.width / 2)), scale(height, box.thickness / 2)),
    add(add(center, scale(width, -box.width / 2)), scale(height, box.thickness / 2)),
  ];
  return [...ring(box.from), ...ring(box.to)];
}

export function fitCamera(motion: ExerciseMotion, angle: number): Camera {
  const { right, down, view } = cameraBasis(angle);
  const raw: Project = (point) => [dot(point, right), dot(point, down), dot(point, view)];
  let left = Infinity, top = Infinity, rightmost = -Infinity, bottom = -Infinity;
  const include = (point: Vector, radius: number) => {
    const [x, y] = raw(point);
    left = Math.min(left, x - radius);
    rightmost = Math.max(rightmost, x + radius);
    top = Math.min(top, y - radius);
    bottom = Math.max(bottom, y + radius);
  };
  for (let position = 0; position <= motion.frames.length - 1; position += 0.25) {
    for (const solid of motionGeometry(motion, position).solids) {
      if (solid.kind === 'box') boxVertices(solid).forEach((vertex) => include(vertex, 0));
      else { include(solid.from, solid.start); include(solid.to, solid.end); }
    }
  }
  const zoom = Math.min(1.47, (SCENE_WIDTH - 64) / (rightmost - left), (SCENE_HEIGHT - 37) / (bottom - top));
  const centerX = (rightmost + left) / 2;
  const centerY = (bottom + top) / 2;
  return {
    view, zoom,
    project: (point) => {
      const [x, y, depth] = raw(point);
      return [SCENE_WIDTH / 2 + (x - centerX) * zoom, SCENE_HEIGHT / 2 + (y - centerY) * zoom, depth];
    },
  };
}

const f = (value: number) => value.toFixed(1);
const coords = ([x, y]: readonly number[]) => `${f(x!)} ${f(y!)}`;
const polygon = (points: readonly ScreenPoint[]) => `M${points.map(coords).join('L')}Z`;
const LIGHT = unit([0.6, -0.84, 0.35]);

function roundShape(x: number, y: number, radius: number): string {
  return `M${f(x - radius)} ${f(y)}a${f(radius)} ${f(radius)} 0 1 0 ${f(2 * radius)} 0a${f(radius)} ${f(radius)} 0 1 0 ${f(-2 * radius)} 0Z`;
}

function paintBox(box: Box, camera: Camera): Painted[] {
  const world = boxVertices(box);
  const points = world.map(camera.project);
  const center = mix(box.from, box.to, 0.5);
  const faces = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]];
  return faces.flatMap((face) => {
    const [a, b, c] = face.map((index) => world[index]!);
    const origin = a!;
    const candidate = unit(cross(subtract(b!, origin), subtract(c!, origin)));
    const normal = dot(candidate, subtract(origin, center)) >= 0 ? candidate : scale(candidate, -1);
    if (dot(normal, camera.view) < 0.002) return [];
    const lit = dot(normal, LIGHT);
    const projected = face.map((index) => points[index]!);
    return [{
      path: polygon(projected), material: box.material,
      depth: projected.reduce((sum, point) => sum + point[2], 0) / 4,
      light: lit > 0.48 ? 'light' : lit < -0.05 ? 'shade' : 'surface',
      border: true,
    }];
  });
}

function paintTube(solid: Extract<Solid, { kind: 'tube' }>, { project, view, zoom }: Camera): Painted[] {
  const from = project(solid.from);
  const to = project(solid.to);
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const distance = Math.hypot(dx, dy);
  const start = solid.start * zoom, end = solid.end * zoom;
  const depth = (from[2] + to[2]) / 2;
  const base = { material: solid.material, depth, light: 'surface' as const };
  if (distance < 0.1) return [{ ...base, path: roundShape(from[0], from[1], Math.max(start, end)) }];
  const nx = -dy / distance, ny = dx / distance;
  const corner = (p: ScreenPoint, radius: number) => coords([p[0] + nx * radius, p[1] + ny * radius]);
  // The axis and radii are projected from the rig. The rounded end silhouettes keep the limbs continuous at the joints.
  const path = `M${corner(from, -start)}L${corner(to, -end)}A${f(end)} ${f(end)} 0 0 1 ${corner(to, end)}L${corner(from, start)}A${f(start)} ${f(start)} 0 0 1 ${corner(from, -start)}Z`;
  if (!solid.capped) return [{ ...base, path }];
  const axis = unit(subtract(solid.to, solid.from));
  const e1 = unit(cross(axis, Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const e2 = cross(axis, e1);
  const front = dot(axis, view) > 0;
  const center = front ? solid.to : solid.from;
  const radius = front ? solid.end : solid.start;
  const rim = Array.from({ length: 16 }, (_, index) => {
    const angle = index * Math.PI / 8;
    return project(add(center, add(scale(e1, radius * Math.cos(angle)), scale(e2, radius * Math.sin(angle)))));
  });
  return [{ ...base, path },
    { ...base, path: polygon(rim), depth: project(center)[2] + 0.1, light: 'light', border: true }];
}

export function projectSolids(solids: readonly Solid[], camera: Camera): Painted[] {
  return solids.flatMap((solid) => solid.kind === 'box' ? paintBox(solid, camera) : paintTube(solid, camera))
    .sort((a, b) => a.depth - b.depth);
}
