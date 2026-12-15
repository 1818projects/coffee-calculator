import { ABSORPTION_G_PER_G, assertBrewable } from './ratio.ts'
import { assertNonNegative, assertPositive } from './validate.ts'

/** What a number counts: the water poured in, or the liquid that ends up in the container (after absorption). */
export type Basis = 'in' | 'out'

export interface Bases {
  /** What the ratio counts per 1 part coffee. */
  ratio: Basis
  /** What the yield amount counts. */
  yield: Basis
}

/** Water-in ratio and liquid-out yield: the default, and how cafes usually quote a ratio but a drink is measured. */
export const DEFAULT_BASES: Bases = { ratio: 'in', yield: 'out' }

/** A brew is pinned down by any two of these; the third follows. Ratio and yield are in their `Bases`. */
export interface BrewTriple {
  /** Parts per 1 part coffee (the 16 in 1:16), counted as `bases.ratio`. */
  ratio: number
  /** The yield in ml, counted as `bases.yield`. */
  yieldMl: number
  /** Grams of coffee. */
  coffee: number
}

export type BrewVariable = keyof BrewTriple

export interface BrewResult extends BrewTriple {
  /** Water poured in, ml (1 g of water is 1 ml). */
  waterMl: number
  /** Liquid in the container after absorption, ml. */
  outMl: number
  /** The ratio counted as water in, however it was entered. */
  waterRatio: number
}

/** A ratio counted as `basis`, as water poured in per 1 part coffee. */
export const toWaterRatio = (ratio: number, basis: Basis): number => (basis === 'in' ? ratio : ratio + ABSORPTION_G_PER_G)

/** A water-in ratio, counted as `basis`. */
export const fromWaterRatio = (waterRatio: number, basis: Basis): number =>
  basis === 'in' ? waterRatio : waterRatio - ABSORPTION_G_PER_G

/**
 * Fills in `derive` from the other two values; whatever `input` holds for `derive` is ignored.
 * Water in is ratio x coffee; liquid out is that minus ABSORPTION_G_PER_G x coffee.
 */
export function completeBrew(derive: BrewVariable, input: BrewTriple, bases: Bases = DEFAULT_BASES): BrewResult {
  let waterRatio = derive === 'ratio' ? NaN : toWaterRatio(input.ratio, bases.ratio)
  let coffee = input.coffee
  if (derive !== 'ratio') assertBrewable(waterRatio)
  switch (derive) {
    case 'coffee':
      assertPositive(input.yieldMl, 'Yield')
      coffee = input.yieldMl / (bases.yield === 'out' ? waterRatio - ABSORPTION_G_PER_G : waterRatio)
      break
    case 'yieldMl':
      assertPositive(input.coffee, 'Coffee dose')
      break
    case 'ratio':
      assertPositive(input.yieldMl, 'Yield')
      assertPositive(input.coffee, 'Coffee dose')
      waterRatio = input.yieldMl / input.coffee + (bases.yield === 'out' ? ABSORPTION_G_PER_G : 0)
      assertBrewable(waterRatio)
      break
  }
  const waterMl = waterRatio * coffee
  const outMl = waterMl - ABSORPTION_G_PER_G * coffee
  return {
    coffee,
    ratio: fromWaterRatio(waterRatio, bases.ratio),
    yieldMl: bases.yield === 'out' ? outMl : waterMl,
    waterMl,
    outMl,
    waterRatio,
  }
}

export interface Serve {
  /** Concentrate in one drink, ml. */
  concentrateMl: number
  /** Dilution water in one drink, ml. */
  waterMl: number
  /** How many drinks the whole concentrate batch makes. */
  drinks: number
}

/**
 * One finished drink of `drinkMl` made from concentrate diluted with `dilution` parts of water to
 * 1 part concentrate, and how many such drinks a `batchConcentrateMl` batch makes.
 */
export function serveDrink(drinkMl: number, dilution: number, batchConcentrateMl: number): Serve {
  assertPositive(drinkMl, 'Drink size')
  assertNonNegative(dilution, 'Dilution')
  assertPositive(batchConcentrateMl, 'Concentrate')
  const concentrateMl = drinkMl / (1 + dilution)
  return { concentrateMl, waterMl: drinkMl - concentrateMl, drinks: batchConcentrateMl / concentrateMl }
}
