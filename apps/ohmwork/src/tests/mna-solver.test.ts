import { describe, expect, it } from "vitest"
import { solveDiodeLoop } from "@/lab/math"
import { solveAC, solveDC, solveTransient, sweepBode, type CircuitComponent } from "@/lab/mna-solver"

describe("MNA circuit solver (P2.1)", () => {
  it("solves a DC voltage divider with exact node voltages, currents, and power", () => {
    const circuit: CircuitComponent[] = [
      { id: "V1", kind: "V", n1: "vin", n2: "GND", value: 12 },
      { id: "R1", kind: "R", n1: "vin", n2: "vout", value: 3000 },
      { id: "R2", kind: "R", n1: "vout", n2: "GND", value: 1000 },
    ]
    const res = solveDC(circuit)
    expect(res.ok).toBe(true)
    expect(res.nodeVoltages.vin).toBeCloseTo(12, 6)
    expect(res.nodeVoltages.vout).toBeCloseTo(3, 6)
    expect(res.branchCurrents.R1).toBeCloseTo(0.003, 6)
    expect(res.branchCurrents.R2).toBeCloseTo(0.003, 6)
    expect(res.powers.R1).toBeCloseTo(0.027, 6)
    expect(res.powers.R2).toBeCloseTo(0.009, 6)
  })

  it("solves an unbalanced Wheatstone bridge accurately", () => {
    const circuit: CircuitComponent[] = [
      { id: "Vs", kind: "V", n1: "top", n2: "0", value: 10 },
      { id: "R1", kind: "R", n1: "top", n2: "a", value: 1000 },
      { id: "R2", kind: "R", n1: "a", n2: "0", value: 1000 },
      { id: "R3", kind: "R", n1: "top", n2: "b", value: 1000 },
      { id: "R4", kind: "R", n1: "b", n2: "0", value: 3000 },
    ]
    const res = solveDC(circuit)
    expect(res.ok).toBe(true)
    expect(res.nodeVoltages.a).toBeCloseTo(5, 5)
    expect(res.nodeVoltages.b).toBeCloseTo(7.5, 5)
  })

  it("solves a nonlinear diode + resistor loop matching solveDiodeLoop", () => {
    const vs = 5
    const r = 330
    const ref = solveDiodeLoop(vs, r)
    const res = solveDC([
      { id: "V1", kind: "V", n1: "in", n2: "0", value: vs },
      { id: "R1", kind: "R", n1: "in", n2: "anode", value: r },
      { id: "D1", kind: "D", n1: "anode", n2: "0", value: 0 },
    ])
    expect(res.ok).toBe(true)
    expect(res.nodeVoltages.anode).toBeCloseTo(ref.vd, 4)
    expect(res.branchCurrents.R1).toBeCloseTo(ref.id, 5)
  })

  it("solves an inverting op-amp stage with gain -R2/R1", () => {
    const res = solveDC([
      { id: "Vin", kind: "V", n1: "in", n2: "0", value: 1 },
      { id: "R1", kind: "R", n1: "in", n2: "inv", value: 1000 },
      { id: "R2", kind: "R", n1: "inv", n2: "out", value: 4700 },
      { id: "U1", kind: "OPAMP", n1: "0", n2: "inv", nOut: "out", value: 1e6 },
    ])
    expect(res.ok).toBe(true)
    expect(res.nodeVoltages.out).toBeCloseTo(-4.7, 3)
  })

  it("solves AC phasor and Bode sweep for an RC low-pass filter (-3.01 dB, -45 deg at fc)", () => {
    const R = 1000
    const C = 100e-9
    const fc = 1 / (2 * Math.PI * R * C)
    const circuit: CircuitComponent[] = [
      { id: "Vin", kind: "V", n1: "in", n2: "0", value: 0, acMag: 1, acPhaseDeg: 0 },
      { id: "R1", kind: "R", n1: "in", n2: "out", value: R },
      { id: "C1", kind: "C", n1: "out", n2: "0", value: C },
    ]
    const ac = solveAC(circuit, fc)
    expect(ac.ok).toBe(true)
    expect(ac.nodePhasors.out.mag).toBeCloseTo(Math.SQRT1_2, 4)
    expect(ac.nodePhasors.out.db).toBeCloseTo(-3.0103, 2)
    expect(ac.nodePhasors.out.phaseDeg).toBeCloseTo(-45, 2)

    const bode = sweepBode(circuit, "out", 10, 100_000, 10)
    expect(bode.length).toBeGreaterThan(30)
    expect(bode[0].db).toBeCloseTo(0, 1)
    expect(bode[bode.length - 1].db).toBeLessThan(-30)
  })

  it("simulates RC step response transient reaching ~63.2% of Vs at t = RC", () => {
    const R = 1000
    const C = 1e-6 // tau = 1 ms
    const tau = R * C
    const tr = solveTransient(
      [
        { id: "V1", kind: "V", n1: "in", n2: "0", value: 5 },
        { id: "R1", kind: "R", n1: "in", n2: "vc", value: R },
        { id: "C1", kind: "C", n1: "vc", n2: "0", value: C },
      ],
      tau,
      400,
    )
    expect(tr.ok).toBe(true)
    const vFinal = tr.waveforms.vc[tr.waveforms.vc.length - 1]
    expect(vFinal).toBeCloseTo(5 * (1 - Math.exp(-1)), 2)
  })

  it("returns ok=false gracefully on shorted ideal voltage sources", () => {
    const res = solveDC([
      { id: "V1", kind: "V", n1: "a", n2: "0", value: 5 },
      { id: "V2", kind: "V", n1: "a", n2: "0", value: 3 },
    ])
    expect(res.ok).toBe(false)
    expect(res.error).toBeTruthy()
  })
})
