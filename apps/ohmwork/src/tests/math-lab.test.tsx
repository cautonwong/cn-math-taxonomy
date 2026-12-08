import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { MathLab } from "@/widgets/stem/MathLab"
import { LESSON_TAXONOMY_MAP } from "@/lib/taxonomy-bridge"

describe("MathLab interactive simulations", () => {
  it("computes derivative slope and Riemann sum vs exact integral", () => {
    render(
      <MemoryRouter>
        <MathLab mode="calculus" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("calc-deriv").textContent).toContain("f'(2.0) = 2.00")
    expect(screen.getByTestId("calc-int").textContent).toContain("Exact ∫₀⁴ = 14.667")
  })

  it("computes ellipse eccentricity and switches to hyperbola", () => {
    render(
      <MemoryRouter>
        <MathLab mode="conics" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("conics-ecc").textContent).toContain("e = c/a = 0.800")
    fireEvent.click(screen.getByRole("button", { name: /双曲线|Hyperbola/ }))
    expect(screen.getByTestId("conics-ecc").textContent).toContain("1.166")
  })

  it("computes 3D vector dot product, 90 deg angle, and cross product", () => {
    render(
      <MemoryRouter>
        <MathLab mode="vectors" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("vec-dot").textContent).toContain("a·b = 0")
    expect(screen.getByTestId("vec-dot").textContent).toContain("90.0°")
    expect(screen.getByTestId("vec-cross").textContent).toContain("(2, 4, -5)")
  })

  it("computes binomial expectation and variance", () => {
    render(
      <MemoryRouter>
        <MathLab mode="probability" />
      </MemoryRouter>,
    )
    expect(screen.getByTestId("prob-stats").textContent).toContain("E(X) = np = 6.00")
    expect(screen.getByTestId("prob-stats").textContent).toContain("D(X) = 3.00")
  })

  it("maps all 4 math lessons to real cn-math-taxonomy topic IDs", () => {
    for (const key of [
      "math/calculus-derivative-integral",
      "math/conic-sections",
      "math/vectors-3d-geometry",
      "math/probability-distributions",
    ]) {
      const topics = LESSON_TAXONOMY_MAP[key] ?? []
      expect(topics.length, key).toBeGreaterThanOrEqual(2)
      expect(topics[0].id.startsWith("cnm_")).toBe(true)
    }
  })
})
