export type ESeries = "E24" | "E96"

export const E24_MANTISSAS = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0,
  2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3,
  4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1,
] as const

export const E96_MANTISSAS = [
  1.00, 1.02, 1.05, 1.07, 1.10, 1.13, 1.15, 1.18, 1.21, 1.24, 1.27, 1.30,
  1.33, 1.37, 1.40, 1.43, 1.47, 1.50, 1.54, 1.58, 1.62, 1.65, 1.69, 1.74,
  1.78, 1.82, 1.87, 1.91, 1.96, 2.00, 2.05, 2.10, 2.15, 2.21, 2.26, 2.32,
  2.37, 2.43, 2.49, 2.55, 2.61, 2.67, 2.74, 2.80, 2.87, 2.94, 3.01, 3.09,
  3.16, 3.24, 3.32, 3.40, 3.48, 3.57, 3.65, 3.74, 3.83, 3.92, 4.02, 4.12,
  4.22, 4.32, 4.42, 4.53, 4.64, 4.75, 4.87, 4.99, 5.11, 5.23, 5.36, 5.49,
  5.62, 5.76, 5.90, 6.04, 6.19, 6.34, 6.49, 6.65, 6.81, 6.98, 7.15, 7.32,
  7.50, 7.68, 7.87, 8.06, 8.25, 8.45, 8.66, 8.87, 9.09, 9.31, 9.53, 9.76,
] as const

export interface StandardMatch {
  value: number
  series: ESeries
  /** Signed percentage error: (matched - target) / target * 100. */
  errorPct: number
  /** Compact signed percentage string such as "+0.6%" or "0.0%". */
  errorLabel: string
}

/**
 * Finds the nearest standard component value in E24 (5%) or E96 (1%) across any decade.
 */
export function matchStandardValue(target: number, series: ESeries): StandardMatch {
  if (!Number.isFinite(target) || target <= 0) {
    return { value: 0, series, errorPct: 0, errorLabel: "0.0%" }
  }
  const table = series === "E96" ? E96_MANTISSAS : E24_MANTISSAS
  const exp = Math.floor(Math.log10(target))
  let best = table[0] * 10 ** exp
  let bestRel = Infinity

  for (const d of [-1, 0, 1]) {
    const scale = 10 ** (exp + d)
    for (const m of table) {
      const candidate = Number((m * scale).toPrecision(6))
      const rel = Math.abs(candidate - target) / target
      if (rel < bestRel) {
        bestRel = rel
        best = candidate
      }
    }
  }

  const errorPct = ((best - target) / target) * 100
  const rounded = Math.abs(errorPct) < 0.05 ? 0 : errorPct
  const sign = rounded > 0 ? "+" : ""
  return {
    value: best,
    series,
    errorPct,
    errorLabel: `${sign}${rounded.toFixed(1)}%`,
  }
}

/**
 * Recommends a standard resistor power rating and SMD package with at least 2x thermal derating margin.
 */
export function recommendResistorPackage(watts: number, locale: "zh" | "en"): string {
  if (!Number.isFinite(watts) || watts <= 0) {
    return locale === "en" ? "0603 (1/10 W)" : "0603（1/10 W）"
  }
  const required = watts * 2
  const tiers: { maxW: number; zh: string; en: string }[] = [
    { maxW: 0.0625, zh: "0402 / 0603（1/16 W 以上，≥2× 余量）", en: "0402 / 0603 (≥1/16 W, ≥2× margin)" },
    { maxW: 0.1, zh: "0603（1/10 W，≥2× 余量）", en: "0603 (1/10 W, ≥2× margin)" },
    { maxW: 0.125, zh: "0805（1/8 W，≥2× 余量）", en: "0805 (1/8 W, ≥2× margin)" },
    { maxW: 0.25, zh: "1206 / 直插 1/4 W（≥2× 余量）", en: "1206 / 1/4 W axial (≥2× margin)" },
    { maxW: 0.5, zh: "1210 / 直插 1/2 W（≥2× 余量）", en: "1210 / 1/2 W axial (≥2× margin)" },
    { maxW: 1.0, zh: "2512 / 1 W 功率电阻（注意散热）", en: "2512 / 1 W power resistor (check heat)" },
    { maxW: 2.0, zh: "2 W 金属膜/绕线功率电阻", en: "2 W metal-film / wirewound resistor" },
  ]
  for (const tier of tiers) {
    if (required <= tier.maxW) return locale === "en" ? tier.en : tier.zh
  }
  const suggestedW = Math.ceil(required)
  return locale === "en"
    ? `≥ ${suggestedW} W power resistor (heatsink / airflow)`
    : `建议 ≥ ${suggestedW} W 功率电阻（需散热/风冷）`
}
