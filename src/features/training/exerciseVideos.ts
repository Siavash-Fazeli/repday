import { expandedExercise } from './expandedExercises';

export interface ExerciseVideo { provider: string; url: string }

const mayo = 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/';
const nasm = 'https://www.nasm.org/resource-center/exercise-library/';
const fitbe = 'https://workouts.fitbe.io/exercises/';

const videos: Readonly<Record<string, ExerciseVideo>> = {
  squat: { provider: 'Fitbe', url: `${fitbe}bodyweight-squat` },
  bench: { provider: 'NASM', url: `${nasm}barbell-bench-press` },
  deadlift: { provider: 'NASM', url: `${nasm}barbell-deadlift` },
  row: { provider: 'Fitbe', url: `${fitbe}barbell-row` },
  pulldown: { provider: 'Mayo Clinic', url: `${mayo}lat-pull-down/vid-20084683` },
  shoulder: { provider: 'PureGym', url: 'https://www.youtube.com/watch?v=Y0Bxr57uPbk' },
  legpress: { provider: 'Mayo Clinic', url: `${mayo}leg-press/vid-20084684` },
  curl: { provider: 'Mayo Clinic', url: `${mayo}biceps-curl/vid-20084675` },
  triceps: { provider: 'PureGym', url: 'https://www.youtube.com/watch?v=LXkCrxn3caQ' },
  lunge: { provider: 'Mayo Clinic', url: `${mayo}lunge/vid-20084662` },
  pullup: { provider: 'NASM', url: `${nasm}pull-up` },
  pushup: { provider: 'NASM', url: `${nasm}push-up` },
  bridge: { provider: 'NASM', url: `${nasm}floor-bridge` },
  lateralraise: { provider: 'Fitbe', url: `${fitbe}dumbbell-lateral-raise` },
  calfraise: { provider: 'Mayo Clinic', url: `${mayo}calf-raise/vid-20084681` },
  run: { provider: 'Global Triathlon Network', url: 'https://www.youtube.com/watch?v=_kGESn8ArrU' },
  walk: { provider: 'Pedometer.com', url: 'https://pedometer.com/pedometer-com-certified-accurate-pedometers-and-support-to-start-walking-to-wellness/tips-correct-way-walk/' },
  bike: { provider: 'Les Mills', url: 'https://www.youtube.com/watch?v=bK9ZwzDDrM0' },
  rowing: { provider: 'Concept2', url: 'https://www.concept2.com/training/rowing-technique' },
  elliptical: { provider: 'Planet Fitness', url: 'https://www.youtube.com/watch?v=sHMemwz_HPU' },
  swim: { provider: 'Swim England', url: 'https://www.swimming.org/justswim/tips-for-getting-front-crawl-right/' },
};

export function exerciseVideo(id: string): ExerciseVideo | null {
  if (!id.startsWith('builtin:')) return null;
  const key = id.slice(8);
  return Object.hasOwn(videos, key) ? videos[key]! : expandedExercise(id)?.video ?? null;
}
