import { assertPositive, assertWholeNumber } from './validate.ts'

/** A single shot's dose. Editable in the UI; doubles are usually about twice this. */
export const DEFAULT_GRAMS_PER_SHOT = 9

/** Grams of coffee for a number of shots. */
export function espressoCoffee(shots: number, gramsPerShot: number): number {
  assertWholeNumber(shots, 'Shots')
  assertPositive(gramsPerShot, 'Coffee per shot')
  return shots * gramsPerShot
}
