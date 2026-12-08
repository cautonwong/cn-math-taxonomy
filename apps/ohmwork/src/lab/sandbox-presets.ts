import type { CircuitComponent, ComponentKind } from "@/lab/mna-solver"

export interface SandboxPreset {
  id: string
  name: { zh: string; en: string }
  summary: { zh: string; en: string }
  ch1: string
  ch2: string
  probePos: string
  probeNeg: string
  transientMs: number
  bodeStartHz: number
  bodeStopHz: number
  components: CircuitComponent[]
}

export const SANDBOX_PRESETS: SandboxPreset[] = [
  {
    id: "rc-lowpass",
    name: { zh: "RC 低通滤波器", en: "RC Low-Pass Filter" },
    summary: {
      zh: "1 kΩ 与 1 µF 串联，截止频率 f_c ≈ 159 Hz，适合观察阶跃充电与 -20 dB/十倍频衰减。",
      en: "1 kΩ and 1 µF in series (f_c ≈ 159 Hz): inspect RC step charging and -20 dB/dec roll-off.",
    },
    ch1: "in",
    ch2: "out",
    probePos: "out",
    probeNeg: "0",
    transientMs: 5,
    bodeStartHz: 10,
    bodeStopHz: 100000,
    components: [
      { id: "V1", kind: "V", n1: "in", n2: "0", value: 5, acMag: 1 },
      { id: "R1", kind: "R", n1: "in", n2: "out", value: 1000 },
      { id: "C1", kind: "C", n1: "out", n2: "0", value: 1e-6 },
    ],
  },
  {
    id: "voltage-divider",
    name: { zh: "串联分压器", en: "Resistive Voltage Divider" },
    summary: {
      zh: "12 V 经 2 kΩ 与 1 kΩ 分压，中点输出 4.00 V，支路电流 4.00 mA。",
      en: "12 V divided across 2 kΩ and 1 kΩ yielding 4.00 V at mid and 4.00 mA branch current.",
    },
    ch1: "in",
    ch2: "mid",
    probePos: "mid",
    probeNeg: "0",
    transientMs: 2,
    bodeStartHz: 10,
    bodeStopHz: 10000,
    components: [
      { id: "V1", kind: "V", n1: "in", n2: "0", value: 12, acMag: 1 },
      { id: "R1", kind: "R", n1: "in", n2: "mid", value: 2000 },
      { id: "R2", kind: "R", n1: "mid", n2: "0", value: 1000 },
    ],
  },
  {
    id: "diode-limiter",
    name: { zh: "硅二极管限流回路", en: "Silicon Diode Limiter" },
    summary: {
      zh: "5 V 经 330 Ω 驱动肖克利硅二极管，观察 ~0.68 V 正向导通压降与约 13 mA 电流。",
      en: "5 V driving a Shockley silicon diode through 330 Ω: ~0.68 V forward drop and ~13 mA current.",
    },
    ch1: "in",
    ch2: "anode",
    probePos: "anode",
    probeNeg: "0",
    transientMs: 2,
    bodeStartHz: 10,
    bodeStopHz: 10000,
    components: [
      { id: "V1", kind: "V", n1: "in", n2: "0", value: 5, acMag: 1 },
      { id: "R1", kind: "R", n1: "in", n2: "anode", value: 330 },
      { id: "D1", kind: "D", n1: "anode", n2: "0", value: 0, is: 1e-12, nVt: 0.05 },
    ],
  },
  {
    id: "opamp-noninv",
    name: { zh: "同相运放放大器 (3×)", en: "Non-Inverting Op-Amp (3×)" },
    summary: {
      zh: "R_f = 2 kΩ、R_g = 1 kΩ 构成闭环增益 1 + R_f/R_g = 3 倍同相放大。",
      en: "R_f = 2 kΩ and R_g = 1 kΩ set closed-loop gain 1 + R_f/R_g = 3×.",
    },
    ch1: "in",
    ch2: "out",
    probePos: "out",
    probeNeg: "0",
    transientMs: 2,
    bodeStartHz: 10,
    bodeStopHz: 100000,
    components: [
      { id: "V1", kind: "V", n1: "in", n2: "0", value: 1, acMag: 1 },
      { id: "U1", kind: "OPAMP", n1: "in", n2: "fb", nOut: "out", value: 1e5 },
      { id: "Rf", kind: "R", n1: "out", n2: "fb", value: 2000 },
      { id: "Rg", kind: "R", n1: "fb", n2: "0", value: 1000 },
    ],
  },
  {
    id: "rlc-resonator",
    name: { zh: "RLC 串联谐振", en: "RLC Series Resonator" },
    summary: {
      zh: "R = 40 Ω、L = 10 mH、C = 1 µF，谐振频率 f_0 ≈ 1.59 kHz，可同时观察欠阻尼振铃与谐振峰。",
      en: "R = 40 Ω, L = 10 mH, C = 1 µF (f_0 ≈ 1.59 kHz): inspect underdamped ringing and resonant peak.",
    },
    ch1: "in",
    ch2: "out",
    probePos: "out",
    probeNeg: "0",
    transientMs: 4,
    bodeStartHz: 100,
    bodeStopHz: 50000,
    components: [
      { id: "V1", kind: "V", n1: "in", n2: "0", value: 5, acMag: 1 },
      { id: "R1", kind: "R", n1: "in", n2: "nL", value: 40 },
      { id: "L1", kind: "L", n1: "nL", n2: "out", value: 10e-3 },
      { id: "C1", kind: "C", n1: "out", n2: "0", value: 1e-6 },
    ],
  },
]

export const COMPONENT_META: Record<
  ComponentKind,
  { prefix: string; unit: string; defaultVal: number; label: { zh: string; en: string } }
> = {
  R: { prefix: "R", unit: "Ω", defaultVal: 1000, label: { zh: "电阻", en: "Resistor" } },
  C: { prefix: "C", unit: "F", defaultVal: 1e-6, label: { zh: "电容", en: "Capacitor" } },
  L: { prefix: "L", unit: "H", defaultVal: 10e-3, label: { zh: "电感", en: "Inductor" } },
  V: { prefix: "V", unit: "V", defaultVal: 5, label: { zh: "电压源", en: "Voltage Source" } },
  I: { prefix: "I", unit: "A", defaultVal: 1e-3, label: { zh: "电流源", en: "Current Source" } },
  D: { prefix: "D", unit: "V", defaultVal: 0.7, label: { zh: "二极管", en: "Diode" } },
  OPAMP: { prefix: "U", unit: "×", defaultVal: 1e5, label: { zh: "运放", en: "Op-Amp" } },
}

export function formatEng(value: number, unit: string, digits = 2): string {
  if (!Number.isFinite(value)) return `— ${unit}`
  const abs = Math.abs(value)
  if (abs === 0) return `0 ${unit}`
  const scales: Array<[number, string]> = [
    [1e9, "G"],
    [1e6, "M"],
    [1e3, "k"],
    [1, ""],
    [1e-3, "m"],
    [1e-6, "µ"],
    [1e-9, "n"],
    [1e-12, "p"],
  ]
  for (const [factor, prefix] of scales) {
    if (abs >= factor) {
      const scaled = value / factor
      return `${scaled.toFixed(digits)} ${prefix}${unit}`
    }
  }
  return `${value.toExponential(digits)} ${unit}`
}

export function nextComponentId(kind: ComponentKind, existing: CircuitComponent[]): string {
  const prefix = COMPONENT_META[kind].prefix
  const used = new Set(existing.map((c) => c.id))
  let n = 1
  while (used.has(`${prefix}${n}`)) n++
  return `${prefix}${n}`
}

export function listCircuitNodes(components: CircuitComponent[]): string[] {
  const set = new Set<string>(["0"])
  for (const c of components) {
    for (const raw of [c.n1, c.n2, c.nOut]) {
      if (!raw) continue
      const trimmed = raw.trim()
      if (!trimmed) continue
      set.add(trimmed.toUpperCase() === "GND" ? "0" : trimmed)
    }
  }
  return Array.from(set).sort((a, b) => (a === "0" ? -1 : b === "0" ? 1 : a.localeCompare(b)))
}

export function cloneComponents(list: CircuitComponent[]): CircuitComponent[] {
  return list.map((c) => ({ ...c }))
}
