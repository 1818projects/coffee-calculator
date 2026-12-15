import { describe, expect, it } from 'vitest'
import { CAFFEINE_MG_PER_GRAM, estimateCaffeineMg } from './caffeine.ts'
import { BREW_METHODS } from './ratio.ts'

describe('estimateCaffeineMg', () => {
  it('scales the dose by the per-method constant', () => {
    expect(estimateCaffeineMg(20, 'pour-over')).toBe(130)
    expect(estimateCaffeineMg(18, 'espresso')).toBe(135)
  })

  it('differs by method', () => {
    expect(estimateCaffeineMg(20, 'cold-brew')).not.toBe(estimateCaffeineMg(20, 'french-press'))
  })

  it('has a constant for every brew method', () => {
    for (const method of BREW_METHODS) expect(CAFFEINE_MG_PER_GRAM[method]).toBeGreaterThan(0)
  })

  it('rejects invalid doses', () => {
    expect(() => estimateCaffeineMg(0, 'pour-over')).toThrow(RangeError)
    expect(() => estimateCaffeineMg(NaN, 'espresso')).toThrow(RangeError)
  })
})
