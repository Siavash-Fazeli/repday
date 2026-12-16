import type { ImageRequireSource } from 'react-native';

export type IllustrationPhase = 'start' | 'mid' | 'end' | 'hold';
export interface ExerciseIllustration {
  thumbnail: ImageRequireSource;
  frames: readonly { phase: IllustrationPhase; source: ImageRequireSource }[];
}

const illustrations: Readonly<Record<string, ExerciseIllustration>> = {
  'builtin:goblet-squat': {
    thumbnail: require('../../../assets/exercises/goblet-squat/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/goblet-squat/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/goblet-squat/end.jpg') },
    ],
  },
  'builtin:kettlebell-goblet-squat': {
    thumbnail: require('../../../assets/exercises/kettlebell-goblet-squat/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/kettlebell-goblet-squat/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/kettlebell-goblet-squat/end.jpg') },
    ],
  },
  'builtin:front-squat': {
    thumbnail: require('../../../assets/exercises/front-squat/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/front-squat/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/front-squat/end.jpg') },
    ],
  },
  'builtin:dumbbell-squat': {
    thumbnail: require('../../../assets/exercises/dumbbell-squat/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/dumbbell-squat/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/dumbbell-squat/end.jpg') },
    ],
  },
  'builtin:bulgarian-split-squat': {
    thumbnail: require('../../../assets/exercises/bulgarian-split-squat/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/bulgarian-split-squat/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/bulgarian-split-squat/end.jpg') },
    ],
  },
  'builtin:reverse-lunge': {
    thumbnail: require('../../../assets/exercises/reverse-lunge/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/reverse-lunge/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/reverse-lunge/end.jpg') },
    ],
  },
  'builtin:dumbbell-reverse-lunge': {
    thumbnail: require('../../../assets/exercises/dumbbell-reverse-lunge/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/dumbbell-reverse-lunge/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/dumbbell-reverse-lunge/end.jpg') },
    ],
  },
  'builtin:lateral-lunge': {
    thumbnail: require('../../../assets/exercises/lateral-lunge/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/lateral-lunge/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/lateral-lunge/end.jpg') },
    ],
  },
  'builtin:step-ups': {
    thumbnail: require('../../../assets/exercises/step-ups/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/step-ups/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/step-ups/end.jpg') },
    ],
  },
  'builtin:romanian-deadlift': {
    thumbnail: require('../../../assets/exercises/romanian-deadlift/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/romanian-deadlift/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/romanian-deadlift/end.jpg') },
    ],
  },
  'builtin:dumbbell-romanian-deadlift': {
    thumbnail: require('../../../assets/exercises/dumbbell-romanian-deadlift/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/dumbbell-romanian-deadlift/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/dumbbell-romanian-deadlift/end.jpg') },
    ],
  },
  'builtin:single-leg-romanian-deadlift': {
    thumbnail: require('../../../assets/exercises/single-leg-romanian-deadlift/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/single-leg-romanian-deadlift/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/single-leg-romanian-deadlift/end.jpg') },
    ],
  },
  'builtin:kettlebell-deadlift': {
    thumbnail: require('../../../assets/exercises/kettlebell-deadlift/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/kettlebell-deadlift/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/kettlebell-deadlift/end.jpg') },
    ],
  },
  'builtin:sumo-deadlift': {
    thumbnail: require('../../../assets/exercises/sumo-deadlift/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/sumo-deadlift/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/sumo-deadlift/end.jpg') },
    ],
  },
  'builtin:good-morning': {
    thumbnail: require('../../../assets/exercises/good-morning/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/good-morning/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/good-morning/end.jpg') },
    ],
  },
  'builtin:hip-thrusts': {
    thumbnail: require('../../../assets/exercises/hip-thrusts/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/hip-thrusts/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/hip-thrusts/end.jpg') },
    ],
  },
  'builtin:single-leg-glute-bridge': {
    thumbnail: require('../../../assets/exercises/single-leg-glute-bridge/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/single-leg-glute-bridge/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/single-leg-glute-bridge/end.jpg') },
    ],
  },
  'builtin:leg-extension': {
    thumbnail: require('../../../assets/exercises/leg-extension/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/leg-extension/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/leg-extension/end.jpg') },
    ],
  },
  'builtin:leg-curl': {
    thumbnail: require('../../../assets/exercises/leg-curl/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/leg-curl/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/leg-curl/end.jpg') },
    ],
  },
  'builtin:seated-leg-curl': {
    thumbnail: require('../../../assets/exercises/seated-leg-curl/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/seated-leg-curl/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/seated-leg-curl/end.jpg') },
    ],
  },
  'builtin:hip-abduction-machine': {
    thumbnail: require('../../../assets/exercises/hip-abduction-machine/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/hip-abduction-machine/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/hip-abduction-machine/end.jpg') },
    ],
  },
  'builtin:band-lateral-walk': {
    thumbnail: require('../../../assets/exercises/band-lateral-walk/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/band-lateral-walk/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/band-lateral-walk/end.jpg') },
    ],
  },
  'builtin:back-extensions': {
    thumbnail: require('../../../assets/exercises/back-extensions/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/back-extensions/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/back-extensions/end.jpg') },
    ],
  },
  'builtin:box-jump': {
    thumbnail: require('../../../assets/exercises/box-jump/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/box-jump/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/box-jump/end.jpg') },
    ],
  },
  'builtin:dumbbell-chest-press': {
    thumbnail: require('../../../assets/exercises/dumbbell-chest-press/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/dumbbell-chest-press/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/dumbbell-chest-press/end.jpg') },
    ],
  },
  'builtin:incline-dumbbell-press': {
    thumbnail: require('../../../assets/exercises/incline-dumbbell-press/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/incline-dumbbell-press/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/incline-dumbbell-press/end.jpg') },
    ],
  },
  'builtin:incline-bench-press': {
    thumbnail: require('../../../assets/exercises/incline-bench-press/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/incline-bench-press/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/incline-bench-press/end.jpg') },
    ],
  },
  'builtin:close-grip-bench-press': {
    thumbnail: require('../../../assets/exercises/close-grip-bench-press/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/close-grip-bench-press/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/close-grip-bench-press/end.jpg') },
    ],
  },
  'builtin:dumbbell-floor-press': {
    thumbnail: require('../../../assets/exercises/dumbbell-floor-press/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/dumbbell-floor-press/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/dumbbell-floor-press/end.jpg') },
    ],
  },
  'builtin:chest-press-machine': {
    thumbnail: require('../../../assets/exercises/chest-press-machine/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/chest-press-machine/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/chest-press-machine/end.jpg') },
    ],
  },
  'builtin:dumbbell-fly': {
    thumbnail: require('../../../assets/exercises/dumbbell-fly/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/dumbbell-fly/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/dumbbell-fly/end.jpg') },
    ],
  },
  'builtin:pec-deck': {
    thumbnail: require('../../../assets/exercises/pec-deck/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/pec-deck/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/pec-deck/end.jpg') },
    ],
  },
  'builtin:incline-push-up': {
    thumbnail: require('../../../assets/exercises/incline-push-up/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/incline-push-up/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/incline-push-up/end.jpg') },
    ],
  },
  'builtin:decline-push-up': {
    thumbnail: require('../../../assets/exercises/decline-push-up/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/decline-push-up/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/decline-push-up/end.jpg') },
    ],
  },
  'builtin:knee-push-up': {
    thumbnail: require('../../../assets/exercises/knee-push-up/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/knee-push-up/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/knee-push-up/end.jpg') },
    ],
  },
  'builtin:pike-push-up': {
    thumbnail: require('../../../assets/exercises/pike-push-up/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/pike-push-up/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/pike-push-up/end.jpg') },
    ],
  },
  'builtin:dips': {
    thumbnail: require('../../../assets/exercises/dips/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/dips/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/dips/end.jpg') },
    ],
  },
  'builtin:bench-dip': {
    thumbnail: require('../../../assets/exercises/bench-dip/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/bench-dip/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/bench-dip/end.jpg') },
    ],
  },
  'builtin:dumbbell-row': {
    thumbnail: require('../../../assets/exercises/dumbbell-row/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/dumbbell-row/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/dumbbell-row/end.jpg') },
    ],
  },
  'builtin:chest-supported-dumbbell-row': {
    thumbnail: require('../../../assets/exercises/chest-supported-dumbbell-row/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/chest-supported-dumbbell-row/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/chest-supported-dumbbell-row/end.jpg') },
    ],
  },
  'builtin:seated-cable-row': {
    thumbnail: require('../../../assets/exercises/seated-cable-row/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/seated-cable-row/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/seated-cable-row/end.jpg') },
    ],
  },
  'builtin:inverted-row': {
    thumbnail: require('../../../assets/exercises/inverted-row/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/inverted-row/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/inverted-row/end.jpg') },
    ],
  },
  'builtin:chin-up': {
    thumbnail: require('../../../assets/exercises/chin-up/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/chin-up/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/chin-up/end.jpg') },
    ],
  },
  'builtin:assisted-pull-up': {
    thumbnail: require('../../../assets/exercises/assisted-pull-up/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/assisted-pull-up/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/assisted-pull-up/end.jpg') },
    ],
  },
  'builtin:face-pulls': {
    thumbnail: require('../../../assets/exercises/face-pulls/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/face-pulls/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/face-pulls/end.jpg') },
    ],
  },
  'builtin:band-pull-apart': {
    thumbnail: require('../../../assets/exercises/band-pull-apart/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/band-pull-apart/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/band-pull-apart/end.jpg') },
    ],
  },
  'builtin:rear-delt-fly': {
    thumbnail: require('../../../assets/exercises/rear-delt-fly/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/rear-delt-fly/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/rear-delt-fly/end.jpg') },
    ],
  },
  'builtin:arnold-press': {
    thumbnail: require('../../../assets/exercises/arnold-press/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/arnold-press/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/arnold-press/end.jpg') },
    ],
  },
  'builtin:dumbbell-shoulder-press': {
    thumbnail: require('../../../assets/exercises/dumbbell-shoulder-press/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/dumbbell-shoulder-press/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/dumbbell-shoulder-press/end.jpg') },
    ],
  },
  'builtin:machine-lateral-raise': {
    thumbnail: require('../../../assets/exercises/machine-lateral-raise/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/machine-lateral-raise/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/machine-lateral-raise/end.jpg') },
    ],
  },
  'builtin:barbell-curl': {
    thumbnail: require('../../../assets/exercises/barbell-curl/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/barbell-curl/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/barbell-curl/end.jpg') },
    ],
  },
  'builtin:hammer-curls': {
    thumbnail: require('../../../assets/exercises/hammer-curls/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/hammer-curls/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/hammer-curls/end.jpg') },
    ],
  },
  'builtin:concentration-curl': {
    thumbnail: require('../../../assets/exercises/concentration-curl/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/concentration-curl/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/concentration-curl/end.jpg') },
    ],
  },
  'builtin:incline-dumbbell-curl': {
    thumbnail: require('../../../assets/exercises/incline-dumbbell-curl/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/incline-dumbbell-curl/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/incline-dumbbell-curl/end.jpg') },
    ],
  },
  'builtin:overhead-triceps-extension': {
    thumbnail: require('../../../assets/exercises/overhead-triceps-extension/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/overhead-triceps-extension/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/overhead-triceps-extension/end.jpg') },
    ],
  },
  'builtin:skull-crushers': {
    thumbnail: require('../../../assets/exercises/skull-crushers/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/skull-crushers/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/skull-crushers/end.jpg') },
    ],
  },
  'builtin:plank': {
    thumbnail: require('../../../assets/exercises/plank/thumbnail.jpg'),
    frames: [
      { phase: 'hold', source: require('../../../assets/exercises/plank/hold.jpg') },
    ],
  },
  'builtin:side-plank': {
    thumbnail: require('../../../assets/exercises/side-plank/thumbnail.jpg'),
    frames: [
      { phase: 'hold', source: require('../../../assets/exercises/side-plank/hold.jpg') },
    ],
  },
  'builtin:bird-dog': {
    thumbnail: require('../../../assets/exercises/bird-dog/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/bird-dog/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/bird-dog/end.jpg') },
    ],
  },
  'builtin:dead-bug': {
    thumbnail: require('../../../assets/exercises/dead-bug/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/dead-bug/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/dead-bug/end.jpg') },
    ],
  },
  'builtin:bicycle-crunch': {
    thumbnail: require('../../../assets/exercises/bicycle-crunch/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/bicycle-crunch/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/bicycle-crunch/end.jpg') },
    ],
  },
  'builtin:reverse-crunch': {
    thumbnail: require('../../../assets/exercises/reverse-crunch/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/reverse-crunch/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/reverse-crunch/end.jpg') },
    ],
  },
  'builtin:crunches': {
    thumbnail: require('../../../assets/exercises/crunches/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/crunches/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/crunches/end.jpg') },
    ],
  },
  'builtin:plank-shoulder-tap': {
    thumbnail: require('../../../assets/exercises/plank-shoulder-tap/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/plank-shoulder-tap/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/plank-shoulder-tap/end.jpg') },
    ],
  },
  'builtin:pallof-press': {
    thumbnail: require('../../../assets/exercises/pallof-press/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/pallof-press/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/pallof-press/end.jpg') },
    ],
  },
  'builtin:ab-wheel-rollout': {
    thumbnail: require('../../../assets/exercises/ab-wheel-rollout/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/ab-wheel-rollout/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/ab-wheel-rollout/end.jpg') },
    ],
  },
  'builtin:hanging-knee-raise': {
    thumbnail: require('../../../assets/exercises/hanging-knee-raise/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/hanging-knee-raise/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/hanging-knee-raise/end.jpg') },
    ],
  },
  'builtin:cable-crunch': {
    thumbnail: require('../../../assets/exercises/cable-crunch/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/cable-crunch/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/cable-crunch/end.jpg') },
    ],
  },
  'builtin:kettlebell-swing': {
    thumbnail: require('../../../assets/exercises/kettlebell-swing/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/kettlebell-swing/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/kettlebell-swing/end.jpg') },
    ],
  },
  'builtin:farmers-walk': {
    thumbnail: require('../../../assets/exercises/farmers-walk/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/farmers-walk/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/farmers-walk/end.jpg') },
    ],
  },
  'builtin:jumping-jacks': {
    thumbnail: require('../../../assets/exercises/jumping-jacks/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/jumping-jacks/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/jumping-jacks/end.jpg') },
    ],
  },
  'builtin:mountain-climbers': {
    thumbnail: require('../../../assets/exercises/mountain-climbers/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/mountain-climbers/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/mountain-climbers/end.jpg') },
    ],
  },
  'builtin:burpees': {
    thumbnail: require('../../../assets/exercises/burpees/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/burpees/start.jpg') },
      { phase: 'mid', source: require('../../../assets/exercises/burpees/mid.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/burpees/end.jpg') },
    ],
  },
  'builtin:jump-squat': {
    thumbnail: require('../../../assets/exercises/jump-squat/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/jump-squat/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/jump-squat/end.jpg') },
    ],
  },
  'builtin:jump-rope': {
    thumbnail: require('../../../assets/exercises/jump-rope/thumbnail.jpg'),
    frames: [
      { phase: 'start', source: require('../../../assets/exercises/jump-rope/start.jpg') },
      { phase: 'end', source: require('../../../assets/exercises/jump-rope/end.jpg') },
    ],
  },
};

export function exerciseIllustration(id: string): ExerciseIllustration | undefined {
  return Object.hasOwn(illustrations, id) ? illustrations[id] : undefined;
}
