import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { FAULT_SCENARIOS, evaluateFaultScenario, type FaultScenarioId } from "@/lab/fault-engine"
import { FaultLabWidget } from "@/widgets/FaultLabWidget"

describe("fault-engine MNA evaluation", () => {
  it("evaluates all 5 scenarios across healthy, real-device, and fault modes", () => {
    const ids: FaultScenarioId[] = ["voltage-divider", "rc-lowpass", "opamp-noninv", "diode-limiter", "power-rail"]
    for (const id of ids) {
      const sc = FAULT_SCENARIOS[id]
      const healthy = evaluateFaultScenario(sc, false, "healthy")
      const real = evaluateFaultScenario(sc, true, "healthy")
      const faulted = evaluateFaultScenario(sc, false, sc.challenge.hiddenFault)

      expect(Object.keys(healthy.actualVoltages).length).toBeGreaterThan(0)
      expect(Object.keys(real.actualVoltages).length).toBeGreaterThan(0)
      expect(Object.keys(faulted.actualVoltages).length).toBeGreaterThan(0)
    }

    // Specific physical checks
    const divOpen = evaluateFaultScenario(FAULT_SCENARIOS["voltage-divider"], false, "open-lower")
    expect(divOpen.actualVoltages["out"]).toBeGreaterThan(11.9)

    const divReal = evaluateFaultScenario(FAULT_SCENARIOS["voltage-divider"], true, "healthy")
    expect(divReal.actualVoltages["out"]).toBeLessThan(4.0)

    const rcShort = evaluateFaultScenario(FAULT_SCENARIOS["rc-lowpass"], false, "cap-short")
    expect(rcShort.actualVoltages["out"]).toBeLessThan(0.05)

    const opOpen = evaluateFaultScenario(FAULT_SCENARIOS["opamp-noninv"], false, "open-lower")
    expect(opOpen.actualVoltages["out"]).toBeCloseTo(1.0, 1)

    const diodeRev = evaluateFaultScenario(FAULT_SCENARIOS["diode-limiter"], false, "reversed-diode")
    expect(diodeRev.actualVoltages["anode"]).toBeGreaterThan(4.9)
  })
})

describe("FaultLabWidget UI", () => {
  it("toggles real-device mode, injects faults, and grades the board-repair challenge", () => {
    render(
      <MemoryRouter initialEntries={["/learn/basics/voltage-divider"]}>
        <FaultLabWidget scenario="voltage-divider" />
      </MemoryRouter>,
    )

    // Ideal healthy Vout = 4.00 V
    expect(screen.getByTestId("tp-out").textContent).toBe("4.00 V")

    // Inject R2 open fault -> Vout jumps to 12.00 V
    fireEvent.click(screen.getByRole("button", { name: /R2 开路|R2 Open/ }))
    expect(screen.getByTestId("tp-out").textContent).toBe("12.00 V")

    // Switch to board-repair challenge and submit correct diagnosis
    fireEvent.click(screen.getByRole("button", { name: /修板子排障题|Board Repair/ }))
    fireEvent.click(screen.getByRole("button", { name: /下臂电阻 R2 开路|Lower resistor R2 is open/ }))
    fireEvent.click(screen.getByRole("button", { name: /提交诊断结果|Check Diagnosis/ }))
    expect(screen.getByTestId("repair-verdict").textContent).toMatch(/诊断正确|Correct diagnosis/)
  })
})
