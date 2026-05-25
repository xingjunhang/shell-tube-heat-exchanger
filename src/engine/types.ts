export interface FluidInput {
  name: string
  inletTemp: number
  outletTemp: number
  flowRate: number
  density: number
  viscosity: number
  specificHeat: number
  thermalConductivity: number
  foulingResistance: number
}

export interface GeometryInput {
  tubeOD: number
  tubeWT: number
  tubeLength: number
  tubePitch: number
  layoutAngle: 30 | 45 | 60 | 90
  baffleCut: number
  baffleSpacing: number
  tubePasses: number
  shellPasses: number
}

export interface ThermalResult {
  heatLoad: number
  lmtd: number
  lmtdCorrectionFactor: number
  tubeSideHTC: number
  shellSideHTC: number
  overallHTC: number
  requiredArea: number
  actualArea: number
  areaMargin: number
  heatBalanceError: number
  tubeSideRe: number
  shellSideRe: number
  tubeSidePr: number
  shellSidePr: number
  tubeSideVelocity: number
  shellSideVelocity: number
}

export interface StructuralResult {
  tubeCount: number
  shellID: number
  baffleCount: number
  bundleDiameter: number
  tubeBundleGap: number
}

export interface PressureDropResult {
  tubeSideDP: number
  shellSideDP: number
  tubeFrictionFactor: number
  shellFrictionFactor: number
}

export interface CalcResults {
  thermal: ThermalResult
  structural: StructuralResult
  pressureDrop: PressureDropResult
}
