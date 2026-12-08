import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { solveDC, solveTransient, sweepBode } from "@/lab/mna-solver"
import { SANDBOX_PRESETS, formatEng, nextComponentId } from "@/lab/sandbox-presets"
import { SandboxPage } from "@/site/SandboxPage"

describe("sandbox presets and helpers", () => {
  it("all 5 sandbox presets solve cleanly in DC, transient, and AC Bode", () => {
    for (const preset of SANDBOX_PRESETS) {
      const dc = solveDC(preset.components)
      expect(dc.ok, `DC failed for ${preset.id}`).toBe(true)

      const tr = solveTransient(preset.components, preset.transientMs * 1e-3, 60)
      expect(tr.ok, `Transient failed for ${preset.id}`).toBe(true)
      expect(tr.times.length).toBe(61)

      const bode = sweepBode(preset.components, preset.ch2, preset.bodeStartHz, preset.bodeStopHz, 20)
      expect(bode.length).toBeGreaterThanOrEqual(20)
    }

    const divider = SANDBOX_PRESETS.find((p) => p.id === "voltage-divider")!
    const divDC = solveDC(divider.components)
    expect(divDC.nodeVoltages["mid"]).toBeCloseTo(4.0, 2)

    const opamp = SANDBOX_PRESETS.find((p) => p.id === "opamp-noninv")!
    const opDC = solveDC(opamp.components)
    expect(opDC.nodeVoltages["out"]).toBeCloseTo(3.0, 1)
  })

  it("formats engineering prefixes and generates unique component IDs", () => {
    expect(formatEng(1500, "Ω", 1)).toBe("1.5 kΩ")
    expect(formatEng(1e-6, "F", 1)).toBe("1.0 µF")
    expect(nextComponentId("R", SANDBOX_PRESETS[0].components)).toBe("R2")
  })
})

describe("SandboxPage UI", () => {
  it("renders schematic, multimeter, oscilloscope, and switches presets & tabs", () => {
    render(
      <MemoryRouter initialEntries={["/sandbox"]}>
        <SandboxPage />
      </MemoryRouter>,
    )

    // Default preset is RC low-pass (5 V DC steady-state at out)
    expect(screen.getByTestId("multimeter-voltage").textContent).toContain("5.000 V")

    // Switch to voltage divider -> 4.000 V at mid
    fireEvent.click(screen.getByRole("button", { name: /串联分压器|Resistive Voltage Divider/ }))
    expect(screen.getByTestId("multimeter-voltage").textContent).toContain("4.000 V")

    // Add a resistor from the palette
    fireEvent.click(screen.getByRole("button", { name: /R\s*(电阻|Resistor)/ }))
    expect(screen.getByText(/4 (个元件|parts)/)).toBeTruthy()

    // Switch scope to AC Bode tab
    fireEvent.click(screen.getByRole("button", { name: /交流伯德图|AC Bode/ }))
    expect(screen.getByRole("img", { name: /伯德图|Bode plot/ })).toBeTruthy()
  })
})
