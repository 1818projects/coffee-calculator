import { describe, expect, it } from 'vitest'
import {
  BREW_METHODS,
  BREW_PRESETS,
  coffeeFromWater,
  usesShots,
  waterFromCoffee,
} from './ratio.ts'

describe('waterFromCoffee', () => {
  it('multiplies dose by ratio', () => {
    expect(waterFromCoffee(20, 16)).toBe(320)
  })

  it('rejects non-positive or non-finite input', () => {
    expect(() => waterFromCoffee(0, 16)).toThrow(RangeError)
    expect(() => waterFromCoffee(20, -1)).toThrow(RangeError)
    expect(() => waterFromCoffee(NaN, 16)).toThrow(RangeError)
    expect(() => waterFromCoffee(20, Infinity)).toThrow(RangeError)
  })
})

describe('coffeeFromWater', () => {
  it('divides water by ratio', () => {
    expect(coffeeFromWater(320, 16)).toBe(20)
  })

  it('round-trips with waterFromCoffee', () => {
    expect(coffeeFromWater(waterFromCoffee(18.5, 15), 15)).toBeCloseTo(18.5)
  })

  it('rejects non-positive input', () => {
    expect(() => coffeeFromWater(-5, 16)).toThrow(RangeError)
    expect(() => coffeeFromWater(320, 0)).toThrow(RangeError)
  })
})

describe('BREW_PRESETS', () => {
  it('has the documented ratios', () => {
    expect(BREW_PRESETS).toEqual({
      'pour-over': 16,
      'french-press': 15,
      espresso: 2,
      'cold-brew': 8,
    })
  })

  it('covers every brew method', () => {
    for (const method of BREW_METHODS) expect(BREW_PRESETS[method]).toBeGreaterThan(0)
  })
})

describe('usesShots', () => {
  it('is true only for espresso', () => {
    expect(BREW_METHODS.filter(usesShots)).toEqual(['espresso'])
  })
})
