import { cardio } from './cardio';
import { coreAndConditioning } from './coreAndConditioning';
import { lowerBody } from './lowerBody';
import type { ExerciseMotion } from './sequence';
import { upperBody } from './upperBody';

const catalog: Readonly<Record<string, ExerciseMotion>> = { ...lowerBody, ...upperBody, ...coreAndConditioning, ...cardio };

export function exerciseMotion(id: string): ExerciseMotion | undefined {
  const name = id.slice('builtin:'.length);
  return id.startsWith('builtin:') && Object.hasOwn(catalog, name) ? catalog[name] : undefined;
}
