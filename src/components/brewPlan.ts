import { completeBrew, fromWaterRatio, serveDrink } from '../lib/brew.ts'
import type { Bases, BrewVariable, Serve } from '../lib/brew.ts'
import { espressoCoffee } from '../lib/espresso.ts'
import { usesShots } from '../lib/ratio.ts'
import type { BrewMethod } from '../lib/ratio.ts'
import { stagesFor } from '../lib/stages.ts'
import type { Stage } from '../lib/stages.ts'
import { fromGrams, fromMl, toGrams, toMl } from '../lib/units.ts'
import type { CoffeeUnit, VolumeUnit } from '../lib/units.ts'
import { attempt, fmt, toNumber } from './format.ts'
import type { Outcome } from './format.ts'

/**
 * A numeric field: the text shown, and the exact value behind it (in ml, grams or ratio parts) when
 * the text is a valid positive number. Keeping the exact value means switching units or bases
 * converts the real number, never the rounded text, so nothing drifts.
 */
export interface Amount {
  text: string
  exact: number | null
}

/** The three values that pin down a brew. The two edited most recently are inputs; the third is calculated. */
export type Driver = BrewVariable

/** How the ratio is written: 1 part coffee to x water, or x water to 1 part coffee. The number is the same. */
export type RatioOrder = 'coffee-water' | 'water-coffee'

export interface Fields {
  method: BrewMethod
  unit: VolumeUnit
  coffeeUnit: CoffeeUnit
  bases: Bases
  ratioOrder: RatioOrder
  /** In the current `bases.ratio`: parts per 1 part coffee. */
  ratio: Amount
  /** Exact grams. */
  coffee: Amount
  /** Exact ml, counted as `bases.yield`. Cold brew: the concentrate. */
  yieldVol: Amount
  /** Cold brew: water per 1 part concentrate when serving. */
  dilution: string
  /** Cold brew: the size of one finished drink, exact ml. */
  drinkVol: Amount
  shots: string
  shotDose: string
  /** Most recently edited first. The last one is calculated. */
  order: Driver[]
}

export interface BrewSolved {
  kind: 'brew'
  /** Grams. */
  coffee: number
  /** Water to pour, ml (1 g of water is 1 ml). */
  waterMl: number
  /** Liquid in the container after absorption, ml. */
  outMl: number
  /** Ratio counted as water in. */
  waterRatio: number
  /** The ratio as the person reads it: counted as `bases.ratio`. */
  ratio: number
  /** The yield as the person reads it: counted as `bases.yield`, ml. */
  yieldMl: number
  stages: Stage[]
  /** Cold brew only. Its own outcome, so a bad drink size does not hide the concentrate. */
  serve: Outcome<Serve> | null
}

export interface ShotsSolved {
  kind: 'shots'
  shots: number
  shotDose: number
  coffee: number
}

export type Solved = BrewSolved | ShotsSolved

export interface State {
  fields: Fields
  outcome: Outcome<Solved>
}

const VOLUME_DECIMALS: Record<VolumeUnit, number> = { ml: 1, 'fl oz': 2, gal: 3 }
const COFFEE_DECIMALS: Record<CoffeeUnit, number> = { g: 1, oz: 2, lb: 3 }

/** Ml to a field's text: ml to one decimal, fl oz to two, gallons to three. */
export function volText(ml: number, unit: VolumeUnit): string {
  return fmt(fromMl(ml, unit), VOLUME_DECIMALS[unit])
}

export function coffeeText(grams: number, unit: CoffeeUnit): string {
  return fmt(fromGrams(grams, unit), COFFEE_DECIMALS[unit])
}

export const volOf = (ml: number, unit: VolumeUnit): Amount => ({ text: volText(ml, unit), exact: ml })
export const coffeeOf = (grams: number, unit: CoffeeUnit): Amount => ({ text: coffeeText(grams, unit), exact: grams })
export const ratioOf = (ratio: number): Amount => ({ text: fmt(ratio, 2), exact: ratio })

function typed(text: string, convert: (n: number) => number): Amount {
  const n = toNumber(text)
  return { text, exact: Number.isFinite(n) && n > 0 ? convert(n) : null }
}

/** What the person typed, with its exact value if it is a positive number. */
export const typedVol = (text: string, unit: VolumeUnit): Amount => typed(text, (n) => toMl(n, unit))
export const typedCoffee = (text: string, unit: CoffeeUnit): Amount => typed(text, (n) => toGrams(n, unit))
export const typedRatio = (text: string): Amount => typed(text, (n) => n)

/** The preset ratio for a method (counted as water in), shown in the current ratio basis. */
export function presetRatio(waterRatio: number, bases: Bases): Amount {
  return ratioOf(fromWaterRatio(waterRatio, bases.ratio))
}

/** Moves `driver` to the front of the order: it was just edited. */
export function touch(order: Driver[], driver: Driver): Driver[] {
  return [driver, ...order.filter((d) => d !== driver)]
}

/**
 * An edit to `driver`. A ratio that was only being calculated becomes an input once yield or coffee
 * changes, so editing the yield rescales the coffee instead of silently changing the recipe's ratio.
 */
export function afterEdit(order: Driver[], driver: Driver): Driver[] {
  const next = touch(order, driver)
  if (order[order.length - 1] === 'ratio' && driver !== 'ratio') {
    return [driver, 'ratio', ...next.filter((d) => d !== driver && d !== 'ratio')]
  }
  return next
}

/** The field the calculation fills in. */
export function derivedOf(fields: Fields): Driver {
  return fields.order[fields.order.length - 1]
}

/**
 * Solves the plan for the current fields. A brewed method fills in whichever of ratio, yield and
 * coffee was edited least recently; espresso is shots times dose. A failed solve leaves the fields as typed.
 */
export function solve(fields: Fields): State {
  const derived: Driver | null = usesShots(fields.method) ? null : derivedOf(fields)
  const outcome = attempt<Solved>(() => {
    if (derived === null) {
      const shots = toNumber(fields.shots)
      const shotDose = toNumber(fields.shotDose)
      return { kind: 'shots', shots, shotDose, coffee: espressoCoffee(shots, shotDose) }
    }
    const brew = completeBrew(
      derived,
      {
        ratio: fields.ratio.exact ?? NaN,
        yieldMl: fields.yieldVol.exact ?? NaN,
        coffee: fields.coffee.exact ?? NaN,
      },
      fields.bases,
    )
    const serve =
      fields.method === 'cold-brew'
        ? attempt(() => serveDrink(fields.drinkVol.exact ?? NaN, toNumber(fields.dilution), brew.outMl))
        : null
    return {
      kind: 'brew',
      coffee: brew.coffee,
      waterMl: brew.waterMl,
      outMl: brew.outMl,
      waterRatio: brew.waterRatio,
      ratio: brew.ratio,
      yieldMl: brew.yieldMl,
      stages: stagesFor(fields.method, brew.coffee, brew.waterMl),
      serve,
    }
  })
  if (!outcome.ok || outcome.value.kind === 'shots' || derived === null) return { fields, outcome }
  const solved = outcome.value
  const written =
    derived === 'coffee'
      ? { coffee: coffeeOf(solved.coffee, fields.coffeeUnit) }
      : derived === 'ratio'
        ? { ratio: ratioOf(solved.ratio) }
        : { yieldVol: volOf(solved.yieldMl, fields.unit) }
  return { fields: { ...fields, ...written }, outcome }
}

/** The same plan with volumes shown in another unit. Exact values are kept, so switching back never drifts. */
export function withUnit(fields: Fields, unit: VolumeUnit): Fields {
  const convert = (a: Amount): Amount => (a.exact === null ? a : volOf(a.exact, unit))
  return { ...fields, unit, yieldVol: convert(fields.yieldVol), drinkVol: convert(fields.drinkVol) }
}

/** The same plan with coffee shown in another unit. */
export function withCoffeeUnit(fields: Fields, coffeeUnit: CoffeeUnit): Fields {
  const { coffee } = fields
  return { ...fields, coffeeUnit, coffee: coffee.exact === null ? coffee : coffeeOf(coffee.exact, coffeeUnit) }
}

/**
 * The same recipe counted on different bases: what the ratio counts, and what the yield counts.
 * The calculated values are re-expressed, so the brew itself does not change.
 */
export function withBases(fields: Fields, bases: Bases): Fields {
  const { fields: current, outcome } = solve(fields)
  if (!outcome.ok || outcome.value.kind !== 'brew') return { ...current, bases }
  const { waterRatio, outMl, waterMl } = outcome.value
  return {
    ...current,
    bases,
    ratio: ratioOf(fromWaterRatio(waterRatio, bases.ratio)),
    yieldVol: volOf(bases.yield === 'out' ? outMl : waterMl, current.unit),
  }
}
