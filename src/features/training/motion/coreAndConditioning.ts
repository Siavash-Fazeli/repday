import { rack, tower } from './fixtures';
import { otherSide, pair, pose, translatedPose, Vector } from './rig';
import { ExerciseMotion, repetition, sequence, stage, step } from './sequence';

const highPlank = pose({
  hip: [-19, -36, 0], lean: 69, hands: pair(30, -5, 20), ankles: pair(-92, -7, 17),
  elbowGuide: pair(-1, 0.1, 0.45), footDirection: pair(0.35, 0.38, 0.1),
});
const forearmPlank = pose({
  ...highPlank, hip: [-14, -25, 0], lean: 83, hands: pair(49, -5, 21),
  elbowGuide: pair(-0.75, 1, 0.15),
});
const plankKneeling = pose({
  ...forearmPlank, hip: [-20, -35, 0], lean: 95, ankles: pair(-67, -10, 15),
  kneeGuide: pair(0.2, 1, 0.15), footDirection: pair(-1, 0.1, 0.08),
});
const plank = sequence([
  step('setup', plankKneeling), step('extend', forearmPlank),
  step('hold', forearmPlank, 2.4), step('return', plankKneeling),
]);

const sidePlankStart = pose({
  hip: [-16, -16, 0], lean: 64, roll: 87, hands: [[54, -5, -12], [-9, -24, 10]], ankles: [[-90, -7, -2], [-88, -16, 1]],
  kneeGuide: pair(0.15, -1, 0.1), elbowGuide: [[-0.8, 1, -0.02], [0.65, -0.75, 0.5]],
  footDirection: pair(0.3, -0.7, 0.1),
});
const sidePlankHold = pose({ ...sidePlankStart, hip: [-12, -38, 0], lean: 83, hands: [sidePlankStart.hands[0], [-9, -43, 10]] });
const sidePlank = sequence([
  step('setup', sidePlankStart), step('lift', sidePlankHold),
  step('hold', sidePlankHold, 2.4), step('return', sidePlankStart),
], stage([], [], 15));

const table = pose({
  hip: [-16, -57, 0], lean: 90, hands: pair(35, -5, 18), ankles: pair(-62, -6, 14),
  kneeGuide: pair(0.35, 1, 0.12), elbowGuide: pair(-1, -0.1, 0.2), footDirection: pair(-1, 0.05, 0.1),
});
const birdReach = pose({
  ...table, hands: [table.hands[0], [91, -58, 18]], ankles: [[-96, -54, -12], table.ankles[1]],
  footDirection: [[-1, 0.2, 0], table.footDirection[1]],
});
const birdDog = sequence([
  step('setup', table), step('extend', birdReach), step('return', table),
  step('switch', otherSide(birdReach)), step('return', table),
], stage([], [], 24));

const supine = pose({
  hip: [-6, -13, 0], lean: -90, hands: pair(-52, -71, 20), ankles: pair(43, -49, 14),
  kneeGuide: pair(0, -1, 0.16), elbowGuide: pair(0.25, 0.5, 0.95),
  footDirection: pair(1, 0.1, 0.12),
});
const deadBugExtend = pose({
  ...supine, hands: [[-109, -10, -20], supine.hands[1]], ankles: [supine.ankles[0], [75, -11, 13]],
});
const deadBug = sequence([
  step('setup', supine), step('extend', deadBugExtend), step('return', supine),
  step('switch', otherSide(deadBugExtend)), step('return', supine),
], stage([], [], 22));

const crunchBase = pose({
  ...supine, ankles: pair(50, -7, 15), hands: pair(-69, -17, 15), elbowGuide: pair(0.3, -0.25, 1),
});
const crunch = repetition(crunchBase,
  pose({ ...crunchBase, lean: -61, hands: pair(-57, -43, 15) }), 'lift', stage([], [], 25));

const bicycleMiddle = pose({
  ...supine, lean: -71, hands: pair(-64, -35, 15), ankles: pair(41, -48, 14),
  elbowGuide: pair(0.6, -0.15, 1),
});
const bicycleLeft = pose({
  ...bicycleMiddle, roll: 24, hands: [[-58, -43, -17], [-64, -32, 16]],
  ankles: [[71, -15, -14], [27, -43, 12]],
});
const bicycleCrunch = sequence([
  step('setup', bicycleMiddle), step('pull', bicycleLeft), step('switch', bicycleMiddle, 0.45),
  step('pull', otherSide(bicycleLeft)), step('return', bicycleMiddle, 0.73),
], stage([], [], 32));

const reverseCrunchStart = pose({ ...supine, hands: pair(-15, -5, 22) });
const reverseCrunch = repetition(reverseCrunchStart,
  pose({ ...reverseCrunchStart, hip: [-14, -26, 0], lean: -111, ankles: pair(37, -66, 14) }), 'lift');

const tap = pose({
  ...highPlank, roll: -7, hands: [[25, -40, 10], highPlank.hands[1]], ankles: pair(-85, -7, 29),
});
const widePlank = pose({ ...highPlank, ankles: tap.ankles });
const shoulderTaps = sequence([
  step('setup', widePlank), step('pull', tap), step('return', widePlank, 0.83),
  step('switch', otherSide(tap)), step('return', widePlank, 0.83),
], stage([], [], 38));

const pallofAnchor: Vector = [11, -116, 113];
const pallofStart = pose({ hands: pair(17, -117, 5), elbowGuide: pair(-0.3, 0.85, 0.7) });
const pallof = repetition(pallofStart, pose({ ...pallofStart, hands: pair(55, -117, 5) }), 'press',
  stage([{ kind: 'cable', anchor: pallofAnchor }], tower(pallofAnchor), 34));

const wheelStart = pose({
  hip: [-31, -51, 0], lean: 61, hands: pair(15, -13, 8), ankles: pair(-72, -7, 15),
  kneeGuide: pair(0.5, 1, 0.1), elbowGuide: pair(-0.8, -0.25, 0.35), footDirection: pair(-1, 0.06, 0.1),
});
const wheelMiddle = pose({ ...wheelStart, hip: [-14, -38, 0], lean: 82, hands: pair(69, -13, 8) });
const wheelOut = pose({ ...wheelStart, hip: [-8, -25, 0], lean: 89, hands: pair(98, -13, 8) });
const rollout = sequence([
  step('setup', wheelStart), step('extend', wheelMiddle, 0.76), step('hold', wheelOut, 0.82),
  step('return', wheelMiddle, 0.65), step('return', wheelStart, 0.67),
], stage([{ kind: 'wheel' }]));

const hang = pose({
  hip: [-4, -105, 0], lean: 0, hands: pair(4, -207, 27), ankles: pair(-8, -24, 14),
  elbowGuide: pair(-0.2, 0.15, 0.8), footDirection: pair(0.65, 0.7, 0.1),
});
const hangingRaise = repetition(hang, pose({ ...hang, hip: [-3, -107, 0], ankles: pair(37, -70, 13),
  kneeGuide: pair(0.7, -1, 0.07) }), 'lift', stage([], rack(4, 207, 93), 31));

const crunchAnchor: Vector = [76, -166, 0];
const cableCrunchStart = pose({
  hip: [5, -54, 0], lean: 15, hands: pair(22, -117, 13), ankles: pair(-39, -7, 15),
  kneeGuide: pair(0.95, 1, 0.12), elbowGuide: pair(0.2, 0.95, 0.65), footDirection: pair(-1, 0.12, 0.1),
});
const cableCrunch = repetition(cableCrunchStart, pose({ ...cableCrunchStart, hip: [5, -54, 0], lean: 101, hands: pair(55, -47, 13) }),
  'pull', stage([{ kind: 'cable', anchor: crunchAnchor, split: true }], tower(crunchAnchor)));

const swingBack = pose({
  hip: [-31, -77, 0], lean: 66, hands: pair(-25, -47, 6),
  elbowGuide: pair(-0.3, 1, 0.4),
});
const swingLow = pose({ hip: [-13, -82, 0], lean: 25, hands: pair(30, -79, 6) });
const swingTop = pose({ hands: pair(58, -132, 6), elbowGuide: pair(-0.3, 1, 0.4) });
const swing = sequence([
  step('setup', swingBack), step('lift', swingLow, 0.44), step('extend', swingTop, 0.55),
  step('lower', swingLow, 0.6), step('return', swingBack, 0.47),
], stage([{ kind: 'kettlebell', swings: true }]));

const carryStart = translatedPose(pose(), [-47, 0, 0]);
const carryStep = (x: number) => translatedPose(pose({
  ankles: [[-15, -7, -15], [20, -7, 15]], hands: pair(3, -78, 26),
}), [x, 0, 0]);
const carryPassing = (x: number) => translatedPose(pose({
  hip: [0, -88, 0], ankles: [[9, -19, -15], [1, -7, 15]], hands: pair(3, -78, 26),
}), [x, 0, 0]);
const farmersWalk = sequence([
  step('setup', carryStart), step('step', carryStep(-27), 0.75),
  step('step', carryPassing(-11), 0.5), step('land', otherSide(carryStep(11)), 0.64),
  step('step', otherSide(carryPassing(26)), 0.51),
  step('return', translatedPose(pose(), [46, 0, 0]), 0.72),
], stage([{ kind: 'dumbbells', axis: 'forearm' }], [], 22));

const jackClose = pose({ ankles: pair(0, -7, 9), hands: pair(2, -79, 25) });
const jackAir = pose({ hip: [0, -101, 0], ankles: pair(0, -20, 23), hands: pair(4, -146, 72) });
const jackOpen = pose({ hip: [0, -84, 0], ankles: pair(0, -7, 38), hands: pair(4, -187, 39) });
const jumpingJack = sequence([
  step('setup', jackClose), step('jump', jackAir, 0.46), step('land', jackOpen, 0.44),
  step('jump', jackAir, 0.46), step('return', jackClose, 0.44),
], stage([], [], 73));

const climber = pose({
  ...highPlank, ankles: [[14, -18, -14], highPlank.ankles[1]], kneeGuide: pair(0.35, 1, 0.1),
});
const mountainClimber = sequence([
  step('setup', highPlank), step('pull', climber, 0.72), step('extend', highPlank, 0.56),
  step('switch', otherSide(climber), 0.71), step('return', highPlank, 0.59),
], stage([], [], 25));

const squatLand = pose({ hip: [-20, -64, 0], lean: 30, hands: pair(25, -93, 18) });
const jumpTop = translatedPose(pose({ hands: pair(6, -187, 18) }), [0, -23, 0]);
const jumpSquat = sequence([
  step('setup', pose()), step('lower', squatLand, 0.94), step('jump', jumpTop, 0.47),
  step('land', squatLand, 0.53), step('return', pose(), 0.8),
]);

const burpeeHands = pair(28, -5, 20);
const crouch = pose({
  hip: [-21, -48, 0], lean: 83, hands: burpeeHands, ankles: pair(-9, -7, 19), elbowGuide: pair(-1, 0.1, 0.5),
});
const burpeePlank = pose({ ...highPlank, hands: burpeeHands });
const burpeeLow = pose({ ...burpeePlank, hip: [-16, -18, 0], lean: 89 });
const burpee = sequence([
  step('setup', pose()), step('lower', crouch, 0.85), step('extend', burpeePlank, 0.56),
  step('lower', burpeeLow, 0.73), step('press', burpeePlank, 0.74), step('step', crouch, 0.57),
  step('jump', jumpTop, 0.54), step('land', squatLand, 0.45), step('return', pose(), 0.62),
]);

const ropeBase = pose({ ankles: pair(0, -7, 9), hands: pair(15, -98, 30) });
const ropeRise = translatedPose(ropeBase, [0, -5, 0]);
const ropeAir = translatedPose(ropeBase, [0, -16, 0]);
const rope = sequence([
  step('setup', ropeBase), step('lift', ropeBase, 0.48), step('jump', ropeRise, 0.4),
  step('jump', ropeAir, 0.4), step('land', ropeBase, 0.42),
], stage([{ kind: 'rope' }], [], 54));

export const coreAndConditioning = {
  plank,
  'side-plank': sidePlank,
  'bird-dog': birdDog,
  'dead-bug': deadBug,
  'bicycle-crunch': bicycleCrunch,
  'reverse-crunch': reverseCrunch,
  crunches: crunch,
  'plank-shoulder-tap': shoulderTaps,
  'pallof-press': pallof,
  'ab-wheel-rollout': rollout,
  'hanging-knee-raise': hangingRaise,
  'cable-crunch': cableCrunch,
  'kettlebell-swing': swing,
  'farmers-walk': farmersWalk,
  'jumping-jacks': jumpingJack,
  'mountain-climbers': mountainClimber,
  burpees: burpee,
  'jump-squat': jumpSquat,
  'jump-rope': rope,
} satisfies Record<string, ExerciseMotion>;
