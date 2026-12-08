import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { ChemistryLab } from "@/widgets/stem/ChemistryLab"
import { LESSON_TAXONOMY_MAP } from "@/lib/taxonomy-bridge"

describe("ChemistryLab interactive simulations", () => {
  it("displays periodic element electron config and switches elements", () => {
    render(
      <MemoryRouter>
        <ChemistryLab mode="periodic" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("chem-elem-summary").textContent).toContain("Z = 6 · C")
    fireEvent.click(screen.getByRole("button", { name: /29 Cu/ }))
    expect(screen.getByTestId("chem-elem-summary").textContent).toContain("3d¹⁰ 4s¹")
  })

  it("displays 3D VSEPR geometry and switches molecules", () => {
    render(
      <MemoryRouter>
        <ChemistryLab mode="molecules" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("chem-mol-summary").textContent).toContain("CH₄")
    expect(screen.getByTestId("chem-mol-summary").textContent).toContain("109.5°")
    fireEvent.click(screen.getByRole("button", { name: /CO₂/ }))
    expect(screen.getByTestId("chem-mol-summary").textContent).toContain("180°")
  })

  it("computes strong vs weak acid titration equivalence pH and NH3 equilibrium", () => {
    render(
      <MemoryRouter>
        <ChemistryLab mode="titration" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("chem-titration-readout").textContent).toContain("pH = 7.00")
    fireEvent.click(screen.getByRole("button", { name: /醋酸|CH₃COOH/ }))
    expect(screen.getByTestId("chem-titration-readout").textContent).toContain("8.72")
    expect(screen.getByTestId("chem-eq-yield").textContent).toContain("NH₃")
  })

  it("computes Nernst cell potential for Daniell and Fe-Cu cells", () => {
    render(
      <MemoryRouter>
        <ChemistryLab mode="electrochem" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("chem-echem-voltage").textContent).toContain("E° = 1.10 V")
    fireEvent.click(screen.getByRole("button", { name: /Fe-Cu/ }))
    expect(screen.getByTestId("chem-echem-voltage").textContent).toContain("E° = 0.78 V")
  })

  it("maps all 4 chemistry lessons to real cn-math-taxonomy topic IDs", () => {
    for (const key of [
      "chemistry/periodic-table-orbitals",
      "chemistry/molecular-geometry-3d",
      "chemistry/acid-base-equilibrium",
      "chemistry/electrochemistry-cells",
    ]) {
      const topics = LESSON_TAXONOMY_MAP[key] ?? []
      expect(topics.length, key).toBeGreaterThanOrEqual(2)
      expect(topics[0].id.startsWith("cnk_")).toBe(true)
    }
  })
})
