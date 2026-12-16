import { beam, platform, tower } from './fixtures';
import { withInstructions } from './originalCopy';
import { otherSide, pair, pose, translatedPose, Vector } from './rig';
import { Attachment, ExerciseMotion, repetition, sequence, stage, step } from './sequence';

function squat(load: 'goblet' | 'kettlebell' | 'front' | 'dumbbells'): ExerciseMotion {
  const bottom = { hip: [-25, -51, 0] as Vector, lean: 29 };
  if (load === 'dumbbells') {
    return repetition(pose(), pose({ ...bottom, hands: pair(5, -34, 28) }), 'lower', stage([{ kind: 'dumbbells', axis: 'forearm' }]));
  }
  if (load === 'front') {
    const elbowGuide = pair(1, 0.1, 0.4);
    return repetition(pose({ hands: pair(12, -141, 20), elbowGuide }),
      pose({ ...bottom, hands: pair(11, -96, 20), elbowGuide }), 'lower', stage([{ kind: 'barbell' }], [], 29));
  }
  const equipment: Attachment = load === 'goblet' ? { kind: 'dumbbells', side: 1, axis: 'vertical' } : { kind: 'kettlebell' };
  const elbowGuide = pair(0.35, 1, 0.7);
  return repetition(pose({ hands: pair(23, -129, 5), elbowGuide }),
    pose({ ...bottom, hands: pair(22, -85, 5), elbowGuide }), 'lower', stage([equipment], [], 26));
}

function splitSquat(): ExerciseMotion {
  const feet = [[-61, -31, -15], [25, -7, 15]] as const;
  const setup = pose({ hip: [3, -86, 0], hands: pair(10, -75, 26), ankles: feet, footDirection: [[-1, 0, 0], [1, 0, 0]] });
  const bottom = pose({ ...setup, hip: [7, -56, 1], lean: 17, hands: pair(18, -45, 28) });
  return repetition(setup, bottom, 'lower', stage([{ kind: 'dumbbells', axis: 'forearm' }], [platform(-76, 25, 55, 39)]));
}

function reverseLunge(weighted: boolean): ExerciseMotion {
  const start = pose();
  const stride = pose({ hip: [-5, -84, 0], hands: pair(1, -73, 24), ankles: [[-48, -12, -16], [0, -7, 16]], footDirection: [[0.8, 0.5, 0], [1, 0, 0]] });
  const lowered = pose({ ...stride, hip: [-25, -53, 0], lean: 12, hands: pair(-12, -42, 27), ankles: [[-62, -12, -16], [0, -7, 16]], footDirection: [[0.5, 0.75, 0], [1, 0, 0]] });
  const mid = pose({ ...stride, ankles: [[-29, -23, -16], [0, -7, 16]] });
  const scene = stage(weighted ? [{ kind: 'dumbbells', axis: 'forearm' }] : []);
  return sequence([
    step('setup', start), step('step', mid, 0.66), step('lower', lowered), step('lift', stride, 0.85),
    step('return', mid, 0.55), step('return', start, 0.45),
  ], scene);
}

const lateralStart = pose({ hands: pair(22, -118, 7), elbowGuide: pair(0, 1, 0.75) });
const lateralStep = pose({ ...lateralStart, hip: [-5, -80, 10], ankles: [[0, -7, -16], [2, -15, 47]], hands: [[19, -109, 3], [19, -109, 17]] });
const lateralBottom = pose({ ...lateralStep, hip: [-24, -58, 31], lean: 25, ankles: [[0, -7, -16], [7, -7, 61]], hands: [[13, -95, 25], [13, -95, 39]] });

const box = platform(49, 31, 48, 45);
const stepStart = translatedPose(pose(), [-33, 0, 0]);
const stepThrough = pose({ hip: [-19, -82, 4], lean: 14, hands: pair(0, -73, 22), ankles: [[-35, -7, -16], [35, -38, 13]] });
const stepRise = pose({ hip: [35, -113, 7], lean: 4, hands: pair(38, -103, 23), ankles: [[5, -30, -16], [35, -38, 13]] });
const stepTop = translatedPose(pose(), [43, -31, 0]);

function hinge(weight: 'barbell' | 'dumbbells' | 'goodMorning'): ExerciseMotion {
  const lean = 64;
  const hip: Vector = [-25, -80, 0];
  if (weight === 'goodMorning') {
    const elbowGuide = pair(0.3, 0.5, 1);
    return repetition(pose({ hands: pair(-4, -145, 30), elbowGuide }),
      pose({ hip, lean, hands: pair(13, -111, 30), elbowGuide }), 'lower', stage([{ kind: 'barbell' }], [], 27));
  }
  const barbell = weight === 'barbell';
  const width = barbell ? 24 : 28;
  return repetition(pose({ hands: pair(13, -80, width) }),
    pose({ hip, lean, hands: pair(13, -42, width) }), 'lower',
    stage([{ kind: weight, ...(barbell ? {} : { axis: 'forearm' as const }) }]));
}

const singleLegStart = pose({ hands: pair(11, -79, 24), ankles: [[-5, -12, -17], [0, -7, 13]] });
const singleLegBottom = pose({
  hip: [-19, -78, 4], lean: 83, hands: pair(24, -27, 24), ankles: [[-101, -72, -10], [0, -7, 13]],
  footDirection: [[0.4, 0.9, 0], [1, 0, 0]],
});
const singleLegMiddle = pose({
  hip: [-15, -83, 4], lean: 41, hands: pair(17, -61, 24), ankles: [[-61, -31, -12], [0, -7, 13]],
});
const singleLegDeadlift = sequence([
  step('setup', singleLegStart), step('lower', singleLegMiddle, 0.74), step('extend', singleLegBottom, 0.78),
  step('lift', singleLegMiddle, 0.76), step('return', singleLegStart, 0.66),
], stage([{ kind: 'dumbbells', side: 0, axis: 'forearm' }]));

function floorDeadlift(style: 'conventional' | 'sumo' | 'kettlebell'): ExerciseMotion {
  const sumo = style === 'sumo';
  const width = sumo ? 19 : style === 'conventional' ? 23 : 7;
  const feet = pair(0, -7, sumo ? 39 : 17);
  const reach = pair(19, sumo ? -20 : style === 'kettlebell' ? -29 : -16, width);
  const bottom = pose({
    hip: [sumo ? -14 : -25, style === 'kettlebell' ? -57 : -48, 0],
    lean: sumo ? 49 : style === 'conventional' ? 56 : 47, hands: reach, ankles: feet,
    kneeGuide: pair(1, 0, sumo ? 1 : 0.15),
    footDirection: pair(1, 0, sumo ? 0.66 : 0.15),
  });
  const standing = pose({ ...bottom, hip: [0, -89, 0], lean: 0, hands: pair(13, -79, width) });
  const kneeLevel = pose({ ...bottom, hip: [-14, -71, 0], lean: 30, hands: pair(16, -58, width) });
  const load: Attachment = { kind: style === 'kettlebell' ? 'kettlebell' : 'barbell' };
  return sequence([
    step('setup', bottom), step('lift', kneeLevel, 0.66), step('extend', standing, 0.72),
    step('lower', kneeLevel, 0.69), step('return', bottom, 0.7),
  ], stage([load], [], sumo ? 49 : 23));
}

const thrustBench = platform(-55, 47, 45, 43);
const thrustFeet = pair(48, -7, 16);
const hipThrust = repetition(
  pose({ hip: [-4, -31, 0], lean: -69, hands: pair(1, -42, 26), ankles: thrustFeet }),
  pose({ hip: [1, -55, 0], lean: -91, hands: pair(4, -64, 26), ankles: thrustFeet }),
  'lift', stage([{ kind: 'barbell' }], [thrustBench]),
);

const bridgeStart = pose({
  hip: [-6, -13, 0], lean: -90, hands: pair(-6, -5, 23), ankles: [[68, -29, -13], [50, -7, 13]],
  kneeGuide: pair(0, -1, 0.1),
});
const bridgeLift = pose({ ...bridgeStart, hip: [-5, -38, 0], lean: -122, ankles: [[71, -70, -13], [50, -7, 13]] });
const singleLegBridge = repetition(bridgeStart, bridgeLift, 'lift');

const seat = platform(-11, 48, 42, 39);
const legBench = platform(11, 43, 107, 34);
const seatedLegBase = pose({
  hip: [-14, -58, 0], lean: -6, hands: pair(-3, -52, 23),
  ankles: pair(33, -10, 15),
});
const legExtension = repetition(seatedLegBase,
  pose({ ...seatedLegBase, ankles: pair(68, -48, 15), footDirection: pair(0.7, -0.5, 0.12) }),
  'extend', stage([{ kind: 'lever', pivot: [24, -51, 22], grip: 'ankles' }, { kind: 'anklePad' }],
    [seat, beam([-31, -49, 0], [-36, -103, 0], 9, 36, 'pad'), ...tower([-47, -88, -21])]));

const proneLeg = pose({
  hip: [-8, -54, 0], lean: 90, hands: pair(48, -35, 22),
  ankles: pair(-88, -49, 14), kneeGuide: pair(0, 1, 0.07), footDirection: pair(-1, 0.05, 0.1),
  elbowGuide: pair(-1, 1, 0.5),
});
const lyingLegCurl = sequence([
  step('setup', proneLeg),
  step('pull', pose({ ...proneLeg, ankles: pair(-76, -71, 14), footDirection: pair(-1, -0.3, 0.1) }), 0.52),
  step('lift', pose({ ...proneLeg, ankles: pair(-48, -90, 14), kneeGuide: pair(-1, 0.1, 0.1), footDirection: pair(-0.2, -1, 0.1) })),
  step('return', pose({ ...proneLeg, ankles: pair(-76, -77, 14), footDirection: pair(-0.85, -0.5, 0.1) }), 0.54),
  step('return', proneLeg, 0.55),
], stage([{ kind: 'lever', pivot: [-53, -49, 23], grip: 'ankles' }, { kind: 'anklePad' }], [legBench, ...tower([-2, -91, -26])]));

const seatedCurlExtended = pose({ ...seatedLegBase, ankles: pair(67, -46, 15) });
const seatedLegCurl = repetition(seatedCurlExtended,
  pose({ ...seatedLegBase, ankles: pair(15, -12, 15) }), 'pull',
  stage([{ kind: 'lever', pivot: [24, -52, 22], grip: 'ankles' }, { kind: 'anklePad' }],
    [seat, beam([-29, -48, 0], [-35, -101, 0], 9, 36, 'pad'), beam([13, -57, -22], [13, -57, 22], 8, 9, 'pad'), ...tower([-45, -90, -23])]));

const abductionStart = pose({ ...seatedLegBase, lean: 0, hands: pair(-8, -54, 25), ankles: pair(39, -7, 16) });
const abduction = repetition(abductionStart,
  pose({ ...abductionStart, ankles: pair(27, -7, 43), kneeGuide: pair(1, 0, 0.6), footDirection: pair(1, 0, 0.43) }), 'extend',
  stage([{ kind: 'kneePad' }], [seat, beam([-28, -50, 0], [-31, -105, 0], 9, 36, 'pad'), ...tower([-49, -93, 0])], 67));

const bandFeetClose = [[0, -7, -15], [0, -7, 15]] as const;
const bandStart = pose({ hip: [-11, -80, 0], lean: 15, hands: pair(20, -111, 9), ankles: bandFeetClose });
const bandOut = pose({ ...bandStart, hip: [-13, -74, 13], hands: [[19, -105, 4], [19, -105, 22]], ankles: [[0, -7, -15], [0, -7, 45]] });
const bandSettle = translatedPose(bandStart, [0, 0, 30]);
const bandLift = pose({ ...bandOut, ankles: [[0, -7, -15], [0, -16, 29]] });
const bandFollow = pose({ ...bandOut, ankles: [[0, -16, 3], [0, -7, 45]] });
const bandWalk = sequence([step('setup', bandStart), step('step', bandLift, 0.44), step('land', bandOut, 0.55),
  step('step', bandFollow, 0.48), step('return', bandSettle, 0.58)], stage([{ kind: 'thighBand' }], [], 69));

const extensionBase = pose({
  hip: [5, -68, 0], lean: 51, hands: pair(44, -102, 9), ankles: pair(-47, -8, 16),
  kneeGuide: pair(-0.5, -1, 0.22), elbowGuide: pair(0, 1, 1), footDirection: pair(0.6, -0.55, 0.15),
});
const backExtension = repetition(extensionBase,
  pose({ ...extensionBase, lean: 130, hands: pair(45, -33, 9) }), 'lower',
  stage([], [
    beam([-48, -5, 0], [4, -60, 0], 7, 13),
    beam([5, -61, 0], [14, -70, 0], 8, 34, 'pad'),
    beam([2, -57, 0], [13, -2, 0], 7),
    beam([-55, -4, 0], [-41, -4, 0], 7, 39, 'pad'),
  ]));

const boxSet = translatedPose(pose(), [-37, 0, 0]);
const boxLoad = translatedPose(pose({ hip: [-14, -66, 0], lean: 31, hands: pair(-32, -70, 24) }), [-37, 0, 0]);
const boxAir = pose({ hip: [14, -124, 0], lean: 23, hands: pair(55, -158, 19), ankles: pair(11, -67, 16) });
const boxLand = translatedPose(pose({ hip: [-18, -58, 0], lean: 25, hands: pair(30, -78, 17) }), [44, -31, 0]);

const bodyweightSquat = repetition(
  pose({ hands: pair(21, -103, 14), elbowGuide: pair(0, 1, 0.6) }),
  pose({ hip: [-25, -51, 0], lean: 29, hands: pair(57, -88, 14), elbowGuide: pair(0, 1, 0.6) }),
  'lower', stage([], [], 18),
);

const lungeStart = pose();
const lungeStep = pose({
  hip: [5, -85, 0], hands: pair(12, -75, 24),
  ankles: [[-9, -10, -14], [34, -22, 14]],
});
const lungeBottom = pose({
  hip: [26, -48, 0], lean: 10, hands: pair(32, -40, 24),
  ankles: [[-12, -15, -14], [63, -7, 14]], footDirection: [[0.59, 0.8, 0], [1, 0, 0]],
});
const lungeRise = pose({
  ...lungeBottom, hip: [24, -77, 0], lean: 4, hands: pair(28, -67, 24),
  ankles: [[-12, -15, -14], [63, -7, 14]],
});
const forwardLunge = sequence([
  step('setup', lungeStart), step('step', lungeStep, 0.5), step('lower', lungeBottom, 0.72),
  step('lift', lungeRise, 0.57), step('return', lungeStep, 0.4), step('return', lungeStart, 0.4),
  step('step', otherSide(lungeStep), 0.48), step('lower', otherSide(lungeBottom), 0.72),
  step('lift', otherSide(lungeRise), 0.57), step('return', otherSide(lungeStep), 0.4), step('return', lungeStart, 0.4),
], stage([], [], 26));

const gluteBridgeStart = pose({ ...bridgeStart, hip: [-9, -12, 0], ankles: pair(50, -7, 14) });
const gluteBridge = repetition(gluteBridgeStart,
  pose({ ...gluteBridgeStart, hip: [-16, -37, 0], lean: -121, headTilt: 31 }), 'lift', stage([], [], 21));

const calfStart = pose({ hip: [0, -87, 0], hands: pair(5, -77, 24) });
const calfTop = pose({ ...calfStart, hip: [6, -101, 0], hands: pair(11, -91, 24),
  ankles: pair(6, -21, 16), footDirection: pair(0.54, 0.85, 0.12) });
const calfRaise = repetition(calfStart, calfTop, 'lift', stage([], [], 16));

const legPressStart = pose({
  hip: [-28, -41, 0], lean: -37, hands: pair(-14, -40, 24),
  ankles: pair(17, -55, 17), kneeGuide: pair(0.13, -1, 0.13), footDirection: pair(0.2, -1, 0.1),
});
const legPress = repetition(legPressStart, pose({ ...legPressStart, ankles: pair(53, -55, 17) }), 'press',
  stage([{ kind: 'footplate' }], [
    beam([-33, -32, 0], [-10, -33, 0], 8, 38, 'pad'),
    beam([-29, -33, 0], [-63, -84, 0], 8, 38, 'pad'),
    beam([-48, -59, 0], [-60, 0, 0], 6),
    beam([-32, -29, 0], [-32, -4, 0], 7),
    beam([-69, -4, 0], [82, -4, 0], 7, 30),
    ...[-27, 27].map((side) => [
      beam([-3, -45, side], [80, -45, side], 5),
      beam([75, -45, side], [75, -3, side], 6),
    ]).flat(),
  ], 20));

export const lowerBody = {
  squat: withInstructions('squat', bodyweightSquat),
  deadlift: withInstructions('deadlift', floorDeadlift('conventional'), [0, 1, 1, 2, 2]),
  lunge: withInstructions('lunge', forwardLunge, [0, null, 1, null, null, 2, null, 1, null, null, 2]),
  legpress: withInstructions('legpress', legPress),
  bridge: withInstructions('bridge', gluteBridge),
  calfraise: withInstructions('calfraise', calfRaise),
  'goblet-squat': squat('goblet'),
  'kettlebell-goblet-squat': squat('kettlebell'),
  'front-squat': squat('front'),
  'dumbbell-squat': squat('dumbbells'),
  'bulgarian-split-squat': splitSquat(),
  'reverse-lunge': reverseLunge(false),
  'dumbbell-reverse-lunge': reverseLunge(true),
  'lateral-lunge': sequence([step('setup', lateralStart), step('step', lateralStep, 0.78), step('lower', lateralBottom),
    step('lift', lateralStep, 0.85), step('return', lateralStart, 0.69)], stage([], [], 68)),
  'step-ups': sequence([step('setup', stepStart), step('step', stepThrough), step('lift', stepRise, 0.7),
    step('hold', stepTop, 0.53), step('lower', stepThrough), step('return', stepStart)], stage([], [box])),
  'romanian-deadlift': hinge('barbell'),
  'dumbbell-romanian-deadlift': hinge('dumbbells'),
  'single-leg-romanian-deadlift': singleLegDeadlift,
  'kettlebell-deadlift': floorDeadlift('kettlebell'),
  'sumo-deadlift': floorDeadlift('sumo'),
  'good-morning': hinge('goodMorning'),
  'hip-thrusts': hipThrust,
  'single-leg-glute-bridge': singleLegBridge,
  'leg-extension': legExtension,
  'leg-curl': lyingLegCurl,
  'seated-leg-curl': seatedLegCurl,
  'hip-abduction-machine': abduction,
  'band-lateral-walk': bandWalk,
  'back-extensions': backExtension,
  'box-jump': sequence([step('setup', boxSet), step('lower', boxLoad, 0.83), step('jump', boxAir, 0.44),
    step('land', boxLand, 0.45), step('lift', stepTop, 0.68)], stage([], [box])),
} satisfies Record<string, ExerciseMotion>;
