import { solveAC, solveDC, type CircuitComponent } from "@/lab/mna-solver"

export type FaultScenarioId = "voltage-divider" | "rc-lowpass" | "diode-limiter" | "opamp-noninv" | "power-rail"

export type FaultModeId =
  | "healthy"
  | "open-lower"
  | "short-output"
  | "cold-solder"
  | "reversed-diode"
  | "cap-short"

export interface FaultOption {
  id: FaultModeId
  label: { zh: string; en: string }
  note: { zh: string; en: string }
}

export interface RepairChallenge {
  hiddenFault: FaultModeId
  symptom: { zh: string; en: string }
  options: Array<{ id: FaultModeId; label: { zh: string; en: string } }>
  explanation: { zh: string; en: string }
}

export interface FaultScenario {
  id: FaultScenarioId
  title: { zh: string; en: string }
  subtitle: { zh: string; en: string }
  acTestFreqHz?: number
  testPoints: Array<{ label: string; node: string }>
  baseComponents: CircuitComponent[]
  availableFaults: FaultOption[]
  challenge: RepairChallenge
}

export const FAULT_SCENARIOS: Record<FaultScenarioId, FaultScenario> = {
  "voltage-divider": {
    id: "voltage-divider",
    title: { zh: "分压器：真实器件与故障注入", en: "Voltage Divider: Real Parts & Fault Injection" },
    subtitle: {
      zh: "12 V 经 R1 = 2 kΩ、R2 = 1 kΩ 分压（理想空载 4.00 V）。切换真实器件模式观察源内阻/容差/ADC 负载，或注入开路/虚焊/短路故障。",
      en: "12 V across R1 = 2 kΩ and R2 = 1 kΩ (ideal 4.00 V). Toggle real parasitics or inject open, cold-solder, and short faults.",
    },
    testPoints: [
      { label: "TP1 (Vin)", node: "in" },
      { label: "TP2 (Vout)", node: "out" },
    ],
    baseComponents: [
      { id: "V1", kind: "V", n1: "in", n2: "0", value: 12, acMag: 1 },
      { id: "R1", kind: "R", n1: "in", n2: "out", value: 2000 },
      { id: "R2", kind: "R", n1: "out", n2: "0", value: 1000 },
    ],
    availableFaults: [
      { id: "healthy", label: { zh: "正常电路", en: "Healthy" }, note: { zh: "无故障", en: "No fault" } },
      { id: "open-lower", label: { zh: "R2 开路/脱焊", en: "R2 Open" }, note: { zh: "下臂断开，Vout 被拉高至接近 Vin", en: "Lower leg open; Vout floats up to Vin" } },
      { id: "short-output", label: { zh: "Vout 对地短路", en: "Vout Short to GND" }, note: { zh: "锡桥短路，Vout ≈ 0 V，R1 发热", en: "Solder bridge to GND; Vout ≈ 0 V" } },
      { id: "cold-solder", label: { zh: "R1 焊点虚焊 (+4 kΩ)", en: "R1 Cold Solder (+4 kΩ)" }, note: { zh: "接触电阻剧增，输出跌落至约 1.7 V", en: "High contact resistance pulls Vout down" } },
    ],
    challenge: {
      hiddenFault: "open-lower",
      symptom: {
        zh: "修板子任务：该 12 V → 4 V 采样分压板接入 MCU 后触发过压告警。万用表实测 TP1 = 12.00 V，TP2 竟高达 ~12.0 V，最可能的硬件故障是什么？",
        en: "Board-repair task: This 12 V → 4 V divider trips MCU over-voltage. Multimeter reads TP1 = 12.00 V and TP2 ≈ 12.0 V. What is the fault?",
      },
      options: [
        { id: "open-lower", label: { zh: "下臂电阻 R2 开路或焊盘脱焊", en: "Lower resistor R2 is open / lifted pad" } },
        { id: "short-output", label: { zh: "输出节点 TP2 对地锡桥短路", en: "TP2 shorted to GND by solder bridge" } },
        { id: "cold-solder", label: { zh: "上臂电阻 R1 虚焊导致阻值变大", en: "Upper resistor R1 cold solder (high R)" } },
        { id: "healthy", label: { zh: "器件正常，仅 ±5% 电阻容差导致", en: "Healthy board; normal ±5% tolerance" } },
      ],
      explanation: {
        zh: "R2 开路后回路无电流，R1 两端无压降，TP2 直接通过 R1 悬空拉高到接近 12 V。用万用表断电测 R2 两端阻值显示 OL（无穷大）即可实锤。",
        en: "When R2 opens, current drops to ~0 so R1 drops 0 V and TP2 rises to ~12 V. Power-off ohmmeter across R2 will read OL.",
      },
    },
  },
  "rc-lowpass": {
    id: "rc-lowpass",
    title: { zh: "RC 低通滤波器：真实器件与故障注入", en: "RC Low-Pass: Real Parts & Fault Injection" },
    subtitle: {
      zh: "R1 = 1 kΩ、C1 = 1 µF（f_c ≈ 159 Hz）。对比理想与真实电容 ESR/漏电，或注入电容击穿短路、电阻虚焊故障。",
      en: "R1 = 1 kΩ, C1 = 1 µF (f_c ≈ 159 Hz). Inspect capacitor ESR/leakage or inject shorted-cap and cold-solder faults.",
    },
    acTestFreqHz: 1000,
    testPoints: [
      { label: "TP1 (Vin)", node: "in" },
      { label: "TP2 (Vout)", node: "out" },
    ],
    baseComponents: [
      { id: "V1", kind: "V", n1: "in", n2: "0", value: 5, acMag: 1 },
      { id: "R1", kind: "R", n1: "in", n2: "out", value: 1000 },
      { id: "C1", kind: "C", n1: "out", n2: "0", value: 1e-6 },
    ],
    availableFaults: [
      { id: "healthy", label: { zh: "正常电路", en: "Healthy" }, note: { zh: "DC 5.00 V，1 kHz 衰减约 -16 dB", en: "DC 5.00 V, ~-16 dB at 1 kHz" } },
      { id: "cap-short", label: { zh: "C1 瓷片电容击穿短路", en: "C1 Shorted (MLCC Crack)" }, note: { zh: "MLCC 机械裂纹短路，Vout 塌陷至 ≈ 0 V", en: "Cracked MLCC shorts Vout to ~0 V" } },
      { id: "open-lower", label: { zh: "C1 虚焊开路", en: "C1 Open / Missing" }, note: { zh: "失去滤波作用，1 kHz 衰减变为 0 dB", en: "No filtering; 1 kHz passes at 0 dB" } },
      { id: "cold-solder", label: { zh: "R1 阻值漂移/虚焊", en: "R1 High-R Cold Solder" }, note: { zh: "截止频率大幅降低，响应变慢", en: "Cutoff shifts way down; heavy lag" } },
    ],
    challenge: {
      hiddenFault: "cap-short",
      symptom: {
        zh: "修板子任务：该 5 V ADC 前端 RC 滤波电路上电后，TP1 正常为 5.00 V，但 TP2 直流电压被拉死在接近 0.01 V，且 R1 发烫。故障原因是什么？",
        en: "Board-repair task: On this 5 V RC filter, TP1 is 5.00 V but TP2 sits near 0.01 V DC while R1 runs warm. What failed?",
      },
      options: [
        { id: "cap-short", label: { zh: "滤波电容 C1 击穿或引脚锡桥短路", en: "Filter capacitor C1 shorted to GND" } },
        { id: "open-lower", label: { zh: "滤波电容 C1 虚焊开路", en: "Filter capacitor C1 open-circuit" } },
        { id: "cold-solder", label: { zh: "串联电阻 R1 接触不良", en: "Series resistor R1 cold solder" } },
        { id: "healthy", label: { zh: "正常现象，电容对直流相当于短路", en: "Normal; capacitors short DC" } },
      ],
      explanation: {
        zh: "正常电容对直流是开路，TP2 应接近 5 V。TP2 被拉到近 0 V 说明 C1（或其焊盘）发生了短路，5 V 全部压在 R1 上导致发烫。",
        en: "A healthy capacitor is open at DC (TP2 ≈ 5 V). A ~0 V DC reading means C1 is shorted, dropping the entire 5 V across R1.",
      },
    },
  },
  "opamp-noninv": {
    id: "opamp-noninv",
    title: { zh: "同相运放 (3×)：真实器件与故障注入", en: "Non-Inverting Op-Amp (3×): Real Parts & Faults" },
    subtitle: {
      zh: "Vin = 1.00 V，Rf = 2 kΩ，Rg = 1 kΩ（理想 Vout = 3.00 V）。观察有限开环增益/电阻容差，或注入反馈网络故障。",
      en: "Vin = 1.00 V, Rf = 2 kΩ, Rg = 1 kΩ (ideal 3.00 V). Inspect finite gain/tolerance or feedback network faults.",
    },
    testPoints: [
      { label: "TP1 (Vin)", node: "in" },
      { label: "TP2 (Vfb)", node: "fb" },
      { label: "TP3 (Vout)", node: "out" },
    ],
    baseComponents: [
      { id: "V1", kind: "V", n1: "in", n2: "0", value: 1, acMag: 1 },
      { id: "U1", kind: "OPAMP", n1: "in", n2: "fb", nOut: "out", value: 1e5 },
      { id: "Rf", kind: "R", n1: "out", n2: "fb", value: 2000 },
      { id: "Rg", kind: "R", n1: "fb", n2: "0", value: 1000 },
    ],
    availableFaults: [
      { id: "healthy", label: { zh: "正常电路 (3×)", en: "Healthy (3×)" }, note: { zh: "Vfb = 1.00 V，Vout = 3.00 V", en: "Vfb = 1.00 V, Vout = 3.00 V" } },
      { id: "open-lower", label: { zh: "Rg 接地开路", en: "Rg Open to GND" }, note: { zh: "退化为 1× 电压跟随器，Vout 降至 1.00 V", en: "Becomes 1× follower; Vout drops to 1.00 V" } },
      { id: "cold-solder", label: { zh: "Rf 虚焊变大 (5 kΩ)", en: "Rf Drifted High (5 kΩ)" }, note: { zh: "闭环增益飙升至 6×，Vout 升至 6.00 V", en: "Closed-loop gain jumps to 6× (6.00 V)" } },
      { id: "short-output", label: { zh: "反馈点 fb 对地短路", en: "Feedback fb Shorted" }, note: { zh: "负反馈失效，输出顶到运放极限", en: "Negative feedback lost; output rails" } },
    ],
    challenge: {
      hiddenFault: "open-lower",
      symptom: {
        zh: "修板子任务：该 3 倍放大电路输入 1.00 V 时，实测 TP2(Vfb) = 1.00 V 且 TP3(Vout) 只有 1.00 V（没有放大，变成了跟随器）。最可能的故障是什么？",
        en: "Board-repair task: With 1.00 V in, TP2 (Vfb) = 1.00 V and TP3 (Vout) = 1.00 V (1× follower instead of 3×). What failed?",
      },
      options: [
        { id: "open-lower", label: { zh: "接地反馈电阻 Rg 开路/未焊好", en: "Ground feedback resistor Rg is open" } },
        { id: "cold-solder", label: { zh: "反馈电阻 Rf 阻值变大", en: "Feedback resistor Rf drifted high" } },
        { id: "short-output", label: { zh: "反相端 fb 对地短路", en: "Inverting node fb shorted to GND" } },
        { id: "healthy", label: { zh: "正常现象，运放内部虚短就是 1×", en: "Normal; virtual short forces 1× gain" } },
      ],
      explanation: {
        zh: "当 Rg 开路时，Rf 中无电流流过，Vout 等于 Vfb 等于 Vin，闭环增益 1 + Rf/∞ = 1，电路退化为电压跟随器。",
        en: "With Rg open, no current flows through Rf, so gain 1 + Rf/∞ = 1 and the stage collapses into a unity-gain follower.",
      },
    },
  },
  "diode-limiter": {
    id: "diode-limiter",
    title: { zh: "硅二极管限流回路：反接与开路排障", en: "Diode Limiter: Reversal & Open Faults" },
    subtitle: {
      zh: "5 V 经 330 Ω 驱动硅二极管（正向压降约 0.68 V）。注入反接或限流电阻虚焊故障观察端电压突变。",
      en: "5 V through 330 Ω into a silicon diode (~0.68 V drop). Inject reversed-diode or cold-solder faults.",
    },
    testPoints: [
      { label: "TP1 (Vin)", node: "in" },
      { label: "TP2 (Anode)", node: "anode" },
    ],
    baseComponents: [
      { id: "V1", kind: "V", n1: "in", n2: "0", value: 5, acMag: 1 },
      { id: "R1", kind: "R", n1: "in", n2: "anode", value: 330 },
      { id: "D1", kind: "D", n1: "anode", n2: "0", value: 0, is: 1e-12, nVt: 0.05 },
    ],
    availableFaults: [
      { id: "healthy", label: { zh: "正常导通", en: "Healthy" }, note: { zh: "TP2 ≈ 0.68 V，I ≈ 13 mA", en: "TP2 ≈ 0.68 V, I ≈ 13 mA" } },
      { id: "reversed-diode", label: { zh: "二极管焊反", en: "Diode Reversed" }, note: { zh: "反向截止，I ≈ 0，TP2 升至 5.00 V", en: "Reverse-biased; I ≈ 0, TP2 = 5.00 V" } },
      { id: "short-output", label: { zh: "二极管击穿短路", en: "Diode Shorted" }, note: { zh: "TP2 跌至 ≈ 0 V，电流偏大", en: "TP2 collapses near 0 V" } },
      { id: "cold-solder", label: { zh: "R1 错贴成 3.3 kΩ", en: "Wrong R1 (3.3 kΩ)" }, note: { zh: "电流缩小至约 1.3 mA，压降略降", en: "Current drops 10× to ~1.3 mA" } },
    ],
    challenge: {
      hiddenFault: "reversed-diode",
      symptom: {
        zh: "修板子任务：新贴片的指示/钳位回路不导通，万用表测得 TP1 = 5.00 V，TP2 = 5.00 V，回路电流几乎为 0。最可能的原因是？",
        en: "Board-repair task: Newly assembled diode circuit shows TP1 = 5.00 V, TP2 = 5.00 V, and ~0 mA current. Most likely cause?",
      },
      options: [
        { id: "reversed-diode", label: { zh: "二极管 D1 极性焊反（阴/阳极颠倒）", en: "Diode D1 soldered backwards" } },
        { id: "short-output", label: { zh: "二极管 D1 内部击穿短路", en: "Diode D1 shorted internally" } },
        { id: "cold-solder", label: { zh: "限流电阻 R1 误贴为 3.3 kΩ", en: "R1 populated with 3.3 kΩ" } },
        { id: "healthy", label: { zh: "硅管导通电压就是 5 V", en: "Normal 5 V silicon drop" } },
      ],
      explanation: {
        zh: "二极管焊反后处于反向截止状态，回路无电流，R1 上无压降，导致 TP2 等于电源电压 5.00 V。",
        en: "A reversed diode blocks DC current, leaving zero drop across R1 so TP2 sits at the full 5.00 V rail.",
      },
    },
  },
  "power-rail": {
    id: "power-rail",
    title: { zh: "供电轨与去耦网络：内阻压降与短路", en: "Power Rail & Decoupling: Drop & Short" },
    subtitle: {
      zh: "5 V 稳压输出经 2 Ω 走线/磁珠向 50 Ω 负载供电。观察真实线损压降与去耦电容短路故障。",
      en: "5 V rail feeding a 50 Ω load through a 2 Ω trace/bead. Inspect real IR drop and shorted decoupling cap.",
    },
    testPoints: [
      { label: "TP1 (Vreg)", node: "reg" },
      { label: "TP2 (Vload)", node: "load" },
    ],
    baseComponents: [
      { id: "V1", kind: "V", n1: "reg", n2: "0", value: 5, acMag: 1 },
      { id: "Rtrace", kind: "R", n1: "reg", n2: "load", value: 2 },
      { id: "Rload", kind: "R", n1: "load", n2: "0", value: 50 },
    ],
    availableFaults: [
      { id: "healthy", label: { zh: "正常供电", en: "Healthy Rail" }, note: { zh: "Vload ≈ 4.81 V，I ≈ 96 mA", en: "Vload ≈ 4.81 V, I ≈ 96 mA" } },
      { id: "short-output", label: { zh: "去耦电容短路", en: "Decoupling Cap Short" }, note: { zh: "负载端被拉死至 ≈ 0.05 V，大电流告警", en: "Rail collapses to ~0.05 V under heavy current" } },
      { id: "cold-solder", label: { zh: "磁珠虚焊 (+30 Ω)", en: "Ferrite Bead Cold Solder (+30 Ω)" }, note: { zh: "压降剧增，芯片因欠压反复重启", en: "Severe IR drop causes brown-out resets" } },
      { id: "open-lower", label: { zh: "负载开路", en: "Load Open" }, note: { zh: "无负载电流，Vload 升至 5.00 V", en: "Zero load current; Vload rises to 5.00 V" } },
    ],
    challenge: {
      hiddenFault: "cold-solder",
      symptom: {
        zh: "修板子任务：MCU 板频繁欠压重启。测得稳压芯片输出 TP1 = 5.00 V，但芯片引脚 TP2 只有约 3.0 V，且电流反而比正常偏小。故障原因是什么？",
        en: "Board-repair task: MCU keeps browning out. Vreg TP1 = 5.00 V, but MCU pin TP2 is only ~3.0 V with lower-than-normal current. Cause?",
      },
      options: [
        { id: "cold-solder", label: { zh: "串联磁珠/电源走线虚焊，产生额外串联电阻", en: "Cold solder on series bead/trace adding resistance" } },
        { id: "short-output", label: { zh: "去耦电容对地击穿短路", en: "Decoupling capacitor shorted to GND" } },
        { id: "open-lower", label: { zh: "MCU 电源脚脱焊开路", en: "MCU power pin open" } },
        { id: "healthy", label: { zh: "正常供电压降", en: "Normal supply drop" } },
      ],
      explanation: {
        zh: "串联路径虚焊相当于串入几十欧电阻，既把电流限制变小，又在虚焊点吃掉了约 2 V 压降，导致芯片欠压复位。",
        en: "A cold-soldered series bead adds tens of ohms: current drops while ~2 V is lost across the bad joint, browning out the MCU.",
      },
    },
  },
}

export function buildFaultedNetlist(
  scenario: FaultScenario,
  realDeviceMode: boolean,
  fault: FaultModeId,
): CircuitComponent[] {
  const list = scenario.baseComponents.map((c) => ({ ...c }))

  // Apply real-device parasitics (tolerance drift + realistic source/load impedance)
  if (realDeviceMode) {
    for (const c of list) {
      if (c.kind === "R") {
        // Simulate realistic +4.5% / -3.5% tolerance drift on odd/even resistors
        const factor = c.id.endsWith("1") || c.id === "Rf" || c.id === "Rtrace" ? 1.045 : 0.965
        c.value = Number((c.value * factor).toPrecision(4))
      } else if (c.kind === "OPAMP") {
        c.value = 5000 // lower finite gain to make real-vs-ideal visible
      } else if (c.kind === "D") {
        c.nVt = 0.056 // slightly higher realistic forward drop
      }
    }
    // Add realistic finite measurement/ADC load on voltage-divider & rc-lowpass
    if (scenario.id === "voltage-divider" || scenario.id === "rc-lowpass") {
      list.push({ id: "Rleak", kind: "R", n1: "out", n2: "0", value: 20000 })
    }
  }

  // Apply fault mutation
  if (fault === "open-lower") {
    for (const c of list) {
      if (c.id === "R2" || c.id === "Rg" || c.id === "Rload") c.value = 1e9
      if (c.id === "C1") c.value = 1e-15
    }
  } else if (fault === "short-output" || fault === "cap-short") {
    const targetNode =
      scenario.id === "opamp-noninv"
        ? "fb"
        : scenario.id === "diode-limiter"
          ? "anode"
          : scenario.id === "power-rail"
            ? "load"
            : "out"
    list.push({ id: "Rshort", kind: "R", n1: targetNode, n2: "0", value: 0.5 })
  } else if (fault === "cold-solder") {
    for (const c of list) {
      if (c.id === "R1") c.value += scenario.id === "diode-limiter" ? 2970 : 4000
      if (c.id === "Rf") c.value = 5000
      if (c.id === "Rtrace") c.value += 30
    }
  } else if (fault === "reversed-diode") {
    for (const c of list) {
      if (c.kind === "D") {
        const tmp = c.n1
        c.n1 = c.n2
        c.n2 = tmp
      }
    }
  }

  return list
}

export interface EvaluatedFaultState {
  idealVoltages: Record<string, number>
  actualVoltages: Record<string, number>
  idealAcDb?: number
  actualAcDb?: number
  primaryCurrentA: number
}

export function evaluateFaultScenario(
  scenario: FaultScenario,
  realDeviceMode: boolean,
  fault: FaultModeId,
): EvaluatedFaultState {
  const idealDC = solveDC(scenario.baseComponents)
  const actualNet = buildFaultedNetlist(scenario, realDeviceMode, fault)
  const actualDC = solveDC(actualNet)

  let idealAcDb: number | undefined
  let actualAcDb: number | undefined
  if (scenario.acTestFreqHz) {
    const idealAC = solveAC(scenario.baseComponents, scenario.acTestFreqHz)
    const actualAC = solveAC(actualNet, scenario.acTestFreqHz)
    if (idealAC.ok && idealAC.nodePhasors["out"]) idealAcDb = idealAC.nodePhasors["out"].db
    if (actualAC.ok && actualAC.nodePhasors["out"]) actualAcDb = actualAC.nodePhasors["out"].db
  }

  const firstBranch = scenario.baseComponents.find((c) => c.kind === "R")?.id ?? scenario.baseComponents[0].id
  const primaryCurrentA = actualDC.ok ? (actualDC.branchCurrents[firstBranch] ?? 0) : 0

  return {
    idealVoltages: idealDC.ok ? idealDC.nodeVoltages : {},
    actualVoltages: actualDC.ok ? actualDC.nodeVoltages : {},
    idealAcDb,
    actualAcDb,
    primaryCurrentA,
  }
}
