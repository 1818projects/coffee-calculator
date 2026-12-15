export const GRAMS_PER_OUNCE = 28.349523125
export const ML_PER_FL_OZ = 29.5735295625

export const gramsToOunces = (g: number): number => g / GRAMS_PER_OUNCE
export const ouncesToGrams = (oz: number): number => oz * GRAMS_PER_OUNCE
export const mlToFlOz = (ml: number): number => ml / ML_PER_FL_OZ
export const flOzToMl = (flOz: number): number => flOz * ML_PER_FL_OZ
