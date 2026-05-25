import type { FluidInput, GeometryInput, ThermalResult } from './types'

// GB/T 151 LMTD correction factor for multi-shell-pass
function lmtdCorrection(_lmtd: number, r: number, p: number, shellPasses: number): number {
  // For 1 shell pass: F = 1.0
  // For multiple shell passes: approximate using Bowman correction
  if (shellPasses <= 1 || (r < 0.01 && p < 0.01)) return 1.0

  const n = shellPasses
  const pn = n > 0 ? (1 - Math.pow(1 - p * r, 1 / n)) / (r > 0.01 ? r : 0.01) : p

  if (Math.abs(r - 1) < 0.01) {
    const sqrtR2p1 = Math.sqrt(r * r + 1)
    return sqrtR2p1 * Math.log((1 - pn) / (1 - r * pn + 1e-10)) /
      ((r - 1) * Math.log((2 - pn * (r + 1 - sqrtR2p1)) /
        (2 - pn * (r + 1 + sqrtR2p1 + 1e-10))))
  }

  const sqrtR2p1 = Math.sqrt(r * r + 1)
  const numerator = sqrtR2p1 * Math.log((1 - pn) / (1 - r * pn + 1e-10))
  const denominator = (r - 1) * Math.log(
    (2 - pn * (r + 1 - sqrtR2p1 + 1e-10)) /
    (2 - pn * (r + 1 + sqrtR2p1 + 1e-10))
  )
  return denominator !== 0 ? numerator / denominator : 1.0
}

// Tube-side Nusselt number (GB/T 151 correlations)
function tubeNusselt(re: number, pr: number, di: number, L: number): number {
  if (re > 10000) {
    // Turbulent: Dittus-Boelter
    return 0.023 * Math.pow(re, 0.8) * Math.pow(pr, 0.4)
  } else if (re > 2300) {
    // Transition: linear interpolation
    const nuLam = 4.36 // laminar Nu for constant heat flux
    const nuTurb = 0.023 * Math.pow(10000, 0.8) * Math.pow(pr, 0.4)
    const frac = (re - 2300) / (10000 - 2300)
    return nuLam + frac * (nuTurb - nuLam)
  } else {
    // Laminar: Sieder-Tate
    return 1.86 * Math.pow(re * pr * di / L, 1 / 3)
  }
}

// Shell-side Nusselt number (Kern method, GB/T 151)
function shellNusselt(re: number, pr: number): number {
  if (re > 2000) {
    return 0.36 * Math.pow(re, 0.55) * Math.pow(pr, 1 / 3)
  } else {
    return 0.5 * Math.pow(re, 0.507) * Math.pow(pr, 1 / 3)
  }
}

export function calculateThermal(
  shell: FluidInput,
  tube: FluidInput,
  geom: GeometryInput
): ThermalResult {
  // Dimensions in SI
  const di = (geom.tubeOD - 2 * geom.tubeWT) / 1000 // tube ID [m]
  const d_o = geom.tubeOD / 1000 // tube OD [m]
  const L = geom.tubeLength / 1000 // tube length [m]
  const pitch = geom.tubePitch / 1000 // tube pitch [m]

  // ---- Heat load ----
  const Q_shell = shell.flowRate * shell.specificHeat * Math.abs(shell.inletTemp - shell.outletTemp)
  const Q_tube = tube.flowRate * tube.specificHeat * Math.abs(tube.inletTemp - tube.outletTemp)
  const heatLoad = Math.max(Q_shell, Q_tube)
  const heatBalanceError = Math.abs(Q_shell - Q_tube) / Math.max(Q_shell, Q_tube, 1e-10) * 100

  // ---- LMTD ----
  // Assume counter-current flow; our correction factor handles pass arrangement
  const dT1 = shell.inletTemp - tube.outletTemp
  const dT2 = shell.outletTemp - tube.inletTemp
  let lmtd: number
  if (dT1 > 0 && dT2 > 0 && Math.abs(dT1 / dT2 - 1) > 0.001) {
    lmtd = (dT1 - dT2) / Math.log(dT1 / dT2)
  } else {
    lmtd = (dT1 + dT2) / 2
  }
  lmtd = Math.max(lmtd, 1)

  // LMTD correction factor
  const r = shell.flowRate * shell.specificHeat > 0 ?
    (shell.inletTemp - shell.outletTemp) / Math.max(tube.outletTemp - tube.inletTemp, 1e-6) : 0
  const p = (tube.outletTemp - tube.inletTemp) / Math.max(shell.inletTemp - tube.inletTemp, 1e-6)
  const ft = lmtdCorrection(lmtd, Math.abs(r), Math.max(0, Math.min(p, 0.99)), geom.shellPasses)

  // ---- Tube-side ----
  // Flow area per pass
  const a_tube_per_pass = Math.PI * di * di / 4
  // Estimate tube count for velocity (will be refined in structural)
  const tubeCountEst = Math.max(1, Math.round(4 * heatLoad / (Math.PI * d_o * L * 500 * lmtd)))
  const tubesPerPass = tubeCountEst / geom.tubePasses
  const v_tube = tube.flowRate / (tube.density * a_tube_per_pass * Math.max(1, tubesPerPass) + 1e-10)

  const re_t = tube.density * v_tube * di / Math.max(tube.viscosity, 1e-10)
  const pr_t = tube.viscosity * tube.specificHeat / Math.max(tube.thermalConductivity, 1e-10)
  const nu_t = tubeNusselt(re_t, pr_t, di, L)
  const h_t = nu_t * tube.thermalConductivity / di

  // ---- Shell-side ----
  // Equivalent diameter based on layout angle
  let de: number
  if (geom.layoutAngle === 30) {
    de = (4 * (0.5 * pitch * pitch * Math.sin(Math.PI / 3) - Math.PI * d_o * d_o / 8)) / (Math.PI * d_o / 2)
  } else if (geom.layoutAngle === 45) {
    de = (4 * (pitch * pitch - Math.PI * d_o * d_o / 4)) / (Math.PI * d_o)
  } else if (geom.layoutAngle === 90) {
    de = (4 * (pitch * pitch - Math.PI * d_o * d_o / 4)) / (Math.PI * d_o)
  } else {
    // 60 degree
    de = (4 * (0.5 * pitch * pitch * Math.sin(Math.PI / 3) - Math.PI * d_o * d_o / 8)) / (Math.PI * d_o / 2)
  }

  // Shell-side flow area
  const Ds_est = d_o * 1.5 * Math.sqrt(tubeCountEst) // rough shell ID estimate
  const a_shell = Ds_est * (pitch - d_o) * (geom.baffleSpacing / 1000) / pitch
  const v_shell = shell.flowRate / (shell.density * Math.max(a_shell, 1e-10))
  const re_s = shell.density * v_shell * de / Math.max(shell.viscosity, 1e-10)
  const pr_s = shell.viscosity * shell.specificHeat / Math.max(shell.thermalConductivity, 1e-10)
  const nu_s = shellNusselt(re_s, pr_s)
  const h_s = nu_s * shell.thermalConductivity / de

  // ---- Overall HTC ----
  const r_wall = d_o * Math.log(d_o / di) / (2 * 50) // tube wall resistance (k ≈ 50 W/m·K for steel)
  const overallInv =
    1 / Math.max(h_t, 1e-10) * (d_o / di) +
    tube.foulingResistance * (d_o / di) +
    r_wall +
    shell.foulingResistance +
    1 / Math.max(h_s, 1e-10)
  const U = 1 / Math.max(overallInv, 1e-10)

  // ---- Areas ----
  const requiredArea = heatLoad / (U * lmtd * Math.max(ft, 0.5))
  const actualArea = tubeCountEst * Math.PI * d_o * L
  const areaMargin = (actualArea - requiredArea) / requiredArea * 100

  return {
    heatLoad,
    lmtd,
    lmtdCorrectionFactor: ft,
    tubeSideHTC: h_t,
    shellSideHTC: h_s,
    overallHTC: U,
    requiredArea,
    actualArea,
    areaMargin,
    heatBalanceError,
    tubeSideRe: re_t,
    shellSideRe: re_s,
    tubeSidePr: pr_t,
    shellSidePr: pr_s,
    tubeSideVelocity: v_tube,
    shellSideVelocity: v_shell,
  }
}
