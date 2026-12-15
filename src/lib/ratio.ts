import { assertPositive } from './validate.ts'

export type BrewMethod = 'pour-over' | 'french-press' | 'espresso' | 'cold-brew'

export const BREW_METHODS: readonly BrewMethod[] = [
  'pour-over',
  'french-press',
  'espresso',
  'cold-brew',
]

export const BREW_LABELS: Record<BrewMethod, string> = {
  'pour-over': 'Pour-over',
  'french-press': 'French press',
  espresso: 'Espresso',
  'cold-brew': 'Cold brew',
}

/** Water grams per 1 gram of coffee (the "16" in 1:16). Espresso is planned by shots instead of a ratio. */
export const BREW_PRESETS: Record<BrewMethod, number> = {
  'pour-over': 16,
  'french-press': 15,
  espresso: 2,
  'cold-brew': 8,
}

/** Espresso is planned by shot count and dose per shot, not by a water ratio. */
export function usesShots(method: BrewMethod): boolean {
  return method === 'espresso'
}

/**
 * Estimated water each gram of ground coffee holds on to, so it never reaches the cup.
 * A rough rule of thumb; real values vary with grind, roast and method.
 */
export const ABSORPTION_G_PER_G = 2

/** Millilitres of water for a coffee dose, given water-to-coffee ratio. Water is taken as 1 g = 1 ml. */
export function waterFromCoffee(coffeeGrams: number, ratio: number): number {
  assertPositive(coffeeGrams, 'Coffee dose')
  assertPositive(ratio, 'Ratio')
  return coffeeGrams * ratio
}

/** Grams of coffee needed for a water volume (ml), given water-to-coffee ratio. */
export function coffeeFromWater(waterMl: number, ratio: number): number {
  assertPositive(waterMl, 'Water')
  assertPositive(ratio, 'Ratio')
  return waterMl / ratio
}

/** A water-in ratio must leave some liquid out, so it has to be above the absorption. */
export function assertBrewable(ratio: number): void {
  assertPositive(ratio, 'Ratio')
  if (ratio <= ABSORPTION_G_PER_G) {
    throw new RangeError(`Ratio must be above ${ABSORPTION_G_PER_G}, the water each gram of coffee absorbs`)
  }
}
