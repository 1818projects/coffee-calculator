export const GRAMS_PER_OUNCE = 28.349523125
export const ML_PER_FL_OZ = 29.5735295625

export const gramsToOunces = (g: number): number => g / GRAMS_PER_OUNCE
export const ouncesToGrams = (oz: number): number => oz * GRAMS_PER_OUNCE
export const mlToFlOz = (ml: number): number => ml / ML_PER_FL_OZ
export const flOzToMl = (flOz: number): number => flOz * ML_PER_FL_OZ

export const ML_PER_GAL = 3785.411784
export const GRAMS_PER_POUND = 453.59237

export type VolumeUnit = 'ml' | 'fl oz' | 'gal'

export const VOLUME_UNITS: readonly VolumeUnit[] = ['ml', 'fl oz', 'gal']

/** A number typed in `unit`, as ml. */
export function toMl(value: number, unit: VolumeUnit): number {
  if (unit === 'gal') return value * ML_PER_GAL
  return unit === 'ml' ? value : flOzToMl(value)
}

/** An amount in ml, as `unit`. */
export function fromMl(ml: number, unit: VolumeUnit): number {
  if (unit === 'gal') return ml / ML_PER_GAL
  return unit === 'ml' ? ml : mlToFlOz(ml)
}

export type CoffeeUnit = 'g' | 'oz' | 'lb'

export const COFFEE_UNITS: readonly CoffeeUnit[] = ['g', 'oz', 'lb']

/** A coffee weight typed in `unit`, as grams. */
export function toGrams(value: number, unit: CoffeeUnit): number {
  if (unit === 'lb') return value * GRAMS_PER_POUND
  return unit === 'oz' ? ouncesToGrams(value) : value
}

/** A coffee weight in grams, as `unit`. */
export function fromGrams(grams: number, unit: CoffeeUnit): number {
  if (unit === 'lb') return grams / GRAMS_PER_POUND
  return unit === 'oz' ? gramsToOunces(grams) : grams
}
