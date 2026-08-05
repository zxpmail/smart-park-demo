import { describe, it, expect } from 'vitest'
import { calcSandbox } from '../src/mock/sandbox'

describe('calcSandbox', () => {
  it('reduces energy and carbon when AC cut and storage rise', () => {
    const base = { energyMwh: 100, carbonT: 50, costWan: 10 }
    const r = calcSandbox(base, { acCutPct: 15, storageUpPct: 10 })
    expect(r.energyDeltaMwh).toBeLessThan(0)
    expect(r.carbonDeltaT).toBeLessThan(0)
    expect(r.costSaveWan).toBeGreaterThan(0)
  })

  it('returns zeros when both sliders are 0', () => {
    const base = { energyMwh: 100, carbonT: 50, costWan: 10 }
    const r = calcSandbox(base, { acCutPct: 0, storageUpPct: 0 })
    expect(r.energyDeltaMwh).toBe(0)
    expect(r.carbonDeltaT).toBe(0)
    expect(r.costSaveWan).toBe(0)
  })
})
