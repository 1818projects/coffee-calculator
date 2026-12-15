import { describe, expect, it } from 'vitest'
import { flOzToMl, fromGrams, fromMl, gramsToOunces, mlToFlOz, ouncesToGrams, toGrams, toMl } from './units.ts'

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

  it('converts typed volumes to ml and back by unit', () => {
    expect(toMl(500, 'ml')).toBe(500)
    expect(toMl(8, 'fl oz')).toBeCloseTo(236.59, 1)
    expect(fromMl(236.5882365, 'fl oz')).toBeCloseTo(8)
    expect(fromMl(500, 'ml')).toBe(500)
  })

  it('converts gallons and pounds', () => {
    expect(toMl(1, 'gal')).toBeCloseTo(3785.41, 2)
    expect(fromMl(1892.705892, 'gal')).toBeCloseTo(0.5)
    expect(toMl(128, 'fl oz')).toBeCloseTo(toMl(1, 'gal'), 2)
    expect(toGrams(1, 'lb')).toBeCloseTo(453.59, 2)
    expect(toGrams(16, 'oz')).toBeCloseTo(toGrams(1, 'lb'), 2)
    expect(fromGrams(340, 'g')).toBe(340)
    expect(fromGrams(toGrams(2.7, 'lb'), 'lb')).toBeCloseTo(2.7)
  })
})
