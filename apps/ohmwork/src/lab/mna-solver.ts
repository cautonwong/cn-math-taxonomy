/**
 * Lightweight Modified Nodal Analysis (MNA) circuit solver for Ohmwork.
 * Supports:
 * - DC operating point (R, C open, L short, V, I, Shockley Diode via Newton-Raphson, Op-Amp)
 * - AC small-signal phasor analysis & logarithmic Bode sweep (R, C, L, V, I, Op-Amp)
 * - Transient step-response simulation via Backward Euler companion models (R, C, L, V, I)
 */

export type ComponentKind = "R" | "C" | "L" | "V" | "I" | "D" | "OPAMP"

export interface CircuitComponent {
  id: string
  kind: ComponentKind
  /** Positive / first terminal node name ("0" or "GND" is reference ground). */
  n1: string
  /** Negative / second terminal node name. */
  n2: string
  /** Output node name (only for OPAMP: n1 = V+, n2 = V-, nOut = Vout). */
  nOut?: string
  /** Primary value: R(Ω), C(F), L(H), V(V DC), I(A DC), OPAMP open-loop gain (default 1e5). */
  value: number
  /** AC source magnitude (default 1 V for V sources in AC analysis if acMag omitted). */
  acMag?: number
  /** AC source phase in degrees (default 0). */
  acPhaseDeg?: number
  /** Diode saturation current Is (default 1e-12 A). */
  is?: number
  /** Diode thermal voltage * ideality factor n*Vt (default 0.05 V). */
  nVt?: number
}

export interface DCSolution {
  ok: boolean
  nodeVoltages: Record<string, number>
  branchCurrents: Record<string, number>
  powers: Record<string, number>
  iterations?: number
  error?: string
}

export interface Complex {
  re: number
  im: number
}

export interface Phasor extends Complex {
  mag: number
  phaseDeg: number
  db: number
}

export interface ACSolution {
  ok: boolean
  freqHz: number
  nodePhasors: Record<string, Phasor>
  error?: string
}

export interface BodePoint {
  freqHz: number
  mag: number
  db: number
  phaseDeg: number
}

export interface TransientSolution {
  ok: boolean
  times: number[]
  waveforms: Record<string, number[]>
  error?: string
}

const GMIN = 1e-12
const L_DC_RESISTANCE = 1e-6

function normNode(name: string): string {
  const s = name.trim()
  return s === "0" || s.toUpperCase() === "GND" ? "0" : s
}

function collectNodes(components: CircuitComponent[]): string[] {
  const set = new Set<string>()
  for (const c of components) {
    for (const raw of [c.n1, c.n2, c.nOut]) {
      if (!raw) continue
      const n = normNode(raw)
      if (n !== "0") set.add(n)
    }
  }
  return Array.from(set).sort()
}

/** Real Gaussian elimination with partial pivoting. Returns null if singular. */
export function solveRealLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = b.length
  if (n === 0) return []
  const M = A.map((row, i) => [...row, b[i]])

  for (let col = 0; col < n; col++) {
    let pivotRow = col
    let maxAbs = Math.abs(M[col][col])
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col])
      if (v > maxAbs) {
        maxAbs = v
        pivotRow = r
      }
    }
    if (maxAbs < 1e-15 || !Number.isFinite(maxAbs)) return null
    if (pivotRow !== col) {
      const tmp = M[col]
      M[col] = M[pivotRow]
      M[pivotRow] = tmp
    }
    const pivot = M[col][col]
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / pivot
      if (factor === 0) continue
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c]
      }
    }
  }

  const x = new Array<number>(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n]
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * x[j]
    }
    x[i] = sum / M[i][i]
    if (!Number.isFinite(x[i])) return null
  }
  return x
}

const cAdd = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im })
const cSub = (a: Complex, b: Complex): Complex => ({ re: a.re - b.re, im: a.im - b.im })
const cMul = (a: Complex, b: Complex): Complex => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re })
const cAbs = (a: Complex): number => Math.hypot(a.re, a.im)
const cDiv = (a: Complex, b: Complex): Complex => {
  const denom = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / denom, im: (a.im * b.re - a.re * b.im) / denom }
}

/** Complex Gaussian elimination with partial pivoting. */
export function solveComplexLinearSystem(A: Complex[][], b: Complex[]): Complex[] | null {
  const n = b.length
  if (n === 0) return []
  const M: Complex[][] = A.map((row, i) => [...row.map((c) => ({ ...c })), { ...b[i] }])

  for (let col = 0; col < n; col++) {
    let pivotRow = col
    let maxAbs = cAbs(M[col][col])
    for (let r = col + 1; r < n; r++) {
      const v = cAbs(M[r][col])
      if (v > maxAbs) {
        maxAbs = v
        pivotRow = r
      }
    }
    if (maxAbs < 1e-15 || !Number.isFinite(maxAbs)) return null
    if (pivotRow !== col) {
      const tmp = M[col]
      M[col] = M[pivotRow]
      M[pivotRow] = tmp
    }
    const pivot = M[col][col]
    for (let r = col + 1; r < n; r++) {
      const factor = cDiv(M[r][col], pivot)
      if (factor.re === 0 && factor.im === 0) continue
      for (let c = col; c <= n; c++) {
        M[r][c] = cSub(M[r][c], cMul(factor, M[col][c]))
      }
    }
  }

  const x: Complex[] = Array.from({ length: n }, () => ({ re: 0, im: 0 }))
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n]
    for (let j = i + 1; j < n; j++) {
      sum = cSub(sum, cMul(M[i][j], x[j]))
    }
    x[i] = cDiv(sum, M[i][i])
    if (!Number.isFinite(x[i].re) || !Number.isFinite(x[i].im)) return null
  }
  return x
}

function stampRealConductance(A: number[][], i1: number, i2: number, g: number) {
  if (i1 >= 0) A[i1][i1] += g
  if (i2 >= 0) A[i2][i2] += g
  if (i1 >= 0 && i2 >= 0) {
    A[i1][i2] -= g
    A[i2][i1] -= g
  }
}

function stampRealCurrent(z: number[], i1: number, i2: number, currentFromN1ToN2: number) {
  if (i1 >= 0) z[i1] -= currentFromN1ToN2
  if (i2 >= 0) z[i2] += currentFromN1ToN2
}

/**
 * DC Operating Point solver using MNA + damped Newton-Raphson for nonlinear diodes.
 */
export function solveDC(components: CircuitComponent[]): DCSolution {
  const nodes = collectNodes(components)
  const nodeIdx = new Map<string, number>(nodes.map((n, i) => [n, i]))
  const idxOf = (raw?: string) => {
    if (!raw) return -1
    const n = normNode(raw)
    return n === "0" ? -1 : (nodeIdx.get(n) ?? -1)
  }

  const vSources = components.filter((c) => c.kind === "V" || c.kind === "OPAMP")
  const hasDiodes = components.some((c) => c.kind === "D")
  const N = nodes.length
  const M = vSources.length
  const size = N + M

  if (size === 0) {
    return { ok: true, nodeVoltages: { "0": 0 }, branchCurrents: {}, powers: {}, iterations: 1 }
  }

  let xPrev = new Array<number>(size).fill(0)
  const maxIter = hasDiodes ? 80 : 1
  let solvedX: number[] | null = null
  let iterations = 0

  for (let iter = 0; iter < maxIter; iter++) {
    iterations = iter + 1
    const A: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0))
    const z = new Array<number>(size).fill(0)

    // Small GMIN to ground prevents singular matrices for floating capacitive nodes
    for (let i = 0; i < N; i++) A[i][i] += GMIN

    let vsRow = N
    for (const c of components) {
      const i1 = idxOf(c.n1)
      const i2 = idxOf(c.n2)

      if (c.kind === "R") {
        if (c.value <= 0) return { ok: false, nodeVoltages: {}, branchCurrents: {}, powers: {}, error: `Invalid resistance on ${c.id}` }
        stampRealConductance(A, i1, i2, 1 / c.value)
      } else if (c.kind === "C") {
        // Open circuit in DC (only GMIN leakage)
        stampRealConductance(A, i1, i2, GMIN)
      } else if (c.kind === "L") {
        // Near-short in DC
        stampRealConductance(A, i1, i2, 1 / L_DC_RESISTANCE)
      } else if (c.kind === "I") {
        // Positive I flows from n1 -> n2
        stampRealCurrent(z, i1, i2, c.value)
      } else if (c.kind === "V") {
        if (i1 >= 0) {
          A[i1][vsRow] += 1
          A[vsRow][i1] += 1
        }
        if (i2 >= 0) {
          A[i2][vsRow] -= 1
          A[vsRow][i2] -= 1
        }
        z[vsRow] = c.value
        vsRow++
      } else if (c.kind === "OPAMP") {
        // Vout = gain * (V+ - V-)  =>  Vout - gain*V+ + gain*V- = 0
        const iOut = idxOf(c.nOut)
        const gain = c.value > 0 ? c.value : 1e5
        if (iOut >= 0) {
          A[iOut][vsRow] += 1
          A[vsRow][iOut] += 1
        }
        if (i1 >= 0) A[vsRow][i1] -= gain
        if (i2 >= 0) A[vsRow][i2] += gain
        z[vsRow] = 0
        vsRow++
      } else if (c.kind === "D") {
        const is = c.is ?? 1e-12
        const nVt = c.nVt ?? 0.05
        const v1 = i1 >= 0 ? xPrev[i1] : 0
        const v2 = i2 >= 0 ? xPrev[i2] : 0
        const vd = Math.max(-5, Math.min(1.5, v1 - v2))
        const expTerm = Math.exp(Math.min(40, vd / nVt))
        const id = is * (expTerm - 1)
        const gd = Math.max(GMIN, (is / nVt) * expTerm)
        const ieq = id - gd * vd
        stampRealConductance(A, i1, i2, gd)
        stampRealCurrent(z, i1, i2, ieq)
      }
    }

    const xNext = solveRealLinearSystem(A, z)
    if (!xNext) {
      return { ok: false, nodeVoltages: {}, branchCurrents: {}, powers: {}, error: "Singular circuit matrix (check ground or short circuits)" }
    }

    // Damped update for nonlinear diode stability
    let maxDelta = 0
    for (let i = 0; i < size; i++) {
      const diff = xNext[i] - xPrev[i]
      const step = hasDiodes && i < N ? Math.max(-0.25, Math.min(0.25, diff)) : diff
      xPrev[i] = xPrev[i] + step
      maxDelta = Math.max(maxDelta, Math.abs(diff))
    }
    solvedX = xPrev
    if (!hasDiodes || maxDelta < 1e-9) break
  }

  if (!solvedX) {
    return { ok: false, nodeVoltages: {}, branchCurrents: {}, powers: {}, error: "DC solver failed to converge" }
  }

  const nodeVoltages: Record<string, number> = { "0": 0 }
  nodes.forEach((n, i) => {
    nodeVoltages[n] = solvedX![i]
  })

  const branchCurrents: Record<string, number> = {}
  const powers: Record<string, number> = {}
  let vsIdx = N
  for (const c of components) {
    const v1 = nodeVoltages[normNode(c.n1)] ?? 0
    const v2 = nodeVoltages[normNode(c.n2)] ?? 0
    const dv = v1 - v2
    let curr = 0
    if (c.kind === "R") {
      curr = dv / c.value
    } else if (c.kind === "L") {
      curr = dv / L_DC_RESISTANCE
    } else if (c.kind === "C") {
      curr = dv * GMIN
    } else if (c.kind === "I") {
      curr = c.value
    } else if (c.kind === "V" || c.kind === "OPAMP") {
      curr = solvedX[vsIdx++]
    } else if (c.kind === "D") {
      const is = c.is ?? 1e-12
      const nVt = c.nVt ?? 0.05
      curr = is * (Math.exp(Math.min(40, dv / nVt)) - 1)
    }
    branchCurrents[c.id] = curr
    powers[c.id] = dv * curr
  }

  return { ok: true, nodeVoltages, branchCurrents, powers, iterations }
}

/**
 * AC small-signal phasor solver at a single frequency (Hz).
 */
export function solveAC(components: CircuitComponent[], freqHz: number): ACSolution {
  if (!Number.isFinite(freqHz) || freqHz <= 0) {
    return { ok: false, freqHz, nodePhasors: {}, error: "Frequency must be > 0 Hz" }
  }
  const omega = 2 * Math.PI * freqHz
  const nodes = collectNodes(components)
  const nodeIdx = new Map<string, number>(nodes.map((n, i) => [n, i]))
  const idxOf = (raw?: string) => {
    if (!raw) return -1
    const n = normNode(raw)
    return n === "0" ? -1 : (nodeIdx.get(n) ?? -1)
  }

  const vSources = components.filter((c) => c.kind === "V" || c.kind === "OPAMP")
  const N = nodes.length
  const M = vSources.length
  const size = N + M

  const A: Complex[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({ re: 0, im: 0 })),
  )
  const z: Complex[] = Array.from({ length: size }, () => ({ re: 0, im: 0 }))

  for (let i = 0; i < N; i++) A[i][i].re += GMIN

  const stampY = (i1: number, i2: number, y: Complex) => {
    if (i1 >= 0) A[i1][i1] = cAdd(A[i1][i1], y)
    if (i2 >= 0) A[i2][i2] = cAdd(A[i2][i2], y)
    if (i1 >= 0 && i2 >= 0) {
      A[i1][i2] = cSub(A[i1][i2], y)
      A[i2][i1] = cSub(A[i2][i1], y)
    }
  }

  let vsRow = N
  for (const c of components) {
    const i1 = idxOf(c.n1)
    const i2 = idxOf(c.n2)

    if (c.kind === "R") {
      stampY(i1, i2, { re: 1 / c.value, im: 0 })
    } else if (c.kind === "C") {
      stampY(i1, i2, { re: 0, im: omega * c.value })
    } else if (c.kind === "L") {
      stampY(i1, i2, { re: 0, im: -1 / (omega * c.value) })
    } else if (c.kind === "I") {
      const mag = c.acMag ?? c.value
      const rad = ((c.acPhaseDeg ?? 0) * Math.PI) / 180
      const phasor = { re: mag * Math.cos(rad), im: mag * Math.sin(rad) }
      if (i1 >= 0) z[i1] = cSub(z[i1], phasor)
      if (i2 >= 0) z[i2] = cAdd(z[i2], phasor)
    } else if (c.kind === "V") {
      if (i1 >= 0) {
        A[i1][vsRow].re += 1
        A[vsRow][i1].re += 1
      }
      if (i2 >= 0) {
        A[i2][vsRow].re -= 1
        A[vsRow][i2].re -= 1
      }
      const mag = c.acMag ?? 1
      const rad = ((c.acPhaseDeg ?? 0) * Math.PI) / 180
      z[vsRow] = { re: mag * Math.cos(rad), im: mag * Math.sin(rad) }
      vsRow++
    } else if (c.kind === "OPAMP") {
      const iOut = idxOf(c.nOut)
      const gain = c.value > 0 ? c.value : 1e5
      if (iOut >= 0) {
        A[iOut][vsRow].re += 1
        A[vsRow][iOut].re += 1
      }
      if (i1 >= 0) A[vsRow][i1].re -= gain
      if (i2 >= 0) A[vsRow][i2].re += gain
      z[vsRow] = { re: 0, im: 0 }
      vsRow++
    }
  }

  const x = solveComplexLinearSystem(A, z)
  if (!x) {
    return { ok: false, freqHz, nodePhasors: {}, error: "Singular AC matrix" }
  }

  const nodePhasors: Record<string, Phasor> = {
    "0": { re: 0, im: 0, mag: 0, phaseDeg: 0, db: -Infinity },
  }
  nodes.forEach((n, i) => {
    const c = x[i]
    const mag = cAbs(c)
    const phaseDeg = (Math.atan2(c.im, c.re) * 180) / Math.PI
    const db = mag > 0 ? 20 * Math.log10(mag) : -Infinity
    nodePhasors[n] = { re: c.re, im: c.im, mag, phaseDeg, db }
  })

  return { ok: true, freqHz, nodePhasors }
}

/**
 * Logarithmic AC Bode sweep for a target output node.
 */
export function sweepBode(
  components: CircuitComponent[],
  outputNode: string,
  fStartHz: number,
  fStopHz: number,
  pointsPerDecade = 12,
): BodePoint[] {
  const target = normNode(outputNode)
  const decades = Math.max(0.1, Math.log10(fStopHz / fStartHz))
  const totalPoints = Math.max(2, Math.round(decades * pointsPerDecade) + 1)
  const pts: BodePoint[] = []

  for (let k = 0; k < totalPoints; k++) {
    const f = fStartHz * Math.pow(fStopHz / fStartHz, k / (totalPoints - 1))
    const res = solveAC(components, f)
    const p = res.nodePhasors[target]
    if (res.ok && p) {
      pts.push({ freqHz: f, mag: p.mag, db: p.db, phaseDeg: p.phaseDeg })
    }
  }
  return pts
}

/**
 * Backward-Euler transient solver for linear R/C/L/V/I step-response waveforms (zero initial energy).
 */
export function solveTransient(
  components: CircuitComponent[],
  durationS: number,
  steps = 200,
): TransientSolution {
  if (durationS <= 0 || steps < 2) {
    return { ok: false, times: [], waveforms: {}, error: "Invalid transient parameters" }
  }
  const dt = durationS / steps
  const nodes = collectNodes(components)
  const nodeIdx = new Map<string, number>(nodes.map((n, i) => [n, i]))
  const idxOf = (raw?: string) => {
    if (!raw) return -1
    const n = normNode(raw)
    return n === "0" ? -1 : (nodeIdx.get(n) ?? -1)
  }

  const vSources = components.filter((c) => c.kind === "V" || c.kind === "OPAMP")
  const N = nodes.length
  const M = vSources.length
  const size = N + M

  const times: number[] = [0]
  const waveforms: Record<string, number[]> = { "0": [0] }
  for (const n of nodes) waveforms[n] = [0]

  // State memory: previous capacitor voltages and inductor currents
  const capV = new Map<string, number>()
  const indI = new Map<string, number>()
  for (const c of components) {
    if (c.kind === "C") capV.set(c.id, 0)
    if (c.kind === "L") indI.set(c.id, 0)
  }

  for (let step = 1; step <= steps; step++) {
    const A: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0))
    const z = new Array<number>(size).fill(0)
    for (let i = 0; i < N; i++) A[i][i] += GMIN

    let vsRow = N
    for (const c of components) {
      const i1 = idxOf(c.n1)
      const i2 = idxOf(c.n2)

      if (c.kind === "R") {
        stampRealConductance(A, i1, i2, 1 / c.value)
      } else if (c.kind === "C") {
        // Backward Euler: i(t) = (C/dt)*v(t) - (C/dt)*v(t-dt)
        const gEq = c.value / dt
        const vPrev = capV.get(c.id) ?? 0
        stampRealConductance(A, i1, i2, gEq)
        stampRealCurrent(z, i1, i2, -gEq * vPrev)
      } else if (c.kind === "L") {
        // Backward Euler: i(t) = (dt/L)*v(t) + i(t-dt)
        const gEq = dt / c.value
        const iPrev = indI.get(c.id) ?? 0
        stampRealConductance(A, i1, i2, gEq)
        stampRealCurrent(z, i1, i2, iPrev)
      } else if (c.kind === "I") {
        stampRealCurrent(z, i1, i2, c.value)
      } else if (c.kind === "V") {
        if (i1 >= 0) {
          A[i1][vsRow] += 1
          A[vsRow][i1] += 1
        }
        if (i2 >= 0) {
          A[i2][vsRow] -= 1
          A[vsRow][i2] -= 1
        }
        z[vsRow] = c.value
        vsRow++
      } else if (c.kind === "OPAMP") {
        const iOut = idxOf(c.nOut)
        const gain = c.value > 0 ? c.value : 1e5
        if (iOut >= 0) {
          A[iOut][vsRow] += 1
          A[vsRow][iOut] += 1
        }
        if (i1 >= 0) A[vsRow][i1] -= gain
        if (i2 >= 0) A[vsRow][i2] += gain
        z[vsRow] = 0
        vsRow++
      }
    }

    const x = solveRealLinearSystem(A, z)
    if (!x) return { ok: false, times, waveforms, error: "Singular transient matrix" }

    times.push(step * dt)
    waveforms["0"].push(0)
    nodes.forEach((n, i) => waveforms[n].push(x[i]))

    for (const c of components) {
      const i1 = idxOf(c.n1)
      const i2 = idxOf(c.n2)
      const dv = (i1 >= 0 ? x[i1] : 0) - (i2 >= 0 ? x[i2] : 0)
      if (c.kind === "C") {
        capV.set(c.id, dv)
      } else if (c.kind === "L") {
        const prev = indI.get(c.id) ?? 0
        indI.set(c.id, prev + (dt / c.value) * dv)
      }
    }
  }

  return { ok: true, times, waveforms }
}
