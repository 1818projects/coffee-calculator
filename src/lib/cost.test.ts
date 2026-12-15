import { describe, expect, it } from 'vitest'
import { costPerCup, costPerGram, monthlyCost, roundToCents } from './cost.ts'

describe('cost', () => {
  it('computes cost per gram', () => {
    expect(costPerGram(20, 400)).toBeCloseTo(0.05)
  })

  it('computes cost per cup (rounds to about $1.06 for an $18, 340 g bag at 20 g)', () => {
    expect(roundToCents(costPerCup(18, 340, 20))).toBe(1.06)
  })

  it('computes a 30-day monthly cost', () => {
    expect(monthlyCost(20, 400, 20, 2)).toBeCloseTo(60)
  })

  it('rejects invalid input', () => {
    expect(() => costPerGram(0, 340)).toThrow(RangeError)
    expect(() => costPerGram(18, -1)).toThrow(RangeError)
    expect(() => costPerCup(18, 340, 0)).toThrow(RangeError)
    expect(() => monthlyCost(18, 340, 20, 0)).toThrow(RangeError)
  })
})

describe('roundToCents', () => {
  it('rounds to two decimals', () => {
    expect(roundToCents(1.005)).toBe(1.01)
    expect(roundToCents(2.344)).toBe(2.34)
  })
})
