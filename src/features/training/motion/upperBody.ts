import { beam, bench, platform, rack, tower } from './fixtures';
import { withInstructions } from './originalCopy';
import { pair, pose, PoseTargets, Vector } from './rig';
import { ExerciseMotion, repetition, sequence, stage, step } from './sequence';

function benchPress(load: 'dumbbells' | 'barbell', incline = false, floor = false, close = false): ExerciseMotion {
  const seatHeight = floor ? 13 : 52;
  const hip: Vector = [15, -seatHeight, 0];
  const lean = incline ? -46 : -90;
  const handsX = incline ? -15 : -34;
  const handsY = incline ? -123 : floor ? -68 : -108;
  const width = close ? 15 : load === 'barbell' ? 31 : 25;
  const ankles = pair(floor ? 61 : 55, -7, 17);
  const setup = pose({ hip, lean, ankles, hands: pair(handsX, handsY, width), kneeGuide: pair(0.35, -1, 0.12), elbowGuide: pair(0.15, 0.4, 1) });
  const bottom = pose({ ...setup, hands: pair(handsX + 9, handsY + 36, load === 'dumbbells' ? width + 10 : width) });
  const support = floor
    ? [platform(-10, 2, 148, 48)]
    : bench(incline ? [-36, -90, 0] : [-67, -42, 0], [15, -42, 0], [40, -42, 0]);
  return repetition(setup, bottom, 'lower', stage([{ kind: load }], support, 28));
}

const seated = pose({
  hip: [-19, -56, 0], lean: 0, hands: pair(15, -91, 28), ankles: pair(30, -7, 17),
  elbowGuide: pair(-0.2, 0.5, 1),
});
const seat = [platform(-18, 46, 37, 39), beam([-31, -45, 0], [-32, -105, 0], 10, 37, 'pad')];
const chestPress = repetition(seated, pose({ ...seated, hands: pair(39, -100, 26) }), 'press',
  stage([{ kind: 'lever', pivot: [-43, -120, 34], grip: 'hands' }],
    [...seat, ...tower([-43, -120, -26]), beam([-43, -120, -32], [-43, -120, 39], 6)], 34));

const flySetup = pose({
  hip: [15, -52, 0], lean: -90, ankles: pair(54, -7, 17), hands: pair(-34, -109, 13),
  kneeGuide: pair(0.2, -1, 0.1), elbowGuide: pair(-0.1, 0.5, 0.8),
});
const chestFly = sequence([
  step('setup', flySetup),
  step('lower', pose({ ...flySetup, hands: pair(-34, -95, 48) }), 0.7),
  step('extend', pose({ ...flySetup, hands: pair(-30, -67, 69) }), 0.7),
  step('lift', pose({ ...flySetup, hands: pair(-34, -95, 48) }), 0.6),
  step('return', flySetup, 0.7),
], stage([{ kind: 'dumbbells' }], bench([-67, -42, 0], [15, -42, 0], [40, -42, 0]), 51));

const pecStart = pose({ ...seated, hands: pair(2, -101, 69) });
const pecDeck = sequence([
  step('setup', pecStart), step('press', pose({ ...seated, hands: pair(33, -101, 48) }), 0.59),
  step('hold', pose({ ...seated, hands: pair(39, -101, 10) }), 0.71),
  step('extend', pose({ ...seated, hands: pair(33, -101, 48) }), 0.59), step('return', pecStart, 0.7),
], stage([{ kind: 'lever', pivot: [-31, -135, 47], grip: 'hands' }],
  [...seat, beam([-31, -76, 0], [-31, -135, 0], 7), beam([-31, -135, -48], [-31, -135, 48], 6)], 49));

function pushUp(variation: 'incline' | 'decline' | 'knees' | 'pike'): ExerciseMotion {
  if (variation === 'incline') {
    const setup = pose({ hip: [-16, -58, 0], lean: 62, hands: pair(35, -39, 20), ankles: pair(-75, -7, 14), elbowGuide: pair(-1, 0.2, 0.45) });
    return repetition(setup, pose({ ...setup, hip: [-11, -42, 0], lean: 68 }), 'lower', stage([], [platform(48, 34, 52, 47)]));
  }
  if (variation === 'decline') {
    const setup = pose({ hip: [-18, -57, 0], lean: 88, hands: pair(36, -5, 21), ankles: pair(-89, -34, 14), elbowGuide: pair(-1, 0.2, 0.48) });
    return repetition(setup, pose({ ...setup, hip: [-4, -44, 0], lean: 105 }), 'lower', stage([], [platform(-94, 29, 48, 42)]));
  }
  if (variation === 'knees') {
    const setup = pose({
      hip: [-7, -39, 0], lean: 62, hands: pair(39, -5, 21), ankles: pair(-74, -15, 15),
      kneeGuide: pair(0.25, 1, 0.1), elbowGuide: pair(-1, 0.2, 0.5), footDirection: pair(-1, 0.2, 0.1),
    });
    return repetition(setup, pose({ ...setup, hip: [-5, -26, 0], lean: 86 }), 'lower');
  }
  const setup = pose({
    hip: [-13, -65, 0], lean: 131, hands: pair(39, -5, 21), ankles: pair(-58, -7, 15),
    kneeGuide: pair(0.1, -1, 0.08), elbowGuide: pair(-0.85, 0.05, 0.75),
  });
  return repetition(setup, pose({ ...setup, hip: [-12, -60, 0], lean: 144 }), 'lower');
}

const dipStart = pose({
  hip: [-9, -81, 0], lean: 8, hands: pair(3, -96, 27), ankles: pair(-27, -16, 12),
  elbowGuide: pair(-1, 0, 0.25), kneeGuide: pair(1, 0.15, 0.1),
});
const dipBars = [-27, 27].flatMap((side) => [
  beam([-26, -96, side], [29, -96, side], 5), beam([-22, -96, side], [-22, 0, side], 6),
  beam([25, -96, side], [25, 0, side], 6), beam([-31, -3, side], [32, -3, side], 5),
]);
const dips = repetition(dipStart, pose({ ...dipStart, hip: [-6, -55, 0], lean: 15, ankles: pair(-37, -16, 12) }), 'lower',
  stage([], dipBars, 35));

const benchDipStart = pose({
  hip: [17, -45, 0], lean: -5, hands: pair(1, -43, 21), ankles: pair(87, -7, 15),
  elbowGuide: pair(-1, -0.3, 0.2), kneeGuide: pair(0.25, -1, 0.1),
});
const benchDip = repetition(benchDipStart, pose({ ...benchDipStart, hip: [15, -27, 0], lean: 4 }), 'lower',
  stage([], [platform(-30, 39, 68, 51)]));

const dumbbellRowStart = pose({
  hip: [-23, -78, 4], lean: 75, hands: [[42, -50, -19], [21, -35, 29]],
  ankles: [[-48, -49, -19], [-39, -7, 26]], kneeGuide: [[0.35, 1, 0], [1, 0, 0.2]],
  elbowGuide: pair(-1, 0.15, 0.5), footDirection: [[-1, 0, 0], [1, 0, 0]],
});
const oneArmRow = repetition(dumbbellRowStart, pose({ ...dumbbellRowStart, hands: [dumbbellRowStart.hands[0], [-3, -71, 27]] }),
  'pull', stage([{ kind: 'dumbbells', side: 1 }], [platform(-5, 45, 109, 43)]));

const supportedRowStart = pose({
  hip: [-20, -50, 0], lean: 53, hands: pair(16, -27, 26), ankles: pair(-62, -7, 16),
  kneeGuide: pair(0.4, -0.3, 0.1), elbowGuide: pair(-1, 0.1, 0.35),
});
const supportedRow = repetition(supportedRowStart, pose({ ...supportedRowStart, hands: pair(4, -65, 26) }),
  'pull', stage([{ kind: 'dumbbells' }], [
    beam([-25, -38, 0], [29, -78, 0], 8, 34, 'pad'), beam([-9, -49, 0], [-9, 0, 0], 7),
    beam([22, -64, 0], [22, 0, 0], 7), beam([-9, -3, -21], [-9, -3, 21], 5),
  ]));

const rowAnchor: Vector = [106, -45, 0];
const seatedRowStart = pose({
  hip: [-39, -39, 0], lean: 7, hands: pair(21, -74, 6), ankles: pair(39, -13, 14),
  kneeGuide: pair(0.1, -1, 0.1), elbowGuide: pair(-0.9, 0.35, 0.75),
});
const cableRow = repetition(seatedRowStart, pose({ ...seatedRowStart, lean: 0, hands: pair(-19, -68, 6) }),
  'pull', stage([{ kind: 'cable', anchor: rowAnchor }], [
    platform(-40, 30, 34, 33), beam([-39, -24, 0], [52, -24, 0], 6),
    beam([46, -3, 0], [50, -23, 0], 8, 33, 'pad'), ...tower(rowAnchor),
  ]));

const rowHands = pair(3, -89, 24);
const invertedRowBase = pose({
  hip: [41, -21, 0], lean: -70, hands: rowHands, ankles: pair(114, -7, 14),
  kneeGuide: pair(0.08, -1, 0.12), elbowGuide: pair(0.45, 0.35, 1), footDirection: pair(0.5, -0.8, 0.1),
});
const invertedRow = repetition(invertedRowBase, pose({ ...invertedRowBase, hip: [47, -38, 0], lean: -54 }),
  'pull', stage([], rack(3, 89, 88), 23));

function pullUp(grip: 'overhand' | 'underhand' | 'assisted'): ExerciseMotion {
  const assisted = grip === 'assisted';
  const width = grip === 'underhand' ? 17 : 30;
  const hands = pair(3, -206, width);
  const setup = pose({
    hip: [-3, -104, 0], lean: 0, hands, ankles: pair(assisted ? -45 : -11, assisted ? -48 : -24, 13),
    elbowGuide: pair(0.35, 0.7, grip === 'underhand' ? 0.65 : 1), kneeGuide: pair(1, 0.15, 0.12),
    footDirection: pair(assisted ? -0.9 : 0.4, 0.65, 0.12),
  });
  return repetition(setup, pose({ ...setup, hip: [assisted ? -2 : -10, -144, 0], lean: -7,
    ankles: pair(assisted ? -48 : -16, assisted ? -88 : -67, 13) }), 'pull',
    stage(assisted ? [{ kind: 'assistPad' }] : [], rack(3, 206, 93), 51));
}

const faceAnchor: Vector = [112, -134, 0];
const faceStart = pose({ hands: pair(56, -130, 9), elbowGuide: pair(-0.4, 0.1, 1) });
const facePull = repetition(faceStart, pose({ ...faceStart, hands: pair(12, -147, 33) }), 'pull',
  stage([{ kind: 'cable', anchor: faceAnchor, split: true }], tower(faceAnchor), 43));

const bandStart = pose({ hands: pair(58, -127, 13), elbowGuide: pair(-0.4, 0.2, 0.8) });
const bandPullApart = sequence([
  step('setup', bandStart), step('extend', pose({ ...bandStart, hands: pair(38, -127, 60) }), 0.68),
  step('hold', pose({ ...bandStart, hands: pair(5, -127, 75) }), 0.62),
  step('return', pose({ ...bandStart, hands: pair(38, -127, 60) }), 0.61), step('return', bandStart, 0.58),
], stage([{ kind: 'band' }], [], 70));

const rearFlyBase = pose({
  hip: [-19, -77, 0], lean: 64, hands: pair(26, -43, 21), elbowGuide: pair(-0.25, 0.55, 0.95),
});
const rearFly = sequence([step('setup', rearFlyBase),
  step('lift', pose({ ...rearFlyBase, hands: pair(27, -56, 59) }), 0.65),
  step('hold', pose({ ...rearFlyBase, hands: pair(17, -88, 73) }), 0.62),
  step('return', pose({ ...rearFlyBase, hands: pair(27, -56, 59) }), 0.61),
  step('return', rearFlyBase, 0.6),
], stage([{ kind: 'dumbbells' }], [], 53));

function shoulderPress(arnold: boolean): ExerciseMotion {
  const open = pose({ ...seated, hands: pair(-2, -119, 40), elbowGuide: pair(-0.25, 0.8, 1) });
  const top = pose({ ...open, hands: pair(-12, -162, 23), elbowGuide: pair(0.1, 0.6, 0.75) });
  const scene = stage([{ kind: 'dumbbells', axis: arnold ? 'forearm' : undefined }], seat, 57);
  const turning = pose({ ...open, hands: pair(15, -113, 15) });
  return arnold ? sequence([step('setup', turning), step('extend', open, 0.68), step('press', top),
    step('lower', open), step('return', turning, 0.7)], scene) : repetition(open, top, 'press', scene);
}

const machineRaiseStart = pose({ ...seated, hands: pair(7, -70, 32), elbowGuide: pair(-0.7, 0.4, 0.85) });
const machineRaise = repetition(machineRaiseStart, pose({ ...machineRaiseStart, hands: pair(9, -97, 63) }),
  'lift', stage([{ kind: 'lever', pivot: [-26, -100, 37], grip: 'elbows' }],
    [...seat, ...tower([-40, -98, -19]), beam([-26, -100, -39], [-26, -100, 39], 6)], 62));

function curl(start: PoseTargets, middle: PoseTargets, high: PoseTargets, scene: ReturnType<typeof stage>): ExerciseMotion {
  return sequence([step('setup', start), step('lift', middle, 0.65), step('hold', high, 0.64),
    step('lower', middle, 0.68), step('return', start, 0.65)], scene);
}

const standingCurl = (grip: 'barbell' | 'hammer' | 'dumbbell') => {
  const width = grip === 'barbell' ? 24 : 27;
  const guide = pair(-0.6, 0.85, 0.18);
  const setup = pose({ hands: pair(8, -79, width), elbowGuide: guide });
  return curl(setup, pose({ ...setup, hands: pair(34, -103, width) }),
    pose({ ...setup, hands: pair(21, -131, width) }),
    stage([grip === 'barbell' ? { kind: 'barbell' } : { kind: 'dumbbells', axis: grip === 'hammer' ? 'forearm' : undefined }], [], 31));
};

const concentrationStart = pose({
  hip: [-17, -54, 0], lean: 40, hands: [[34, -47, -17], [30, -35, 14]],
  ankles: pair(34, -7, 26), elbowGuide: [[-0.7, 0.55, -0.3], [0.2, 1, 0.4]],
});
const concentrationCurl = curl(concentrationStart,
  pose({ ...concentrationStart, hands: [concentrationStart.hands[0], [49, -54, 16]] }),
  pose({ ...concentrationStart, hands: [concentrationStart.hands[0], [38, -76, 17]] }),
  stage([{ kind: 'dumbbells', side: 1 }], [platform(-20, 45, 47, 42)], 36));

const inclineCurlBase = pose({ ...seated, lean: -32, hands: pair(-44, -33, 24), elbowGuide: pair(-1, 0.35, 0.22) });
const inclineCurl = curl(inclineCurlBase, pose({ ...inclineCurlBase, hands: pair(-18, -61, 25) }),
  pose({ ...inclineCurlBase, hands: pair(-27, -91, 25) }),
  stage([{ kind: 'dumbbells' }], bench([-53, -98, 0], [-19, -45, 0], [15, -45, 0]), 26));

const overheadStart = pose({ hands: pair(4, -196, 6), elbowGuide: pair(0.45, -1, 0.22) });
const overheadTriceps = repetition(overheadStart, pose({ ...overheadStart, hands: pair(-17, -161, 6) }), 'lower',
  stage([{ kind: 'dumbbells', side: 1, axis: 'vertical' }], [], 26));

const skullSetup = pose({ ...flySetup, hands: pair(-36, -111, 19), elbowGuide: pair(0.35, -0.8, 0.4) });
const skullCrusher = repetition(skullSetup, pose({ ...skullSetup, hands: pair(-60, -74, 19) }), 'lower',
  stage([{ kind: 'ezBar' }], bench([-67, -42, 0], [15, -42, 0], [40, -42, 0])));

const barbellRowStart = pose({
  hip: [-19, -77, 0], lean: 68, hands: pair(27, -33, 24),
  elbowGuide: pair(-1, 0.12, 0.38),
});
const barbellRow = repetition(barbellRowStart, pose({ ...barbellRowStart, hands: pair(8, -65, 24) }),
  'pull', stage([{ kind: 'barbell' }], [], 26));

const pulldownAnchor: Vector = [14, -191, 0];
const pulldownStart = pose({
  ...seated, lean: -7, hands: pair(2, -155, 33), elbowGuide: pair(0.24, 0.65, 1),
});
const pulldown = repetition(pulldownStart, pose({ ...pulldownStart, hands: pair(3, -114, 33) }), 'pull',
  stage([{ kind: 'cable', anchor: pulldownAnchor }], [
    platform(-20, 46, 37, 39),
    beam([5, -56, -22], [5, -56, 22], 8, 11, 'pad'),
    beam([7, -56, -22], [19, -14, -22], 5),
    beam([54, -3, 0], [54, -192, 0], 8),
    beam([14, -191, 0], [54, -191, 0], 5),
    beam([54, -14, 0], [54, -66, 0], 15, 24, 'load'),
    beam([-39, -3, 0], [69, -3, 0], 6, 32),
  ], 51));

const overheadBarStart = pose({ hands: pair(12, -139, 25), elbowGuide: pair(0.25, 0.85, 0.65) });
const overheadBarMid = pose({ ...overheadBarStart, hands: pair(22, -164, 25) });
const overheadBarTop = pose({ ...overheadBarStart, hands: pair(0, -196, 25) });
const overheadBar = sequence([
  step('setup', overheadBarStart), step('press', overheadBarMid, 0.55), step('extend', overheadBarTop, 0.62),
  step('lower', overheadBarMid, 0.62), step('return', overheadBarStart, 0.57),
], stage([{ kind: 'barbell' }], [], 52));

const pushdownAnchor: Vector = [58, -172, 0];
const pushdownStart = pose({
  hip: [-7, -85, 0], lean: 9, hands: pair(29, -106, 13), elbowGuide: pair(-0.25, 1, 0.25),
});
const pushdown = repetition(pushdownStart, pose({
  ...pushdownStart, hands: pair(17, -77, 13), elbowGuide: pair(-1, 0.15, 0.32),
}), 'press', stage([{ kind: 'cable', anchor: pushdownAnchor }], tower(pushdownAnchor), 34));

const floorPushUpStart = pose({
  hip: [-18, -48, 0], lean: 81, hands: pair(33, -5, 22), ankles: pair(-89, -13, 14),
  kneeGuide: pair(0, 0.1, 0.1), elbowGuide: pair(-0.95, 0.18, 0.48), footDirection: pair(0.54, 0.82, 0.08),
});
const floorPushUp = repetition(floorPushUpStart, pose({ ...floorPushUpStart, hip: [-16, -24, 0], lean: 86 }),
  'lower', stage([], [], 22));

const lateralStart = pose({ hands: pair(6, -80, 26), elbowGuide: pair(-0.25, 0.4, 1) });
const lateralMiddle = pose({ ...lateralStart, hands: pair(8, -100, 57) });
const lateralTop = pose({ ...lateralStart, hands: pair(11, -135, 75) });
const lateralRaise = sequence([
  step('setup', lateralStart), step('lift', lateralMiddle, 0.57), step('hold', lateralTop, 0.67),
  step('lower', lateralMiddle, 0.69), step('return', lateralStart, 0.6),
], stage([{ kind: 'dumbbells' }], [], 68));

export const upperBody = {
  bench: withInstructions('bench', benchPress('barbell')),
  row: withInstructions('row', barbellRow),
  pulldown: withInstructions('pulldown', pulldown),
  shoulder: withInstructions('shoulder', overheadBar, [0, null, 1, null, 2]),
  curl: withInstructions('curl', standingCurl('dumbbell'), [0, null, 1, null, 2]),
  triceps: withInstructions('triceps', pushdown),
  pullup: withInstructions('pullup', pullUp('overhand')),
  pushup: withInstructions('pushup', floorPushUp),
  lateralraise: withInstructions('lateralraise', lateralRaise, [0, null, 1, null, 2]),
  'dumbbell-chest-press': benchPress('dumbbells'),
  'incline-dumbbell-press': benchPress('dumbbells', true),
  'incline-bench-press': benchPress('barbell', true),
  'close-grip-bench-press': benchPress('barbell', false, false, true),
  'dumbbell-floor-press': benchPress('dumbbells', false, true),
  'chest-press-machine': chestPress,
  'dumbbell-fly': chestFly,
  'pec-deck': pecDeck,
  'incline-push-up': pushUp('incline'),
  'decline-push-up': pushUp('decline'),
  'knee-push-up': pushUp('knees'),
  'pike-push-up': pushUp('pike'),
  dips,
  'bench-dip': benchDip,
  'dumbbell-row': oneArmRow,
  'chest-supported-dumbbell-row': supportedRow,
  'seated-cable-row': cableRow,
  'inverted-row': invertedRow,
  'chin-up': pullUp('underhand'),
  'assisted-pull-up': pullUp('assisted'),
  'face-pulls': facePull,
  'band-pull-apart': bandPullApart,
  'rear-delt-fly': rearFly,
  'arnold-press': shoulderPress(true),
  'dumbbell-shoulder-press': shoulderPress(false),
  'machine-lateral-raise': machineRaise,
  'barbell-curl': standingCurl('barbell'),
  'hammer-curls': standingCurl('hammer'),
  'concentration-curl': concentrationCurl,
  'incline-dumbbell-curl': inclineCurl,
  'overhead-triceps-extension': overheadTriceps,
  'skull-crushers': skullCrusher,
} satisfies Record<string, ExerciseMotion>;
