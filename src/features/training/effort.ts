// A reported effort score, never an automatically inferred training target.
export function validRpe(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 1 && value <= 10 && Number.isInteger(value * 2);
}

export const rpeReference = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4961270/';
