import { describe, expect, it } from 'vitest'
import { flOzToMl, gramsToOunces, mlToFlOz, ouncesToGrams } from './units.ts'

describe('units', () => {
  it('converts grams and ounces', () => {
    expect(gramsToOunces(28.349523125)).toBeCloseTo(1)
    expect(ouncesToGrams(12)).toBeCloseTo(340.19, 1)
  })

  it('converts ml and fl oz', () => {
    expect(mlToFlOz(29.5735295625)).toBeCloseTo(1)
    expect(flOzToMl(8)).toBeCloseTo(236.59, 1)
  })

  it('round-trips', () => {
    expect(gramsToOunces(ouncesToGrams(5))).toBeCloseTo(5)
    expect(mlToFlOz(flOzToMl(5))).toBeCloseTo(5)
  })
})
