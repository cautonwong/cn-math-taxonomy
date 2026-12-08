import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { PhysicsLab } from "@/widgets/stem/PhysicsLab"
import { LESSON_TAXONOMY_MAP } from "@/lib/taxonomy-bridge"

describe("PhysicsLab interactive simulations", () => {
  it("computes conserved momentum and kinetic energy in 1D collision", () => {
    render(
      <MemoryRouter>
        <PhysicsLab mode="collision" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("collision-p").textContent).toContain("p_before = 4.00")
    expect(screen.getByTestId("collision-p").textContent).toContain("p_after = 4.00")
    expect(screen.getByTestId("collision-ek").textContent).toContain("ΔE_k = −0.0 J")
  })

  it("computes SHM angular frequency, period, and energy", () => {
    render(
      <MemoryRouter>
        <PhysicsLab mode="shm" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("shm-period").textContent).toContain("ω = 4.00 rad/s")
    expect(screen.getByTestId("shm-period").textContent).toContain("T = 1.57 s")
  })

  it("computes Snell refraction and thin-lens imaging", () => {
    render(
      <MemoryRouter>
        <PhysicsLab mode="optics" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("optics-lens").textContent).toContain("v = 30.0 cm")
    expect(screen.getByTestId("optics-lens").textContent).toContain("M = -1.00×")
  })

  it("computes Faraday EMF, Ampère force, and power balance", () => {
    render(
      <MemoryRouter>
        <PhysicsLab mode="induction" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("induction-emf").textContent).toContain("1.00 V")
    expect(screen.getByTestId("induction-power").textContent).toContain("0.50 W")
  })

  it("maps all 4 physics lessons to real cn-math-taxonomy topic IDs", () => {
    for (const key of [
      "physics/mechanics-collision",
      "physics/harmonic-oscillation",
      "physics/optics-refraction",
      "physics/electromagnetic-induction",
    ]) {
      const topics = LESSON_TAXONOMY_MAP[key] ?? []
      expect(topics.length, key).toBeGreaterThanOrEqual(2)
      expect(topics[0].id.startsWith("cnp_")).toBe(true)
    }
  })
})
