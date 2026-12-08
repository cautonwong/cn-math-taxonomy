import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { IndustrialInterfaceLab } from "@/widgets/industrial/IndustrialInterfaceLab"

describe("IndustrialInterfaceLab", () => {
  it("renders STM32 minimal system configurator and toggles BOOT0", () => {
    render(
      <MemoryRouter>
        <IndustrialInterfaceLab mode="stm32" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("stm32-boot-mode").textContent).toMatch(/Main Flash/)
    expect(screen.getByTestId("stm32-cload").textContent).toContain("28.0 pF")

    fireEvent.click(screen.getByRole("button", { name: "BOOT0 = 0" }))
    expect(screen.getByTestId("stm32-boot-mode").textContent).toMatch(/Bootloader|bootloader/)
  })

  it("renders RS-485/CAN bus isolation lab and flags unisolated ground offset", () => {
    render(
      <MemoryRouter>
        <IndustrialInterfaceLab mode="rs485-can" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("bus-rterm").textContent).toContain("60 Ω")

    // Uncheck galvanic isolation -> flags 12 V ground offset hazard
    const checkboxes = screen.getAllByRole("checkbox")
    fireEvent.click(checkboxes[2])
    expect(screen.getByTestId("bus-isolation").textContent).toMatch(/危险|Hazard/)
  })

  it("renders TVS & ADC anti-aliasing lab with cutoff and clamp current readouts", () => {
    render(
      <MemoryRouter>
        <IndustrialInterfaceLab mode="tvs-adc" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("adc-fc").textContent).toContain("15.92 kHz")
    expect(screen.getByTestId("tvs-current").textContent).toContain("5.60 mA")
  })
})
