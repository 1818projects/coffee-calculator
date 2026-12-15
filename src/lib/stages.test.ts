import { describe, expect, it } from 'vitest'
import { pourOverStages, singleStage, stagesFor } from './stages.ts'

describe('pourOverStages', () => {
  it('blooms with 2x the coffee, then splits the rest into 3 equal pours', () => {
    const stages = pourOverStages(30, 480)
    expect(stages.map((s) => s.label)).toEqual(['Bloom', 'Pour 1', 'Pour 2', 'Pour 3'])
    expect(stages[0]).toEqual({ label: 'Bloom', addMl: 60, totalMl: 60 })
    expect(stages[1].addMl).toBeCloseTo(140)
    expect(stages[1].totalMl).toBeCloseTo(200)
    expect(stages[3].totalMl).toBe(480)
  })

  it('adds up to the water, whatever the numbers', () => {
    const stages = pourOverStages(35.714, 571.43)
    expect(stages.reduce((sum, s) => sum + s.addMl, 0)).toBeCloseTo(571.43, 6)
  })

  it('rejects water that does not clear the bloom', () => {
    expect(() => pourOverStages(30, 60)).toThrow(RangeError)
    expect(() => pourOverStages(0, 400)).toThrow(RangeError)
  })
})

describe('stagesFor', () => {
  it('picks stages by method', () => {
    expect(stagesFor('pour-over', 30, 480)).toHaveLength(4)
    expect(stagesFor('french-press', 30, 450)).toEqual(singleStage(450))
    expect(stagesFor('cold-brew', 40, 320)).toEqual([])
    expect(stagesFor('espresso', 18, 0)).toEqual([])
  })
})
