import type { BrewMethod } from './ratio.ts'
import { assertPositive } from './validate.ts'

/**
 * Rough estimate of caffeine extracted per gram of ground coffee, by method.
 * Real values vary with bean, grind, temperature and time (roughly 8-12 mg/g),
 * so anything derived from this is an estimate, not a measurement.
 */
export const CAFFEINE_MG_PER_GRAM: Record<BrewMethod, number> = {
  'pour-over': 10,
  'french-press': 11,
  espresso: 12,
  'cold-brew': 9,
}

export function estimateCaffeineMg(doseGrams: number, method: BrewMethod): number {
  assertPositive(doseGrams, 'Coffee dose')
  return doseGrams * CAFFEINE_MG_PER_GRAM[method]
}
