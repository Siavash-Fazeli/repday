import { beam } from './fixtures';
import { add, buildRig, mapSides, mix, Rig, scale, subtract, unit, Vector } from './rig';
import { Attachment, Box, ExerciseMotion, Material, sampleMotion } from './sequence';

export interface Tube {
  kind: 'tube';
  from: Vector;
  to: Vector;
  start: number;
  end: number;
  material: Material;
  capped: boolean;
}

export type Solid = Box | Tube;

const tube = (from: Vector, to: Vector, start: number, end: number, material: Material, capped = false): Tube =>
  ({ kind: 'tube', from, to, start, end, material, capped });
const rail = (from: Vector, to: Vector, radius: number, material: Material) => tube(from, to, radius, radius, material);
const sphere = (center: Vector, radius: number, material: Material) => rail(center, center, radius, material);

function mannequin(rig: Rig): Solid[] {
  return [
    tube(mix(rig.hip, rig.chest, 0.06), mix(rig.hip, rig.chest, 0.28), 14, 12, 'shorts'),
    tube(mix(rig.hip, rig.chest, 0.26), mix(rig.hip, rig.chest, 0.82), 12, 16, 'shirt'),
    rail(mix(rig.shoulders[0], rig.shoulders[1], 0.16), mix(rig.shoulders[0], rig.shoulders[1], 0.84), 9, 'shirt'),
    rail(rig.chest, rig.neck, 5.5, 'skin'),
    tube(mix(rig.neck, rig.head, 0.61), rig.head, 8.5, 10.2, 'skin'),
    sphere(add(add(rig.head, scale(rig.up, 2.8)), scale(rig.forward, -3.4)), 8.2, 'hair'),
    sphere(add(rig.head, scale(rig.forward, 8.6)), 2.25, 'skin'),
    ...mapSides((side) => {
      const knee = rig.knees[side];
      const hip = rig.hips[side];
      const shoulder = rig.shoulders[side];
      const elbow = rig.elbows[side];
      const shortHem = mix(hip, knee, 0.56);
      const sleeve = mix(shoulder, elbow, 0.32);
      return [
        tube(hip, shortHem, 10.5, 8.3, 'shorts'),
        tube(shortHem, knee, 7.5, 5.9, 'skin'),
        tube(knee, rig.ankles[side], 6.7, 4.1, 'skin'),
        tube(rig.ankles[side], rig.toes[side], 4.9, 3.8, 'shoe'),
        tube(shoulder, sleeve, 8.7, 6.5, 'shirt'),
        tube(sleeve, elbow, 6, 4.9, 'skin'),
        tube(elbow, rig.hands[side], 5.1, 3.2, 'skin'),
        sphere(rig.hands[side], 4.5, 'skin'),
      ];
    }).flat(),
  ];
}

function dumbbell(hand: Vector, axis: Vector): Solid[] {
  return [
    rail(add(hand, scale(axis, -10)), add(hand, scale(axis, 10)), 2, 'metal'),
    ...[-1, 1].map((sign) => tube(add(hand, scale(axis, sign * 9)), add(hand, scale(axis, sign * 16)), 6.5, 6.5, 'load', true)),
  ];
}

function equipmentParts(attachment: Attachment, rig: Rig, progress: number): readonly Solid[] {
  const grip = mix(rig.hands[0], rig.hands[1], 0.5);
  switch (attachment.kind) {
    case 'dumbbells':
      return mapSides((side) => {
        if (attachment.side !== undefined && attachment.side !== side) return [];
        const axis: Vector = attachment.axis === 'vertical' ? [0, -1, 0]
          : attachment.axis === 'forearm' ? unit([1, (rig.elbows[side][1] - rig.hands[side][1]) / 70, 0])
          : [0, 0, 1];
        return dumbbell(rig.hands[side], axis);
      }).flat();
    case 'barbell':
    case 'ezBar': {
      const axis = unit(subtract(rig.hands[1], rig.hands[0]));
      const gripWidth = Math.hypot(...subtract(rig.hands[0], grip));
      const weight = attachment.kind === 'barbell' ? 16 : 9;
      const extension = attachment.kind === 'barbell' ? 19 : 9;
      const near = gripWidth + extension;
      return [
        rail(add(grip, scale(axis, -near - 9)), add(grip, scale(axis, near + 9)), 2, 'metal'),
        ...[-1, 1].map((side) =>
          tube(add(grip, scale(axis, side * near)), add(grip, scale(axis, side * (near + 5))), weight, weight, 'load', true)),
      ];
    }
    case 'kettlebell': {
      const forward = attachment.swings ? Math.sin(Math.PI * progress) * -12 : 0;
      const base = add(grip, [forward, 13 - Math.abs(forward) * 0.52, 0]);
      const handle = rail(rig.hands[0], rig.hands[1], 2.2, 'metal');
      return [handle, rail(grip, base, 3.3, 'load'), sphere(base, 8.6, 'load')];
    }
    case 'cable': {
      const end = attachment.split ? mix(attachment.anchor, grip, 0.86) : grip;
      return [
        rail(attachment.anchor, end, 1.15, 'cable'),
        ...(attachment.split ? rig.hands.map((hand) => rail(end, hand, 2, 'cable')) : [rail(rig.hands[0], rig.hands[1], 2.1, 'metal')]),
      ];
    }
    case 'anklePad': {
      const ends = mapSides((side) => mix(rig.knees[side], rig.ankles[side], 0.88));
      return [tube(ends[0], ends[1], 4, 4, 'pad', true)];
    }
    case 'kneePad':
      return mapSides((side) => {
        const knee = rig.knees[side];
        const outer = add(knee, [0, -2, side === 0 ? -5 : 5]);
        return beam(add(outer, [-5, 0, 0]), add(outer, [5, 0, 0]), 10, 5, 'pad');
      });
    case 'lever':
      return mapSides((side) => {
        const pivot: Vector = [attachment.pivot[0], attachment.pivot[1], (side === 0 ? -1 : 1) * Math.abs(attachment.pivot[2])];
        const end = rig[attachment.grip][side];
        return beam(pivot, end, 4, 4);
      });
    case 'pedals':
      return mapSides((side) => {
        const pedal = add(rig.ankles[side], [7, 6, 0]);
        const pivot: Vector = [attachment.pivot[0], attachment.pivot[1], (side === 0 ? -1 : 1) * (attachment.pivotWidth ?? 7)];
        return [
          beam(pivot, pedal, 4),
          beam(add(pedal, [-11, 0, 0]), add(pedal, [12, 0, 0]), 3.5, 13, 'pad'),
        ];
      }).flat();
    case 'footplate': {
      const center = add(mix(rig.ankles[0], rig.ankles[1], 0.5), [8, -5, 0]);
      return [
        beam(add(center, [-5, 18, 0]), add(center, [5, -17, 0]), 5, 48, 'pad'),
        ...[-27, 27].map((side) => beam(add(center, [-6, 15, side]), add(center, [10, 4, side]), 6)),
      ];
    }
    case 'slidingSeat': {
      const center = add(rig.hip, [0, 8, 0]);
      return [beam(add(center, [-12, 0, 0]), add(center, [12, 0, 0]), 5, 31, 'pad')];
    }
    case 'flywheel': {
      const { center, radius } = attachment;
      return [
        tube(add(center, [0, 0, -9]), add(center, [0, 0, 9]), radius, radius, 'load', true),
        tube(add(center, [0, 0, -10]), add(center, [0, 0, 10]), radius * 0.74, radius * 0.74, 'pad', true),
        tube(add(center, [0, 0, -12]), add(center, [0, 0, 12]), 5, 5, 'metal', true),
      ];
    }
    case 'band':
      return [rail(rig.hands[0], rig.hands[1], 2, 'accent')];
    case 'thighBand': {
      const from = mix(rig.hips[0], rig.knees[0], 0.72);
      const to = mix(rig.hips[1], rig.knees[1], 0.72);
      return [
        rail(add(from, [6, 0, 0]), add(to, [6, 0, 0]), 1.8, 'accent'),
        rail(add(from, [-5, 0, 0]), add(to, [-5, 0, 0]), 1.8, 'accent'),
        ...[from, to].map((center) => tube(add(center, [0, -1.7, 0]), add(center, [0, 1.7, 0]), 7.1, 7.1, 'accent', true)),
      ];
    }
    case 'wheel': {
      const left = add(grip, [0, 0, -5]);
      const right = add(grip, [0, 0, 5]);
      return [rail(rig.hands[0], rig.hands[1], 2, 'metal'), tube(left, right, 12.7, 12.7, 'load', true),
        tube(add(left, [0, 0, -0.5]), add(right, [0, 0, 0.5]), 7.8, 7.8, 'accent', true)];
    }
    case 'assistPad': {
      const center = add(mix(rig.knees[0], rig.knees[1], 0.5), [1, 7, 0]);
      return [
        beam(add(center, [-10, 0, 0]), add(center, [10, 0, 0]), 5, 39, 'pad'),
        beam(add(center, [-11, -1, 0]), add(center, [-26, -19, 0]), 4),
      ];
    }
    case 'rope': {
      const angle = 2 * Math.PI * progress;
      const reach = 100;
      const points: Vector[] = Array.from({ length: 19 }, (_, index) => {
        const fraction = index / 18;
        const arc = Math.sin(Math.PI * fraction);
        return add(mix(rig.hands[0], rig.hands[1], fraction), [-Math.cos(angle) * reach * arc, -Math.sin(angle) * reach * arc, 0]);
      });
      return points.slice(1).map((point, index) => rail(points[index]!, point, 0.9, 'accent'));
    }
  }
}

export function motionGeometry(motion: ExerciseMotion, position: number): { rig: Rig; solids: Solid[] } {
  const rig = buildRig(sampleMotion(motion, position));
  const progress = position / (motion.frames.length - 1);
  return {
    rig,
    solids: [...motion.equipment, ...mannequin(rig), ...motion.attachments.flatMap((attachment) => equipmentParts(attachment, rig, progress))],
  };
}
