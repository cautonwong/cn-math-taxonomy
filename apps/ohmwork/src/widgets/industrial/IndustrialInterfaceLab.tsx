import * as React from "react"
import { Cpu, ShieldAlert, Waves } from "lucide-react"
import { useLocale } from "jim-learn/kit"

export type IndustrialLabMode = "stm32" | "rs485-can" | "tvs-adc"

export interface IndustrialInterfaceLabProps {
  mode: IndustrialLabMode
}

export function IndustrialInterfaceLab({ mode }: IndustrialInterfaceLabProps) {
  const locale = useLocale()
  const isZh = locale === "zh"

  // STM32 minimal system state
  const [boot0, setBoot0] = React.useState<0 | 1>(0)
  const [boot1, setBoot1] = React.useState<0 | 1>(0)
  const [clPf, setClPf] = React.useState<number>(18)
  const [cStrayPf, setCStrayPf] = React.useState<number>(4)
  const [rstKohm, setRstKohm] = React.useState<number>(10)
  const [rstNf, setRstNf] = React.useState<number>(100)

  // RS-485 / CAN bus state
  const [termNear, setTermNear] = React.useState<boolean>(true)
  const [termFar, setTermFar] = React.useState<boolean>(true)
  const [isolated, setIsolated] = React.useState<boolean>(true)
  const [gndDiffV, setGndDiffV] = React.useState<number>(12)
  const [cableM, setCableM] = React.useState<number>(200)

  // TVS & ADC anti-aliasing state
  const [fsKhz, setFsKhz] = React.useState<number>(100)
  const [rOhm, setROhm] = React.useState<number>(1000)
  const [cNf, setCNf] = React.useState<number>(10)
  const [tvsClampV, setTvsClampV] = React.useState<number>(9.2)
  const [seriesClampOhm, setSeriesClampOhm] = React.useState<number>(1000)

  if (mode === "stm32") {
    const bootMode =
      boot0 === 0
        ? isZh
          ? "主闪存存储器（Main Flash，正常运行用户固件）"
          : "Main Flash Memory (normal firmware boot)"
        : boot1 === 0
          ? isZh
            ? "系统存储器（System Memory，内置 UART/USB DFU Bootloader）"
            : "System Memory (built-in UART/USB DFU bootloader)"
          : isZh
            ? "片内 SRAM（用于调试器直接加载运行）"
            : "Embedded SRAM (debugger RAM execution)"
    const cExtPf = Math.max(0, 2 * (clPf - cStrayPf))
    const rstMs = rstKohm * 1e3 * (rstNf * 1e-9) * 0.693 * 1e3

    return (
      <section
        className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5"
        aria-label={isZh ? "STM32 最小系统交互配置台" : "STM32 Minimal System Lab"}
      >
        <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3">
          <Cpu className="h-4 w-4 text-accent" />
          <h3 className="text-base font-semibold text-ink">
            {isZh ? "STM32 最小系统参数实验台" : "STM32 Minimal System Configurator"}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-hairline bg-surface-sunken p-3.5 text-xs">
            <div className="font-semibold text-ink">{isZh ? "1. 启动模式引脚（BOOT0 / BOOT1）" : "1. Boot Mode Pins (BOOT0 / BOOT1)"}</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBoot0((b) => (b === 0 ? 1 : 0))}
                className="rounded-md border border-hairline bg-surface px-3 py-1.5 font-mono font-semibold text-ink hover:border-accent"
              >
                BOOT0 = {boot0}
              </button>
              <button
                type="button"
                onClick={() => setBoot1((b) => (b === 0 ? 1 : 0))}
                className="rounded-md border border-hairline bg-surface px-3 py-1.5 font-mono font-semibold text-ink hover:border-accent"
              >
                BOOT1 = {boot1}
              </button>
            </div>
            <p className="text-ink-muted" data-testid="stm32-boot-mode">
              {isZh ? "当前启动源：" : "Active boot target: "}
              <span className="font-semibold text-accent">{bootMode}</span>
            </p>
          </div>

          <div className="space-y-3 rounded-lg border border-hairline bg-surface-sunken p-3.5 text-xs">
            <div className="font-semibold text-ink">{isZh ? "2. HSE 晶振负载电容与 NRST 复位脉宽" : "2. HSE Crystal Caps & NRST Reset RC"}</div>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-ink-muted">
                <span>C_L (pF): {clPf}</span>
                <input
                  type="range"
                  min={8}
                  max={24}
                  step={1}
                  value={clPf}
                  onChange={(e) => setClPf(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <label className="text-ink-muted">
                <span>C_stray (pF): {cStrayPf}</span>
                <input
                  type="range"
                  min={2}
                  max={8}
                  step={0.5}
                  value={cStrayPf}
                  onChange={(e) => setCStrayPf(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <label className="text-ink-muted">
                <span>R_rst (kΩ): {rstKohm}</span>
                <input
                  type="range"
                  min={4.7}
                  max={47}
                  step={1}
                  value={rstKohm}
                  onChange={(e) => setRstKohm(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <label className="text-ink-muted">
                <span>C_rst (nF): {rstNf}</span>
                <input
                  type="range"
                  min={10}
                  max={1000}
                  step={10}
                  value={rstNf}
                  onChange={(e) => setRstNf(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-t border-hairline pt-2 font-mono">
              <span data-testid="stm32-cload">C1 = C2 ≈ {cExtPf.toFixed(1)} pF</span>
              <span className="text-accent">t_rst ≈ {rstMs.toFixed(2)} ms</span>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (mode === "rs485-can") {
    const rTermEff = termNear && termFar ? 60 : termNear || termFar ? 120 : Number.POSITIVE_INFINITY
    const reflectionRisk = !(termNear && termFar) && cableM > 50
    const cmvViolation = !isolated && gndDiffV > 7

    return (
      <section
        className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5"
        aria-label={isZh ? "RS-485 与 CAN 工业总线隔离实验台" : "RS-485 & CAN Bus Isolation Lab"}
      >
        <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3">
          <Waves className="h-4 w-4 text-accent" />
          <h3 className="text-base font-semibold text-ink">
            {isZh ? "RS-485 / CAN 终端匹配与隔离电源实验台" : "RS-485 / CAN Termination & Isolation Lab"}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-hairline bg-surface-sunken p-3.5 text-xs">
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex items-center gap-1.5 font-medium text-ink">
                <input type="checkbox" checked={termNear} onChange={(e) => setTermNear(e.target.checked)} />
                <span>{isZh ? "近端 120 Ω 终端电阻" : "Near-end 120 Ω"}</span>
              </label>
              <label className="inline-flex items-center gap-1.5 font-medium text-ink">
                <input type="checkbox" checked={termFar} onChange={(e) => setTermFar(e.target.checked)} />
                <span>{isZh ? "远端 120 Ω 终端电阻" : "Far-end 120 Ω"}</span>
              </label>
              <label className="inline-flex items-center gap-1.5 font-medium text-ink">
                <input type="checkbox" checked={isolated} onChange={(e) => setIsolated(e.target.checked)} />
                <span>{isZh ? "启用隔离电源 + 数字隔离器" : "Galvanic Isolation Enabled"}</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-ink-muted">
                <span>{isZh ? "总线长度" : "Cable"}: {cableM} m</span>
                <input
                  type="range"
                  min={10}
                  max={1000}
                  step={10}
                  value={cableM}
                  onChange={(e) => setCableM(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
              <label className="text-ink-muted">
                <span>{isZh ? "两地电位差" : "GND Diff"}: {gndDiffV} V</span>
                <input
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  value={gndDiffV}
                  onChange={(e) => setGndDiffV(Number(e.target.value))}
                  className="mt-1 w-full"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-hairline bg-surface-sunken p-3.5 text-xs">
            <div className="font-mono text-ink" data-testid="bus-rterm">
              {isZh ? "直流并联终端阻值：" : "Effective DC R_term: "}
              <span className="font-semibold text-accent">
                {Number.isFinite(rTermEff) ? `${rTermEff} Ω` : isZh ? "开路（未端接）" : "Open (Unterminated)"}
              </span>
            </div>
            <div className="text-ink" data-testid="bus-reflection">
              {reflectionRisk
                ? isZh
                  ? "告警：长线未做两端 120 Ω 匹配，边沿将出现明显振铃与误码。"
                  : "Warning: Unterminated long cable causes signal reflections and bit errors."
                : isZh
                  ? "终端匹配正常：特征阻抗 120 Ω 吸收反射波，眼图清晰。"
                  : "Termination OK: 120 Ω matching absorbs reflections cleanly."}
            </div>
            <div className={cmvViolation ? "font-semibold text-accent" : "text-ink-muted"} data-testid="bus-isolation">
              {cmvViolation
                ? isZh
                  ? `危险：非隔离收发器承受 ${gndDiffV} V 地电位差（超过 -7 V ~ +12 V 安全共模极限），易烧毁接口芯片！`
                  : `Hazard: Unisolated transceiver sees ${gndDiffV} V ground offset, exceeding safe common-mode limits!`
                : isZh
                  ? "共模安全：隔离屏障阻断地环路电流，收发器工作在安全共模范围内。"
                  : "Common-mode safe: Galvanic barrier breaks ground loop currents."}
            </div>
          </div>
        </div>
      </section>
    )
  }

  // tvs-adc mode
  const nyquistHz = (fsKhz * 1e3) / 2
  const fcHz = 1 / (2 * Math.PI * rOhm * (cNf * 1e-9))
  const ratio = nyquistHz / fcHz
  const attenAtNyquistDb = -20 * Math.log10(Math.sqrt(1 + ratio * ratio))
  const clampCurrentMa = Math.max(0, (tvsClampV - 3.6) / seriesClampOhm) * 1e3
  const safePinCurrent = clampCurrentMa <= 5

  return (
    <section
      className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5"
      aria-label={isZh ? "TVS 防护与 ADC 抗混叠设计台" : "TVS & ADC Anti-Aliasing Lab"}
    >
      <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3">
        <ShieldAlert className="h-4 w-4 text-accent" />
        <h3 className="text-base font-semibold text-ink">
          {isZh ? "TVS 钳位残压与 ADC 抗混叠设计台" : "TVS Clamping & ADC Anti-Aliasing Designer"}
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
        <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5">
          <div className="font-semibold text-ink">{isZh ? "1. RC 抗混叠滤波器参数" : "1. RC Anti-Aliasing Filter"}</div>
          <label className="block text-ink-muted">
            <span>f_s (kSPS): {fsKhz}</span>
            <input type="range" min={10} max={500} step={10} value={fsKhz} onChange={(e) => setFsKhz(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="block text-ink-muted">
            <span>R (Ω): {rOhm}</span>
            <input type="range" min={100} max={10000} step={100} value={rOhm} onChange={(e) => setROhm(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="block text-ink-muted">
            <span>C (nF): {cNf}</span>
            <input type="range" min={1} max={100} step={1} value={cNf} onChange={(e) => setCNf(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <div className="border-t border-hairline pt-2 font-mono text-ink" data-testid="adc-fc">
            f_c = {(fcHz / 1000).toFixed(2)} kHz · f_N = {(nyquistHz / 1000).toFixed(1)} kHz · @{isZh ? "奈奎斯特衰减" : "Nyquist"}: {attenAtNyquistDb.toFixed(1)} dB
          </div>
        </div>

        <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5">
          <div className="font-semibold text-ink">{isZh ? "2. TVS 钳位后级限流校核（3.3 V MCU 引脚）" : "2. Post-TVS Series Limiting (3.3 V MCU Pin)"}</div>
          <label className="block text-ink-muted">
            <span>{isZh ? "TVS 钳位电压 V_C (V)" : "TVS Clamp V_C (V)"}: {tvsClampV.toFixed(1)} V</span>
            <input type="range" min={5} max={20} step={0.2} value={tvsClampV} onChange={(e) => setTvsClampV(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="block text-ink-muted">
            <span>{isZh ? "后级串联限流电阻 R_s (Ω)" : "Series Resistor R_s (Ω)"}: {seriesClampOhm} Ω</span>
            <input type="range" min={100} max={4700} step={100} value={seriesClampOhm} onChange={(e) => setSeriesClampOhm(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <div className="border-t border-hairline pt-2 font-mono" data-testid="tvs-current">
            I_inject ≈ <span className="font-semibold text-accent">{clampCurrentMa.toFixed(2)} mA</span>{" "}
            ({safePinCurrent ? (isZh ? "安全 ≤ 5 mA" : "Safe ≤ 5 mA") : (isZh ? "超限：请增大 R_s 或选更低 V_C 的 TVS" : "Too high: raise R_s or lower V_C")})
          </div>
        </div>
      </div>
    </section>
  )
}
