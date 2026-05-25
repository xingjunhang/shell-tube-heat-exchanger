import type { FluidInput, GeometryInput, StructuralResult, PressureDropResult } from './types'

function frictionFactorTube(re: number): number {
  if (re > 10000) {
    // Blasius
    return 0.3164 / Math.pow(re, 0.25)
  } else if (re > 2300) {
    const fLam = 64 / 2300
    const fTurb = 0.3164 / Math.pow(10000, 0.25)
    return fLam + (fTurb - fLam) * (re - 2300) / (10000 - 2300)
  } else if (re > 0) {
    return 64 / re
  }
  return 0.05
}

function frictionFactorShell(re: number): number {
  if (re > 2000) {
    return 0.156 / Math.pow(re, 0.25)
  } else if (re > 0) {
    return 64 / re
  }
  return 0.1
}

export function calculatePressureDrop(
  shell: FluidInput,
  tube: FluidInput,
  geom: GeometryInput,
  _thermal: import('./types').ThermalResult,
  structural: StructuralResult
): PressureDropResult {
  const di = (geom.tubeOD - 2 * geom.tubeWT) / 1000 // tube ID [m]
  const d_o = geom.tubeOD / 1000
  const L = geom.tubeLength / 1000
  const Np = geom.tubePasses

  // ---- Tube-side pressure drop (GB/T 151) ----
  const tubesPerPass = structural.tubeCount / Np
  const aTubePerPass = Math.PI * di * di / 4 * Math.max(1, tubesPerPass)
  const vTube = tube.flowRate / (tube.density * aTubePerPass + 1e-10)

  const reT = tube.density * vTube * di / Math.max(tube.viscosity, 1e-10)
  const fT = frictionFactorTube(reT)

  // Straight pipe loss
  const dpStraight = fT * (L / di) * (tube.density * vTube * vTube / 2) * Np
  // Return bend loss
  const dpReturn = 4 * Np * (tube.density * vTube * vTube / 2)
  // Fouling correction factor
  const phiT = 1.0
  const tubeSideDP = (dpStraight + dpReturn) * phiT

  // ---- Shell-side pressure drop (Kern method) ----
  const pitch = geom.tubePitch / 1000
  const bs = geom.baffleSpacing / 1000
  const Ds = structural.shellID / 1000

  // Shell-side cross-flow area
  const aShell = bs * Ds * (pitch - d_o) / pitch
  const vShell = shell.flowRate / (shell.density * Math.max(aShell, 1e-10))

  // Equivalent diameter
  let de: number
  if (geom.layoutAngle === 30 || geom.layoutAngle === 60) {
    de = (4 * (0.5 * pitch * pitch * Math.sin(Math.PI / 3) - Math.PI * d_o * d_o / 8)) / (Math.PI * d_o / 2)
  } else {
    de = (4 * (pitch * pitch - Math.PI * d_o * d_o / 4)) / (Math.PI * d_o)
  }

  const reS = shell.density * vShell * de / Math.max(shell.viscosity, 1e-10)
  const fS = frictionFactorShell(reS)

  // Number of cross-flow tube rows
  const Nc = Math.round(Ds / pitch)
  // Baffle count + 1 (cross-flow sections)
  const Nb1 = structural.baffleCount + 1

  // Cross-flow pressure drop
  const dpCross = fS * (Ds / de) * Nc * (shell.density * vShell * vShell / 2) * Nb1
  // Window pressure drop
  const dpWindow = structural.baffleCount * (3.5 - 2 * bs / Ds) * (shell.density * vShell * vShell / 2)
  // Total shell-side
  const shellSideDP = (dpCross + dpWindow)

  return {
    tubeSideDP: Math.round(tubeSideDP),
    shellSideDP: Math.round(shellSideDP),
    tubeFrictionFactor: fT,
    shellFrictionFactor: fS,
  }
}
