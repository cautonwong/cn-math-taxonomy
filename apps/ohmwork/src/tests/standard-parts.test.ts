import { describe, expect, it } from "vitest"
import { matchStandardValue, recommendResistorPackage } from "@/lib/standard-parts"

describe("E24/E96 standard parts & power derating (P1.3)", () => {
  it("matches E24 and E96 values accurately across decades", () => {
    const mE24 = matchStandardValue(3140, "E24")
    expect(mE24.value).toBe(3000)
    expect(mE24.errorPct).toBeCloseTo(-4.46, 1)

    const mE96 = matchStandardValue(3140, "E96")
    expect(mE96.value).toBe(3160)
    expect(Math.abs(mE96.errorPct)).toBeLessThan(1.0)
    expect(mE96.errorLabel).toBe("+0.6%")
  })

  it("handles exact standard values with 0.0% error", () => {
    const exact = matchStandardValue(4700, "E24")
    expect(exact.value).toBe(4700)
    expect(exact.errorLabel).toBe("0.0%")
  })

  it("recommends resistor packages with at least 2x thermal derating margin", () => {
    expect(recommendResistorPackage(0.02, "zh")).toContain("0402")
    expect(recommendResistorPackage(0.055, "zh")).toContain("0805")
    expect(recommendResistorPackage(0.1, "zh")).toContain("1/4 W")
    expect(recommendResistorPackage(0.4, "en")).toContain("1 W")
    expect(recommendResistorPackage(3.0, "zh")).toContain("6 W")
  })
})
