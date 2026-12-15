import type { BrewMethod } from './ratio.ts'
import { usesShots } from './ratio.ts'
import { assertPositive } from './validate.ts'

/** One step of adding water: how much to add now and the total added so far (both ml). */
export type Stage = {
  label: string
  addMl: number
  totalMl: number
}

/** Bloom water per gram of coffee. A common pour-over starting point, not a rule. */
export const BLOOM_ML_PER_G = 2

/** Equal pours after the bloom. */
export const POUR_COUNT = 3

/** A bloom, then the rest of the water in equal pours. */
export function pourOverStages(coffeeGrams: number, waterMl: number): Stage[] {
  assertPositive(coffeeGrams, 'Coffee dose')
  assertPositive(waterMl, 'Water')
  const bloom = coffeeGrams * BLOOM_ML_PER_G
  if (waterMl <= bloom) {
    throw new RangeError('Ratio is too low to leave water for the pours after the bloom')
  }
  const pour = (waterMl - bloom) / POUR_COUNT
  const stages: Stage[] = [{ label: 'Bloom', addMl: bloom, totalMl: bloom }]
  for (let i = 1; i <= POUR_COUNT; i++) {
    stages.push({ label: `Pour ${i}`, addMl: pour, totalMl: i === POUR_COUNT ? waterMl : bloom + pour * i })
  }
  return stages
}

/** All the water at once. */
export function singleStage(waterMl: number): Stage[] {
  assertPositive(waterMl, 'Water')
  return [{ label: 'Add water', addMl: waterMl, totalMl: waterMl }]
}

/** The water stages for a method. Espresso (shots) and cold brew (concentrate, then serve) have none. */
export function stagesFor(method: BrewMethod, coffeeGrams: number, waterMl: number): Stage[] {
  if (usesShots(method) || method === 'cold-brew') return []
  if (method === 'pour-over') return pourOverStages(coffeeGrams, waterMl)
  return singleStage(waterMl)
}
