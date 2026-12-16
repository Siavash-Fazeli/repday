import { beam } from './fixtures';
import { withInstructions } from './originalCopy';
import { mapSides, otherSide, pair, pose, PoseTargets, translatedPose, Vector } from './rig';
import { Phase, sequence, stage, step } from './sequence';

const walkContact = pose({
  hip: [0, -85, 0], lean: 3, hands: [[-14, -77, -22], [15, -79, 22]],
  ankles: [[18, -7, -13], [-18, -15, 13]], footDirection: [[1, -0.2, 0.06], [0.54, 0.83, 0.06]],
});
const walkTransfer = pose({
  ...walkContact, hip: [0, -86, 0], hands: [[-12, -77, -22], [14, -79, 22]],
  ankles: [[11, -7, -13], [-25, -19, 13]], footDirection: [[1, 0, 0.06], [0.6, 0.75, 0.06]],
});
const walkPassing = pose({
  ...walkContact, hip: [0, -89, 0], hands: [[-4, -79, -22], [6, -80, 22]],
  ankles: [[1, -7, -13], [-7, -22, 13]], footDirection: [[1, 0, 0.06], [0.8, 0.55, 0.08]],
});
const walkSwing = pose({
  ...walkContact, hip: [0, -87, 0], hands: [[10, -79, -22], [-7, -78, 22]],
  ankles: [[-10, -9, -13], [14, -15, 13]], footDirection: [[0.92, 0.39, 0.06], [1, -0.05, 0.08]],
});
const walking = sequence([
  step('setup', translatedPose(walkContact, [-36, 0, 0])),
  step('land', translatedPose(walkTransfer, [-29, 0, 0]), 0.44),
  step('step', translatedPose(walkPassing, [-19, 0, 0]), 0.52),
  step('step', translatedPose(walkSwing, [-8, 0, 0]), 0.45),
  step('switch', otherSide(walkContact), 0.49),
  step('land', translatedPose(otherSide(walkTransfer), [7, 0, 0]), 0.44),
  step('step', translatedPose(otherSide(walkPassing), [17, 0, 0]), 0.52),
  step('step', translatedPose(otherSide(walkSwing), [28, 0, 0]), 0.45),
  step('return', translatedPose(walkContact, [36, 0, 0]), 0.49),
], stage([], [], 18));

const runContact = pose({
  hip: [0, -85, 0], lean: 9, hands: [[-7, -101, -23], [32, -113, 22]],
  ankles: [[16, -7, -13], [-25, -36, 13]], footDirection: [[1, 0.05, 0.06], [0.5, 0.84, 0.1]],
});
const runLoad = pose({
  ...runContact, hip: [0, -81, 0], hands: [[1, -103, -23], [23, -108, 22]],
  ankles: [[5, -7, -13], [-17, -34, 13]],
});
const runPush = pose({
  ...runContact, hip: [0, -92, 0], hands: [[22, -113, -22], [2, -105, 23]],
  ankles: [[-12, -14, -13], [4, -41, 13]], footDirection: [[0.5, 0.86, 0.08], [0.92, 0.28, 0.08]],
});
const runFlight = pose({
  ...runContact, hip: [0, -97, 0], hands: [[31, -116, -22], [-6, -106, 23]],
  ankles: [[-24, -31, -13], [17, -27, 13]], footDirection: [[0.51, 0.85, 0.08], [0.99, 0.02, 0.08]],
});
const running = sequence([
  step('setup', translatedPose(runContact, [-46, 0, 0])),
  step('land', translatedPose(runLoad, [-35, 0, 0]), 0.35),
  step('extend', translatedPose(runPush, [-18, 0, 0]), 0.38),
  step('jump', translatedPose(runFlight, [-7, 0, 0]), 0.35),
  step('switch', otherSide(runContact), 0.39),
  step('land', translatedPose(otherSide(runLoad), [11, 0, 0]), 0.35),
  step('extend', translatedPose(otherSide(runPush), [28, 0, 0]), 0.38),
  step('jump', translatedPose(otherSide(runFlight), [39, 0, 0]), 0.35),
  step('return', translatedPose(runContact, [46, 0, 0]), 0.39),
], stage([], [], 18));

const cyclePhases: readonly Phase[] = ['setup', 'step', 'switch', 'step', 'return'];
const twoPi = Math.PI * 2;

const crank: Vector = [21, -47, 0];
function cyclingPose(position: number): PoseTargets {
  const angle = (position % 4) / 4 * twoPi;
  return pose({
    hip: [-22, -105, 0], lean: 34, hands: pair(53, -117, 18),
    ankles: mapSides((side) => {
      const direction = side === 0 ? 1 : -1;
      return [crank[0] - 7 + direction * 18 * Math.cos(angle), crank[1] - 6 + direction * 18 * Math.sin(angle), direction * -13];
    }),
    kneeGuide: pair(0.65, -0.74, 0.1), elbowGuide: pair(-0.15, 1, 0.32),
    footDirection: pair(1, 0.05, 0.03),
  });
}
const cycling = {
  ...sequence(cyclePhases.map((phase, index) => step(phase, cyclingPose(index), 0.72)), stage(
    [{ kind: 'pedals', pivot: crank }, { kind: 'flywheel', center: [55, -34, 0], radius: 25 }],
    [
      beam([-46, -5, 0], [75, -5, 0], 7, 14),
      beam([-42, -4, -26], [-42, -4, 26], 7),
      beam([69, -4, -26], [69, -4, 26], 7),
      beam([21, -45, 0], [-23, -91, 0], 8),
      beam([21, -45, 0], [52, -78, 0], 8),
      beam([55, -19, 0], [52, -104, 0], 8),
      beam([52, -104, 0], [53, -117, 0], 5),
      beam([53, -117, -22], [53, -117, 22], 5),
      beam([-36, -96, 0], [-8, -96, 0], 6, 20, 'pad'),
    ], 21)),
  poseAt: cyclingPose,
};

const ellipticalPivot: Vector = [-55, -25, 0];
function ellipticalPose(position: number): PoseTargets {
  const angle = (position % 4) / 4 * twoPi;
  return pose({
    hip: [0, -93, 0], lean: 5,
    ankles: mapSides((side) => {
      const direction = side === 0 ? 1 : -1;
      return [4 + direction * 30 * Math.cos(angle), -21 + direction * 6 * Math.sin(angle), direction * -16];
    }),
    hands: mapSides((side) => {
      const direction = side === 0 ? 1 : -1;
      return [36 - direction * 16 * Math.cos(angle), -117 - direction * 3 * Math.sin(angle), direction * -25];
    }),
    elbowGuide: pair(-0.4, 0.8, 0.32), footDirection: pair(1, 0.02, 0.06),
  });
}
const elliptical = {
  ...sequence(cyclePhases.map((phase, index) => step(phase, ellipticalPose(index), 0.72)), stage(
    [{ kind: 'pedals', pivot: ellipticalPivot, pivotWidth: 16 },
      { kind: 'lever', pivot: [46, -51, 25], grip: 'hands' },
      { kind: 'flywheel', center: ellipticalPivot, radius: 21 }],
    [
      beam([-77, -4, 0], [76, -4, 0], 7, 13),
      beam([-69, -4, -28], [-69, -4, 28], 7),
      beam([65, -4, -28], [65, -4, 28], 7),
      beam([57, -3, 0], [51, -128, 0], 8),
      beam([46, -51, -27], [46, -51, 27], 6),
      beam([49, -126, 0], [64, -128, 0], 8, 24, 'pad'),
    ], 27)),
  poseAt: ellipticalPose,
};

const rowingAnchor: Vector = [65, -45, 0];
const rowingCatch = pose({
  hip: [-15, -28, 0], lean: 27, hands: pair(61, -65, 16), ankles: pair(13, -16, 15),
  kneeGuide: pair(0.12, -1, 0.16), elbowGuide: pair(-0.3, 1, 0.35), footDirection: pair(0.34, -0.94, 0.1),
});
const rowingDrive = pose({ ...rowingCatch, hip: [-53, -28, 0], lean: 16, hands: pair(17, -70, 16) });
const rowingFinish = pose({ ...rowingCatch, hip: [-65, -28, 0], lean: -18, hands: pair(-38, -57, 16) });
const rowingReach = pose({ ...rowingCatch, hip: [-58, -28, 0], lean: 13, hands: pair(9, -69, 16) });
const rowing = sequence([
  step('setup', rowingCatch), step('press', rowingDrive, 0.83), step('pull', rowingFinish, 0.85),
  step('extend', rowingReach, 0.82), step('return', rowingCatch, 0.96),
], stage([{ kind: 'slidingSeat' }, { kind: 'cable', anchor: rowingAnchor },
  { kind: 'flywheel', center: [79, -26, 0], radius: 21 }], [
  beam([-97, -14, 0], [35, -14, 0], 6, 15),
  beam([-89, -13, 0], [-89, -4, 0], 6),
  beam([-89, -4, -22], [-89, -4, 22], 6),
  beam([33, -14, 0], [79, -6, 0], 7),
  beam([74, -4, -27], [74, -4, 27], 7),
  beam([21, -7, 0], [25, -33, 0], 5, 42, 'pad'),
  beam([64, -45, 0], [79, -26, 0], 6),
], 20));

const freestyleReach = pose({
  hip: [0, -56, 0], lean: 88, roll: -13,
  hands: [[103, -61, -16], [-7, -53, 26]], ankles: [[-83, -63, -12], [-82, -49, 13]],
  elbowGuide: [[0.2, 0.4, -0.55], [0.35, -0.5, 0.75]],
  kneeGuide: pair(0.02, 0.7, 0.12), footDirection: pair(-1, 0.04, 0.06),
});
const freestyleCatch = pose({
  ...freestyleReach, roll: -4,
  hands: [[84, -38, -24], [17, -83, 36]], ankles: [[-82, -49, -12], [-83, -63, 13]],
  elbowGuide: [[0.65, -0.18, -1], [0.02, -1, 0.53]],
});
const freestylePull = pose({
  ...freestyleReach, roll: 9,
  hands: [[39, -22, -25], [71, -85, 28]],
  elbowGuide: [[-0.02, 0.12, -1], [-0.38, -1, 0.61]],
});
const freestyle = sequence([
  step('setup', freestyleReach), step('lower', freestyleCatch, 0.58), step('pull', freestylePull, 0.71),
  step('switch', otherSide(freestyleReach), 0.57), step('lower', otherSide(freestyleCatch), 0.58),
  step('pull', otherSide(freestylePull), 0.71), step('return', freestyleReach, 0.57),
], { ...stage([], [], 18), surface: 'water' });

export const cardio = {
  walk: withInstructions('walk', walking, [0, null, 1, null, 2, null, 3, null, 4]),
  run: withInstructions('run', running, [0, null, 1, null, 2, null, 3, null, 4]),
  bike: withInstructions('bike', cycling),
  elliptical: withInstructions('elliptical', elliptical),
  rowing: withInstructions('rowing', rowing, [0, 1, 2, 3, 3]),
  swim: withInstructions('swim', freestyle, [0, 1, 2, 3, 4, 2, 5]),
};
