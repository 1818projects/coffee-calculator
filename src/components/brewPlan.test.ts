import { describe, expect, it } from 'vitest'
import { DEFAULT_BASES } from '../lib/brew.ts'
import { GRAMS_PER_POUND, ML_PER_GAL } from '../lib/units.ts'
import {
  afterEdit,
  coffeeOf,
  derivedOf,
  presetRatio,
  ratioOf,
  solve,
  touch,
  typedCoffee,
  typedRatio,
  typedVol,
  volOf,
  withBases,
  withCoffeeUnit,
  withUnit,
} from './brewPlan.ts'
import type { Fields } from './brewPlan.ts'

const empty = { text: '', exact: null }

const base: Fields = {
  method: 'pour-over',
  unit: 'ml',
  coffeeUnit: 'g',
  bases: DEFAULT_BASES,
  ratioOrder: 'coffee-water',
  ratio: typedRatio('16'),
  coffee: empty,
  yieldVol: typedVol('500', 'ml'),
  dilution: '1',
  drinkVol: typedVol('250', 'ml'),
  shots: '2',
  shotDose: '9',
  order: ['yieldMl', 'ratio', 'coffee'],
}

const brewOf = (fields: Fields) => {
  const { outcome } = solve(fields)
  if (!outcome.ok || outcome.value.kind !== 'brew') throw new Error('expected a brew')
  return outcome.value
}

describe('solve: which field is calculated', () => {
  it('fills in coffee from the ratio and yield, and writes it into the field', () => {
    const { fields } = solve(base)
    expect(derivedOf(base)).toBe('coffee')
    expect(fields.coffee.text).toBe('35.7')
    expect(brewOf(base).waterMl).toBeCloseTo(571.43, 2)
  })

  it('after editing coffee, calculates the ratio from yield and coffee', () => {
    const edited = { ...base, yieldVol: typedVol('300', 'ml'), coffee: typedCoffee('20', 'g'), order: afterEdit(base.order, 'coffee') }
    expect(derivedOf(edited)).toBe('ratio')
    expect(solve(edited).fields.ratio.text).toBe('17')
  })

  it('editing the yield afterwards rescales the coffee and keeps the calculated ratio', () => {
    const first = solve({ ...base, yieldVol: typedVol('300', 'ml'), coffee: typedCoffee('20', 'g'), order: afterEdit(base.order, 'coffee') }).fields
    const scaled = { ...first, yieldVol: typedVol('150', 'ml'), order: afterEdit(first.order, 'yieldMl') }
    expect(derivedOf(scaled)).toBe('coffee')
    const result = solve(scaled).fields
    expect(result.ratio.exact).toBe(17)
    expect(result.coffee.exact).toBe(10)
  })

  it('after editing the ratio, calculates the yield from ratio and coffee', () => {
    const edited = { ...base, coffee: typedCoffee('20', 'g'), order: afterEdit(afterEdit(base.order, 'coffee'), 'ratio') }
    expect(derivedOf(edited)).toBe('yieldMl')
    expect(solve(edited).fields.yieldVol.exact).toBe(280)
  })

  it('touch moves a field to the front', () => {
    expect(touch(['a', 'b', 'c'] as never, 'c' as never)).toEqual(['c', 'a', 'b'])
  })
})

describe('solve: units', () => {
  it('reads a yield typed in fl oz', () => {
    expect(brewOf({ ...base, unit: 'fl oz', yieldVol: typedVol('16', 'fl oz') }).outMl).toBeCloseTo(473.18, 1)
  })

  it('reads a yield typed in gallons', () => {
    expect(brewOf({ ...base, unit: 'gal', yieldVol: typedVol('0.5', 'gal') }).outMl).toBeCloseTo(ML_PER_GAL / 2, 3)
  })

  it('shows a calculated yield in the chosen unit', () => {
    const fields: Fields = { ...base, unit: 'fl oz', coffee: typedCoffee('20', 'g'), order: ['ratio', 'coffee', 'yieldMl'] }
    expect(solve(fields).fields.yieldVol.text).toBe('9.47')
  })

  it('switches volume units without drifting: 500 ml, to fl oz, and back', () => {
    const inOz = withUnit(base, 'fl oz')
    expect(inOz.yieldVol.text).toBe('16.91')
    expect(withUnit(inOz, 'ml').yieldVol).toEqual(volOf(500, 'ml'))
    expect(withUnit(base, 'gal').yieldVol.text).toBe('0.132')
  })

  it('reads and shows coffee in pounds and ounces, without drifting', () => {
    const lb = withCoffeeUnit({ ...base, coffee: typedCoffee('2.7', 'g') }, 'lb')
    expect(lb.coffee.text).toBe('0.006')
    const fields = { ...base, coffeeUnit: 'lb' as const, coffee: typedCoffee('2.7', 'lb') }
    expect(fields.coffee.exact).toBeCloseTo(2.7 * GRAMS_PER_POUND, 6)
    expect(withCoffeeUnit(withCoffeeUnit(fields, 'g'), 'lb').coffee.exact).toBe(fields.coffee.exact)
    expect(withCoffeeUnit(fields, 'oz').coffee.text).toBe('43.2')
  })

  it('leaves an invalid field alone when the unit changes', () => {
    expect(withUnit({ ...base, yieldVol: typedVol('abc', 'ml') }, 'fl oz').yieldVol).toEqual({ text: 'abc', exact: null })
  })
})

describe('solve: bases and a cafe recipe', () => {
  const bothIn = { ratio: 'in', yield: 'in' } as const

  it('enters 2.7 lb of coffee per gallon of water, and gets the ratio', () => {
    const fields: Fields = {
      ...base,
      bases: bothIn,
      unit: 'gal',
      coffeeUnit: 'lb',
      yieldVol: typedVol('1', 'gal'),
      coffee: typedCoffee('2.7', 'lb'),
      order: ['coffee', 'yieldMl', 'ratio'],
    }
    const result = solve(fields).fields
    expect(derivedOf(fields)).toBe('ratio')
    expect(result.ratio.text).toBe('3.09')
  })

  it('then scales the recipe to half a gallon of water: 1.35 lb of coffee', () => {
    const recipe = solve({
      ...base,
      bases: bothIn,
      unit: 'gal',
      coffeeUnit: 'lb',
      yieldVol: typedVol('1', 'gal'),
      coffee: typedCoffee('2.7', 'lb'),
      order: ['coffee', 'yieldMl', 'ratio'],
    }).fields
    const half = { ...recipe, yieldVol: typedVol('0.5', 'gal'), order: afterEdit(recipe.order, 'yieldMl') }
    expect(solve(half).fields.coffee.text).toBe('1.35')
  })

  it('counts a half gallon of liquid out very differently: it needs far more coffee', () => {
    const out = solve({ ...base, ratio: typedRatio('3.09'), yieldVol: typedVol('0.5', 'gal'), unit: 'gal' }).fields
    expect(Number(out.coffee.exact) / GRAMS_PER_POUND).toBeGreaterThan(3)
  })

  it('changing a basis keeps the same recipe', () => {
    const before = brewOf(base)
    const switched = withBases(base, { ratio: 'out', yield: 'in' })
    expect(switched.ratio.text).toBe('14')
    expect(switched.yieldVol.exact).toBeCloseTo(before.waterMl, 6)
    const after = brewOf({ ...switched, order: base.order })
    expect(after.coffee).toBeCloseTo(before.coffee, 6)
    expect(after.waterMl).toBeCloseTo(before.waterMl, 6)
  })

  it('shows a preset ratio in the chosen basis', () => {
    expect(presetRatio(16, DEFAULT_BASES)).toEqual(ratioOf(16))
    expect(presetRatio(16, { ratio: 'out', yield: 'out' }).text).toBe('14')
  })
})

describe('solve: cold brew', () => {
  const cold: Fields = { ...base, method: 'cold-brew', ratio: typedRatio('8'), yieldVol: typedVol('1000', 'ml') }

  it('plans a concentrate, then the serve: concentrate and water per drink, and drinks per batch', () => {
    const brew = brewOf(cold)
    expect(brew.coffee).toBeCloseTo(166.67, 2)
    expect(brew.waterMl).toBeCloseTo(1333.33, 2)
    expect(brew.stages).toEqual([])
    const serve = brew.serve
    if (!serve?.ok) throw new Error('expected a serve')
    expect(serve.value.concentrateMl).toBe(125)
    expect(serve.value.waterMl).toBe(125)
    expect(serve.value.drinks).toBe(8)
  })

  it('serves from the liquid out even when the yield counts water in', () => {
    const waterIn = brewOf({ ...cold, bases: { ratio: 'in', yield: 'in' } })
    expect(waterIn.waterMl).toBeCloseTo(1000, 6)
    expect(waterIn.outMl).toBeCloseTo(1000 - 2 * waterIn.coffee, 6)
    const serve = waterIn.serve
    if (!serve?.ok) throw new Error('expected a serve')
    expect(serve.value.drinks).toBeCloseTo(waterIn.outMl / 125, 6)
  })

  it('reports a bad drink size on its own, without hiding the concentrate', () => {
    expect(brewOf({ ...cold, drinkVol: typedVol('0', 'ml') }).serve?.ok).toBe(false)
  })
})

describe('solve: other methods and errors', () => {
  it('plans espresso by shots, with no ratio', () => {
    const { outcome } = solve({ ...base, method: 'espresso', shots: '4' })
    expect(outcome.ok && outcome.value.kind === 'shots' && outcome.value.coffee).toBe(36)
  })

  it('gives pour-over its stages', () => {
    expect(brewOf(base).stages.length).toBe(4)
  })

  it('keeps the fields as typed when the input is invalid', () => {
    const fields: Fields = { ...base, yieldVol: typedVol('', 'ml') }
    const result = solve(fields)
    expect(result.outcome.ok).toBe(false)
    expect(result.fields).toBe(fields)
  })

  it('has a coffee field that starts empty and is calculated', () => {
    expect(coffeeOf(10, 'g')).toEqual({ text: '10', exact: 10 })
  })
})
