import { assertPositive } from './validate.ts'

export function costPerGram(bagPrice: number, bagGrams: number): number {
  assertPositive(bagPrice, 'Bag price')
  assertPositive(bagGrams, 'Bag weight')
  return bagPrice / bagGrams
}

export function costPerCup(bagPrice: number, bagGrams: number, doseGrams: number): number {
  assertPositive(doseGrams, 'Coffee dose')
  return costPerGram(bagPrice, bagGrams) * doseGrams
}

/** Cost over a 30-day month. */
export function monthlyCost(
  bagPrice: number,
  bagGrams: number,
  doseGrams: number,
  cupsPerDay: number,
): number {
  assertPositive(cupsPerDay, 'Cups per day')
  return costPerCup(bagPrice, bagGrams, doseGrams) * cupsPerDay * 30
}

export function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100
}
