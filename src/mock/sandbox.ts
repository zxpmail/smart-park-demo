export type SandboxBase = { energyMwh: number; carbonT: number; costWan: number }
export type SandboxSliders = { acCutPct: number; storageUpPct: number }

export function calcSandbox(base: SandboxBase, s: SandboxSliders) {
  const acFactor = s.acCutPct / 100
  const stFactor = s.storageUpPct / 100
  const energyDeltaMwh = -(base.energyMwh * (acFactor * 0.12 + stFactor * 0.05))
  const carbonDeltaT = energyDeltaMwh * 0.52
  const costSaveWan = Math.abs(energyDeltaMwh) * 0.085 + stFactor * 1.2
  return {
    energyDeltaMwh: round2(energyDeltaMwh),
    carbonDeltaT: round2(carbonDeltaT),
    costSaveWan: round2(costSaveWan),
  }
}

function round2(n: number) {
  const v = Math.round(n * 100) / 100
  return Object.is(v, -0) ? 0 : v
}
