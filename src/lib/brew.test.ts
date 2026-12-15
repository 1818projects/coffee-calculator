import { describe, expect, it } from 'vitest'
import { completeBrew, fromWaterRatio, serveDrink, toWaterRatio } from './brew.ts'
import { GRAMS_PER_POUND, ML_PER_GAL } from './units.ts'

describe('completeBrew', () => {
  it('derives coffee from ratio and yield: 500 ml at 1:16', () => {
    expect(completeBrew('coffee', { ratio: 16, yieldMl: 500, coffee: NaN }).coffee).toBeCloseTo(35.714, 3)
  })

  it('derives yield from ratio and coffee: 20 g at 1:16', () => {
    expect(completeBrew('yieldMl', { ratio: 16, yieldMl: NaN, coffee: 20 }).yieldMl).toBe(280)
  })

  it('derives the ratio from yield and coffee, adding back the absorbed water: 300 ml from 20 g is 1:17', () => {
    expect(completeBrew('ratio', { ratio: NaN, yieldMl: 300, coffee: 20 }).ratio).toBe(17)
  })

  it('agrees with itself whichever value is derived', () => {
    const full = completeBrew('coffee', { ratio: 8, yieldMl: 1000, coffee: NaN })
    expect(completeBrew('yieldMl', { ...full, yieldMl: NaN }).yieldMl).toBeCloseTo(1000)
    expect(completeBrew('ratio', { ...full, ratio: NaN }).ratio).toBeCloseTo(8)
  })

  it('rejects values that cannot make a brew', () => {
    expect(() => completeBrew('coffee', { ratio: 2, yieldMl: 500, coffee: NaN })).toThrow(RangeError)
    expect(() => completeBrew('ratio', { ratio: NaN, yieldMl: 0, coffee: 20 })).toThrow(RangeError)
    expect(() => completeBrew('ratio', { ratio: NaN, yieldMl: 300, coffee: NaN })).toThrow(RangeError)
  })
})

describe('completeBrew bases', () => {
  it('counts a ratio of liquid out: 1:14 out is 1:16 in', () => {
    expect(toWaterRatio(14, 'out')).toBe(16)
    expect(fromWaterRatio(16, 'out')).toBe(14)
    const brew = completeBrew('coffee', { ratio: 14, yieldMl: 500, coffee: NaN }, { ratio: 'out', yield: 'out' })
    expect(brew.coffee).toBeCloseTo(500 / 14, 6)
    expect(brew.waterRatio).toBe(16)
  })

  it('counts the yield as water poured: 500 ml of water at 1:16 needs 31.25 g, and 468.75 ml ends up in the cup', () => {
    const brew = completeBrew('coffee', { ratio: 16, yieldMl: 500, coffee: NaN }, { ratio: 'in', yield: 'in' })
    expect(brew.coffee).toBeCloseTo(31.25, 6)
    expect(brew.waterMl).toBeCloseTo(500, 6)
    expect(brew.outMl).toBeCloseTo(437.5, 6)
  })

  it('reproduces a cafe recipe of 2.7 lb of coffee to 1 gallon of water', () => {
    const coffee = 2.7 * GRAMS_PER_POUND
    const recipe = completeBrew('ratio', { ratio: NaN, yieldMl: ML_PER_GAL, coffee }, { ratio: 'in', yield: 'in' })
    expect(recipe.ratio).toBeCloseTo(3.09, 2)
    const half = completeBrew('coffee', { ratio: recipe.ratio, yieldMl: ML_PER_GAL / 2, coffee: NaN }, { ratio: 'in', yield: 'in' })
    expect(half.coffee / GRAMS_PER_POUND).toBeCloseTo(1.35, 2)
  })

  it('shows why a half gallon of liquid out needs more coffee than half the recipe', () => {
    const out = completeBrew('coffee', { ratio: 3.09, yieldMl: ML_PER_GAL / 2, coffee: NaN })
    expect(out.coffee / GRAMS_PER_POUND).toBeGreaterThan(3)
  })

  it('derives the same recipe whichever basis it is entered in', () => {
    const asIn = completeBrew('coffee', { ratio: 8, yieldMl: 1000, coffee: NaN })
    const asOut = completeBrew('coffee', { ratio: 6, yieldMl: 1000, coffee: NaN }, { ratio: 'out', yield: 'out' })
    expect(asOut.coffee).toBeCloseTo(asIn.coffee, 9)
    expect(asOut.waterMl).toBeCloseTo(asIn.waterMl, 9)
  })

  it('rejects a water-in ratio at or below the absorption', () => {
    expect(() => completeBrew('coffee', { ratio: 2, yieldMl: 500, coffee: NaN }, { ratio: 'in', yield: 'in' })).toThrow(RangeError)
    expect(() => completeBrew('ratio', { ratio: NaN, yieldMl: 30, coffee: 20 }, { ratio: 'in', yield: 'in' })).toThrow(RangeError)
  })
})

describe('serveDrink', () => {
  it('splits a drink into concentrate and water: 250 ml at 1:1', () => {
    const serve = serveDrink(250, 1, 500)
    expect(serve.concentrateMl).toBe(125)
    expect(serve.waterMl).toBe(125)
    expect(serve.drinks).toBe(4)
  })

  it('uses less concentrate at a higher dilution: 240 ml at 1:3', () => {
    const serve = serveDrink(240, 3, 600)
    expect(serve.concentrateMl).toBe(60)
    expect(serve.waterMl).toBe(180)
    expect(serve.drinks).toBe(10)
  })

  it('allows no dilution, and rejects bad input', () => {
    expect(serveDrink(200, 0, 400)).toEqual({ concentrateMl: 200, waterMl: 0, drinks: 2 })
    expect(() => serveDrink(0, 1, 500)).toThrow(RangeError)
    expect(() => serveDrink(250, -1, 500)).toThrow(RangeError)
    expect(() => serveDrink(250, 1, 0)).toThrow(RangeError)
  })
})
