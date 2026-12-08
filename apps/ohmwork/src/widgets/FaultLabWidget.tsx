import * as React from "react"
import { AlertTriangle, CheckCircle2, Cpu, Gauge, Wrench } from "lucide-react"
import { useLocale } from "jim-learn/kit"
import {
  FAULT_SCENARIOS,
  evaluateFaultScenario,
  type FaultModeId,
  type FaultScenarioId,
} from "@/lab/fault-engine"
import { formatEng } from "@/lab/sandbox-presets"

export interface FaultLabWidgetProps {
  scenario: FaultScenarioId
}

export function FaultLabWidget({ scenario: scenarioId }: FaultLabWidgetProps) {
  const locale = useLocale()
  const isZh = locale === "zh"
  const scenario = FAULT_SCENARIOS[scenarioId]

  const [mode, setMode] = React.useState<"inject" | "repair">("inject")
  const [realDevice, setRealDevice] = React.useState<boolean>(false)
  const [fault, setFault] = React.useState<FaultModeId>("healthy")
  const [selectedAnswer, setSelectedAnswer] = React.useState<FaultModeId | null>(null)
  const [submitted, setSubmitted] = React.useState<boolean>(false)

  // Reset local diagnosis state if scenario prop changes
  React.useEffect(() => {
    setFault("healthy")
    setRealDevice(false)
    setSelectedAnswer(null)
    setSubmitted(false)
  }, [scenarioId])

  const activeFault = mode === "repair" ? scenario.challenge.hiddenFault : fault
  const evalState = React.useMemo(
    () => evaluateFaultScenario(scenario, mode === "inject" && realDevice, activeFault),
    [scenario, mode, realDevice, activeFault],
  )

  const activeFaultMeta = scenario.availableFaults.find((f) => f.id === fault)
  const isCorrect = submitted && selectedAnswer === scenario.challenge.hiddenFault

  return (
    <section
      className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5"
      aria-label={scenario.title[isZh ? "zh" : "en"]}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-accent">
            <Wrench className="h-3.5 w-3.5" />
            <span>{isZh ? "真实器件与故障排障台" : "Real-Device & Fault Bench"}</span>
          </div>
          <h3 className="text-base font-semibold text-ink">{scenario.title[isZh ? "zh" : "en"]}</h3>
          <p className="mt-1 text-xs text-ink-muted">{scenario.subtitle[isZh ? "zh" : "en"]}</p>
        </div>

        <div className="inline-flex rounded-lg border border-hairline bg-surface-sunken p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode("inject")}
            className={`rounded-md px-2.5 py-1 font-medium ${
              mode === "inject" ? "bg-surface text-accent shadow-xs" : "text-ink-muted"
            }`}
          >
            {isZh ? "真实器件 / 故障注入" : "Real Parts / Faults"}
          </button>
          <button
            type="button"
            onClick={() => setMode("repair")}
            className={`rounded-md px-2.5 py-1 font-medium ${
              mode === "repair" ? "bg-surface text-accent shadow-xs" : "text-ink-muted"
            }`}
          >
            {isZh ? "修板子排障题" : "Board Repair"}
          </button>
        </div>
      </div>

      {mode === "inject" ? (
        <div className="space-y-4">
          {/* Controls row */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-hairline bg-surface-sunken p-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={realDevice}
                onChange={(e) => setRealDevice(e.target.checked)}
                className="h-4 w-4 accent-current"
              />
              <Cpu className="h-3.5 w-3.5 text-accent" />
              <span>
                {isZh
                  ? "开启真实器件模式（±5% 阻值容差 / 负载漏电 / 有限运放增益）"
                  : "Real-Device Mode (±5% tolerance / leakage load / finite op-amp gain)"}
              </span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {scenario.availableFaults.map((f) => {
              const active = fault === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFault(f.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-hairline bg-surface text-ink hover:bg-surface-sunken"
                  }`}
                >
                  {f.label[isZh ? "zh" : "en"]}
                </button>
              )
            })}
          </div>

          {activeFaultMeta && (
            <p className="text-xs text-ink-muted">
              {isZh ? "当前状态说明：" : "Status note: "}
              <span className="font-medium text-ink">{activeFaultMeta.note[isZh ? "zh" : "en"]}</span>
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-lg border border-hairline bg-surface-sunken p-3 text-xs text-ink">
            <div className="mb-1 inline-flex items-center gap-1.5 font-semibold text-accent">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>{isZh ? "故障工单" : "Repair Ticket"}</span>
            </div>
            <p className="leading-relaxed">{scenario.challenge.symptom[isZh ? "zh" : "en"]}</p>
          </div>
        </div>
      )}

      {/* Live MNA Test Point Measurements */}
      <div className="mt-4 overflow-x-auto rounded-lg border border-hairline">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-hairline bg-surface-sunken text-ink-muted">
            <tr>
              <th className="px-3 py-2 font-medium">{isZh ? "测试点" : "Test Point"}</th>
              <th className="px-3 py-2 font-medium">{isZh ? "理想正常值" : "Ideal Value"}</th>
              <th className="px-3 py-2 font-medium">{isZh ? "当前万用表实测" : "Measured Now"}</th>
              <th className="px-3 py-2 font-medium">{isZh ? "偏差 ΔV" : "Delta ΔV"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline font-mono">
            {scenario.testPoints.map((tp) => {
              const idealV = evalState.idealVoltages[tp.node] ?? 0
              const actualV = evalState.actualVoltages[tp.node] ?? 0
              const diff = actualV - idealV
              const drifted = Math.abs(diff) > 0.15
              return (
                <tr key={tp.node} className="bg-surface">
                  <td className="px-3 py-2 font-sans font-medium text-ink">{tp.label}</td>
                  <td className="px-3 py-2 text-ink-muted">{idealV.toFixed(2)} V</td>
                  <td
                    className={`px-3 py-2 font-semibold ${drifted ? "text-accent" : "text-ink"}`}
                    data-testid={`tp-${tp.node}`}
                  >
                    {actualV.toFixed(2)} V
                  </td>
                  <td className={`px-3 py-2 ${drifted ? "text-accent" : "text-ink-muted"}`}>
                    {diff >= 0 ? "+" : ""}
                    {diff.toFixed(2)} V
                  </td>
                </tr>
              )
            })}
            <tr className="bg-surface-sunken">
              <td className="px-3 py-2 font-sans font-medium text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <Gauge className="h-3.5 w-3.5" />
                  {isZh ? "主支路电流" : "Primary Current"}
                </span>
              </td>
              <td className="px-3 py-2 text-ink-muted" colSpan={3}>
                {formatEng(evalState.primaryCurrentA, "A", 2)}
                {evalState.actualAcDb !== undefined && evalState.idealAcDb !== undefined && (
                  <span className="ml-4">
                    @{scenario.acTestFreqHz} Hz: {evalState.actualAcDb.toFixed(1)} dB ({isZh ? "理想" : "ideal"}{" "}
                    {evalState.idealAcDb.toFixed(1)} dB)
                  </span>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Repair Challenge Interactive Quiz */}
      {mode === "repair" && (
        <div className="mt-4 space-y-3 border-t border-hairline pt-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {scenario.challenge.options.map((opt) => {
              const picked = selectedAnswer === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedAnswer(opt.id)
                    setSubmitted(false)
                  }}
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    picked
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-hairline bg-surface text-ink hover:bg-surface-sunken"
                  }`}
                >
                  {opt.label[isZh ? "zh" : "en"]}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!selectedAnswer}
              onClick={() => setSubmitted(true)}
              className="rounded-lg border border-accent bg-accent/10 px-3.5 py-1.5 text-xs font-semibold text-accent disabled:opacity-50"
            >
              {isZh ? "提交诊断结果" : "Check Diagnosis"}
            </button>

            {submitted && (
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent"
                data-testid="repair-verdict"
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCorrect
                  ? isZh
                    ? "诊断正确！精准定位故障点。"
                    : "Correct diagnosis! Fault pinpointed."
                  : isZh
                    ? "再对照一下实测电压与理想值的偏差方向。"
                    : "Not quite—compare the measured voltage shift against the ideal value."}
              </span>
            )}
          </div>

          {submitted && (
            <p className="rounded-lg border border-hairline bg-surface-sunken p-3 text-xs leading-relaxed text-ink">
              {scenario.challenge.explanation[isZh ? "zh" : "en"]}
            </p>
          )}
        </div>
      )}
    </section>
  )
}
