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

/** Water grams per 1 gram of coffee (the "16" in 1:16). */
export const BREW_PRESETS: Record<BrewMethod, number> = {
  'pour-over': 16,
  'french-press': 15,
  espresso: 2,
  'cold-brew': 8,
}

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
