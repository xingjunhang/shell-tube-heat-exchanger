import type { GeometryInput, StructuralResult, ThermalResult } from './types'

// GB/T 151 表 2-4: Bundle diameter coefficients
// layoutAngle -> { K1, n1 }
const bundleConst: Record<number, { k1: number; n1: number }> = {
  30: { k1: 0.319, n1: 2.142 },
  45: { k1: 0.215, n1: 2.207 },
  60: { k1: 0.319, n1: 2.142 },
  90: { k1: 0.215, n1: 2.207 },
}

// GB/T 151 表 2-5: Shell ID to bundle clearance (mm)
function shellBundleClearance(bundleDia: number): number {
  if (bundleDia <= 0.3) return 8
  if (bundleDia <= 0.6) return 10
  if (bundleDia <= 0.9) return 12
  if (bundleDia <= 1.2) return 15
  return 18
}

export function calculateStructural(
  thermal: ThermalResult,
  geom: GeometryInput
): StructuralResult {
  const d_o = geom.tubeOD / 1000 // tube OD [m]
  const L = geom.tubeLength / 1000 // tube length [m]

  // Tube count from required area with margin
  const singleTubeArea = Math.PI * d_o * L
  const tubeCount = Math.max(
    geom.tubePasses, // at least one tube per pass
    Math.round(thermal.requiredArea / singleTubeArea * 1.1) // 10% margin
  )

  // Bundle diameter: GB/T 151
  const { k1, n1 } = bundleConst[geom.layoutAngle] || bundleConst[30]
  const bundleDia = d_o * Math.pow(tubeCount / k1, 1 / n1)

  // Shell ID
  const gap = shellBundleClearance(bundleDia) / 1000
  const shellID = (bundleDia + gap) * 1000

  // Baffle count
  const bs = geom.baffleSpacing / 1000
  const inletOuterZones = geom.baffleSpacing * 2 / 1000 // inlet/outlet zones roughly 2x baffle spacing
  const effectiveLength = L - inletOuterZones
  const baffleCount = Math.max(1, Math.round(effectiveLength / bs) - 1)

  return {
    tubeCount,
    shellID: Math.round(shellID * 10) / 10,
    baffleCount,
    bundleDiameter: Math.round(bundleDia * 1000 * 10) / 10,
    tubeBundleGap: Math.round(shellBundleClearance(bundleDia) * 10) / 10,
  }
}
