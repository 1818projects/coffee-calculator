import type { BrewMethod } from './ratio.ts'
import { assertPositive } from './validate.ts'

/**
 * Rough estimate of caffeine extracted per gram of ground coffee, by method.
 *
 * No per-gram reference was found, so these are calibrated to commonly cited per-serving figures:
 * about 95 mg in an 8 oz (240 ml) drip cup made from roughly 15 g of coffee, and about 63 to 75 mg
 * in a 1 oz single shot made from roughly 9 g. Real values vary with bean, roast, grind and
 * extraction, so anything derived from this is an estimate, not a measurement.
 */
export const CAFFEINE_MG_PER_GRAM: Record<BrewMethod, number> = {
  'pour-over': 6.5,
  'french-press': 7,
  espresso: 7.5,
  'cold-brew': 6,
}

export function estimateCaffeineMg(doseGrams: number, method: BrewMethod): number {
  assertPositive(doseGrams, 'Coffee dose')
  return doseGrams * CAFFEINE_MG_PER_GRAM[method]
}
