import { describe, expect, it } from 'vitest'
import { espressoCoffee } from './espresso.ts'

describe('espressoCoffee', () => {
  it('multiplies shots by the dose per shot', () => {
    expect(espressoCoffee(4, 9)).toBe(36)
    expect(espressoCoffee(2, 18.5)).toBe(37)
  })

  it('rejects zero, fractional or non-numeric shots and a bad dose', () => {
    expect(() => espressoCoffee(0, 9)).toThrow(RangeError)
    expect(() => espressoCoffee(1.5, 9)).toThrow(RangeError)
    expect(() => espressoCoffee(NaN, 9)).toThrow(RangeError)
    expect(() => espressoCoffee(2, 0)).toThrow(RangeError)
  })
})
