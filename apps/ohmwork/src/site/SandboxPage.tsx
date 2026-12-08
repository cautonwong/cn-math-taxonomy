import * as React from "react"
import { Activity, CircuitBoard, Gauge, Layers, Plus, RotateCcw, Sliders, Trash2 } from "lucide-react"
import { useLocale } from "jim-learn/kit"
import { FAULT_SCENARIOS, type FaultScenarioId } from "@/lab/fault-engine"
import { FaultLabWidget } from "@/widgets/FaultLabWidget"
import {
  solveDC,
  solveTransient,
  sweepBode,
  type BodePoint,
  type CircuitComponent,
  type ComponentKind,
} from "@/lab/mna-solver"
import {
  COMPONENT_META,
  SANDBOX_PRESETS,
  cloneComponents,
  formatEng,
  listCircuitNodes,
  nextComponentId,
} from "@/lab/sandbox-presets"

const PALETTE_KINDS: ComponentKind[] = ["R", "C", "L", "V", "I", "D", "OPAMP"]

function buildPolyline(xs: number[], ys: number[], width: number, height: number, pad: number, minY: number, maxY: number): string {
  if (xs.length === 0 || ys.length === 0) return ""
  const minX = xs[0]
  const maxX = xs[xs.length - 1]
  const spanX = maxX - minX || 1
  const spanY = maxY - minY || 1
  const plotW = width - pad * 2
  const plotH = height - pad * 2
  return xs
    .map((x, i) => {
      const px = pad + ((x - minX) / spanX) * plotW
      const py = pad + plotH - ((ys[i] - minY) / spanY) * plotH
      return `${px.toFixed(1)},${py.toFixed(1)}`
    })
    .join(" ")
}

function buildLogBodePolyline(
  points: BodePoint[],
  pickY: (p: BodePoint) => number,
  width: number,
  height: number,
  pad: number,
  minY: number,
  maxY: number,
): string {
  if (points.length === 0) return ""
  const logMin = Math.log10(Math.max(points[0].freqHz, 1e-3))
  const logMax = Math.log10(Math.max(points[points.length - 1].freqHz, 1e-2))
  const spanX = logMax - logMin || 1
  const spanY = maxY - minY || 1
  const plotW = width - pad * 2
  const plotH = height - pad * 2
  return points
    .map((p) => {
      const lx = Math.log10(Math.max(p.freqHz, 1e-3))
      const px = pad + ((lx - logMin) / spanX) * plotW
      const y = Math.max(minY, Math.min(maxY, pickY(p)))
      const py = pad + plotH - ((y - minY) / spanY) * plotH
      return `${px.toFixed(1)},${py.toFixed(1)}`
    })
    .join(" ")
}

export function SandboxPage() {
  const locale = useLocale()
  const isZh = locale === "zh"

  const [presetId, setPresetId] = React.useState<string>(SANDBOX_PRESETS[0].id)
  const [components, setComponents] = React.useState<CircuitComponent[]>(() =>
    cloneComponents(SANDBOX_PRESETS[0].components),
  )
  const [selectedId, setSelectedId] = React.useState<string>(SANDBOX_PRESETS[0].components[1].id)
  const [probePos, setProbePos] = React.useState<string>(SANDBOX_PRESETS[0].probePos)
  const [probeNeg, setProbeNeg] = React.useState<string>(SANDBOX_PRESETS[0].probeNeg)
  const [scopeTab, setScopeTab] = React.useState<"transient" | "bode">("transient")
  const [ch1, setCh1] = React.useState<string>(SANDBOX_PRESETS[0].ch1)
  const [ch2, setCh2] = React.useState<string>(SANDBOX_PRESETS[0].ch2)
  const [transientMs, setTransientMs] = React.useState<number>(SANDBOX_PRESETS[0].transientMs)
  const [bodeStartHz, setBodeStartHz] = React.useState<number>(SANDBOX_PRESETS[0].bodeStartHz)
  const [bodeStopHz, setBodeStopHz] = React.useState<number>(SANDBOX_PRESETS[0].bodeStopHz)
  const [dragKind, setDragKind] = React.useState<ComponentKind | null>(null)
  const [faultScenario, setFaultScenario] = React.useState<FaultScenarioId>("voltage-divider")

  const nodes = React.useMemo(() => listCircuitNodes(components), [components])
  const nonGroundNodes = React.useMemo(() => nodes.filter((n) => n !== "0"), [nodes])

  const dc = React.useMemo(() => solveDC(components), [components])

  const transient = React.useMemo(() => {
    const duration = Math.max(1e-4, transientMs * 1e-3)
    return solveTransient(components, duration, 160)
  }, [components, transientMs])

  const bode = React.useMemo(() => {
    const targetNode = ch2 !== "0" ? ch2 : nonGroundNodes[0] ?? "out"
    return sweepBode(components, targetNode, Math.max(1, bodeStartHz), Math.max(bodeStartHz * 10, bodeStopHz), 16)
  }, [components, ch2, nonGroundNodes, bodeStartHz, bodeStopHz])

  const selected = components.find((c) => c.id === selectedId) ?? components[0] ?? null

  const applyPreset = (id: string) => {
    const found = SANDBOX_PRESETS.find((p) => p.id === id)
    if (!found) return
    setPresetId(found.id)
    setComponents(cloneComponents(found.components))
    setSelectedId(found.components[1]?.id ?? found.components[0]?.id ?? "")
    setProbePos(found.probePos)
    setProbeNeg(found.probeNeg)
    setCh1(found.ch1)
    setCh2(found.ch2)
    setTransientMs(found.transientMs)
    setBodeStartHz(found.bodeStartHz)
    setBodeStopHz(found.bodeStopHz)
  }

  const addComponent = (kind: ComponentKind) => {
    const id = nextComponentId(kind, components)
    const meta = COMPONENT_META[kind]
    const lastNode = nonGroundNodes[nonGroundNodes.length - 1] ?? "in"
    const newNode = `n${nonGroundNodes.length + 1}`
    const item: CircuitComponent =
      kind === "OPAMP"
        ? { id, kind, n1: lastNode, n2: "fb", nOut: newNode, value: meta.defaultVal }
        : kind === "D"
          ? { id, kind, n1: lastNode, n2: "0", value: 0, is: 1e-12, nVt: 0.05 }
          : kind === "V"
            ? { id, kind, n1: newNode, n2: "0", value: meta.defaultVal, acMag: 1 }
            : { id, kind, n1: lastNode, n2: "0", value: meta.defaultVal }
    setComponents((prev) => [...prev, item])
    setSelectedId(id)
  }

  const updateComponent = (id: string, patch: Partial<CircuitComponent>) => {
    setComponents((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }

  const removeComponent = (id: string) => {
    setComponents((prev) => {
      const next = prev.filter((c) => c.id !== id)
      if (selectedId === id) setSelectedId(next[0]?.id ?? "")
      return next
    })
  }

  const vPos = dc.ok ? (dc.nodeVoltages[probePos] ?? 0) : Number.NaN
  const vNeg = dc.ok ? (dc.nodeVoltages[probeNeg] ?? 0) : Number.NaN
  const deltaV = vPos - vNeg
  const selCurrent = selected && dc.ok ? (dc.branchCurrents[selected.id] ?? 0) : Number.NaN
  const selPower = selected && dc.ok ? (dc.powers[selected.id] ?? 0) : Number.NaN
  const overPower = selected?.kind === "R" && Number.isFinite(selPower) && Math.abs(selPower) > 0.25

  // Compute transient waveform bounds
  const ch1Wave = transient.ok ? (transient.waveforms[ch1] ?? transient.times.map(() => 0)) : []
  const ch2Wave = transient.ok ? (transient.waveforms[ch2] ?? transient.times.map(() => 0)) : []
  const allScopeVals = [...ch1Wave, ...ch2Wave].filter((v) => Number.isFinite(v))
  const rawMin = allScopeVals.length ? Math.min(...allScopeVals, 0) : 0
  const rawMax = allScopeVals.length ? Math.max(...allScopeVals, 1) : 5
  const padSpan = (rawMax - rawMin || 1) * 0.12
  const scopeMinY = rawMin - padSpan
  const scopeMaxY = rawMax + padSpan

  const svgW = 560
  const svgH = 220
  const svgPad = 24

  // Schematic node positions arranged horizontally
  const nodePositions = React.useMemo(() => {
    const map: Record<string, { x: number; y: number }> = { "0": { x: 280, y: 195 } }
    const count = Math.max(nonGroundNodes.length, 1)
    nonGroundNodes.forEach((n, idx) => {
      const x = count === 1 ? 280 : 72 + (idx / (count - 1)) * 416
      map[n] = { x, y: 58 }
    })
    return map
  }, [nonGroundNodes])

  const activePreset = SANDBOX_PRESETS.find((p) => p.id === presetId)

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-hairline bg-surface-sunken px-3 py-1 text-xs font-medium text-ink-muted">
            <CircuitBoard className="h-3.5 w-3.5 text-accent" />
            <span>{isZh ? "自由电路沙盒 · MNA 实时求解" : "Free Circuit Sandbox · Real-Time MNA Solver"}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {isZh ? "交互式电路沙盒与虚拟仪器" : "Interactive Circuit Sandbox & Virtual Instruments"}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-ink-muted">
            {isZh
              ? "拖放或点击元件构建自定义网表，用虚拟万用表表笔测量任意两节点压差，并在双通道示波器与交流伯德图之间一键切换。"
              : "Drag or click parts to wire custom netlists, probe any node pair with the virtual multimeter, and inspect dual-channel transient or AC Bode responses."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => applyPreset(presetId)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-2 text-xs font-medium text-ink hover:bg-surface-sunken"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{isZh ? "重置当前电路" : "Reset Circuit"}</span>
        </button>
      </header>

      {/* Preset bar */}
      <section aria-label={isZh ? "示例电路" : "Circuit Presets"} className="mb-6">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-ink-muted">
          <Layers className="h-3.5 w-3.5" />
          <span>{isZh ? "快速载入典型电路" : "Load Preset Circuit"}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SANDBOX_PRESETS.map((p) => {
            const active = p.id === presetId
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-hairline bg-surface text-ink hover:bg-surface-sunken"
                }`}
              >
                {p.name[isZh ? "zh" : "en"]}
              </button>
            )
          })}
        </div>
        {activePreset && (
          <p className="mt-2 text-xs text-ink-muted">{activePreset.summary[isZh ? "zh" : "en"]}</p>
        )}
      </section>

      {/* Main workspace grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Palette + Schematic Canvas + Netlist Table */}
        <div className="space-y-4 lg:col-span-7">
          {/* Component palette (click or drag to canvas) */}
          <div className="rounded-xl border border-hairline bg-surface p-3.5">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                {isZh ? "元件库（点击或拖拽到下方画布添加）" : "Component Palette (Click or Drag onto Canvas)"}
              </span>
              <span>{components.length} {isZh ? "个元件" : "parts"}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PALETTE_KINDS.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  draggable
                  onDragStart={() => setDragKind(kind)}
                  onDragEnd={() => setDragKind(null)}
                  onClick={() => addComponent(kind)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-sunken px-2.5 py-1.5 text-xs font-medium text-ink hover:border-accent hover:text-accent"
                >
                  <span className="font-mono font-semibold text-accent">{kind}</span>
                  <span>{COMPONENT_META[kind].label[isZh ? "zh" : "en"]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Schematic Canvas */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              if (dragKind) {
                addComponent(dragKind)
                setDragKind(null)
              }
            }}
            className="rounded-xl border border-hairline bg-surface p-3.5"
          >
            <div className="mb-2 flex items-center justify-between text-xs text-ink-muted">
              <span>{isZh ? "实时节点原理图（点击元件编辑，点击节点切换红表笔）" : "Live Schematic (Click Part to Edit, Click Node to Move Red Probe)"}</span>
              <span className="font-mono">
                {dc.ok ? (isZh ? "DC 收敛" : "DC Converged") : (dc.error ?? "Error")}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${svgW} 230`}
              className="w-full rounded-lg border border-hairline bg-surface-sunken"
              role="img"
              aria-label={isZh ? "交互式电路原理图画布" : "Interactive circuit schematic canvas"}
            >
              {/* Ground rail */}
              <line x1={48} y1={195} x2={512} y2={195} className="stroke-current text-ink-muted" strokeWidth={1.5} strokeDasharray="4 4" />
              <text x={56} y={214} className="fill-current text-ink-muted" fontSize={11} fontFamily="monospace">
                GND (0 V)
              </text>

              {/* Components as labeled schematic branches */}
              {components.map((c, idx) => {
                const p1 = nodePositions[c.n1 === "GND" ? "0" : c.n1] ?? { x: 100, y: 58 }
                const p2 = nodePositions[c.n2 === "GND" ? "0" : c.n2] ?? { x: 280, y: 195 }
                const isSel = selected?.id === c.id
                const offset = ((idx % 3) - 1) * 18
                const midX = (p1.x + p2.x) / 2 + (p1.x === p2.x ? offset : 0)
                const midY = (p1.y + p2.y) / 2 + (p1.y === p2.y ? offset : 0)
                const branchI = dc.ok ? dc.branchCurrents[c.id] : undefined
                return (
                  <g
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className="cursor-pointer"
                  >
                    <path
                      d={`M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`}
                      fill="none"
                      className={isSel ? "stroke-accent" : "stroke-current text-ink"}
                      strokeWidth={isSel ? 2.5 : 1.5}
                    />
                    <rect
                      x={midX - 34}
                      y={midY - 14}
                      width={68}
                      height={28}
                      rx={6}
                      className={
                        isSel
                          ? "fill-surface stroke-accent"
                          : "fill-surface stroke-current text-ink-muted"
                      }
                      strokeWidth={isSel ? 2 : 1}
                    />
                    <text
                      x={midX}
                      y={midY - 2}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={600}
                      fontFamily="monospace"
                      className={isSel ? "fill-current text-accent" : "fill-current text-ink"}
                    >
                      {c.id} ({c.kind})
                    </text>
                    <text
                      x={midX}
                      y={midY + 10}
                      textAnchor="middle"
                      fontSize={9}
                      fontFamily="monospace"
                      className="fill-current text-ink-muted"
                    >
                      {c.kind === "D"
                        ? "Si"
                        : c.kind === "OPAMP"
                          ? `→${c.nOut ?? "out"}`
                          : formatEng(c.value, COMPONENT_META[c.kind].unit, 1)}
                    </text>
                    {branchI !== undefined && Math.abs(branchI) > 1e-9 && (
                      <text
                        x={midX}
                        y={midY + 24}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontFamily="monospace"
                        className="fill-current text-ink-muted"
                      >
                        {formatEng(branchI, "A", 2)}
                      </text>
                    )}
                  </g>
                )
              })}

              {/* Interactive Node Dots & Voltage Badges */}
              {nonGroundNodes.map((n) => {
                const pos = nodePositions[n]
                const v = dc.ok ? dc.nodeVoltages[n] : undefined
                const isRed = probePos === n
                return (
                  <g key={n} onClick={() => setProbePos(n)} className="cursor-pointer">
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isRed ? 7 : 5}
                      className={isRed ? "fill-accent stroke-surface" : "fill-ink stroke-surface"}
                      strokeWidth={2}
                    />
                    <text
                      x={pos.x}
                      y={pos.y - 24}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={600}
                      fontFamily="monospace"
                      className={isRed ? "fill-current text-accent" : "fill-current text-ink"}
                    >
                      {n}
                    </text>
                    <text
                      x={pos.x}
                      y={pos.y - 11}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontFamily="monospace"
                      className="fill-current text-ink-muted"
                    >
                      {v !== undefined ? `${v.toFixed(2)} V` : "—"}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* Selected Component Parameter & Wiring Editor */}
          {selected && (
            <div className="rounded-xl border border-hairline bg-surface p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  <Sliders className="h-4 w-4 text-accent" />
                  <span>
                    {isZh ? "元件参数与接线" : "Component Editor"}: <span className="font-mono text-accent">{selected.id}</span> ({COMPONENT_META[selected.kind].label[isZh ? "zh" : "en"]})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeComponent(selected.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-hairline px-2 py-1 text-xs text-ink-muted hover:text-ink"
                  aria-label={isZh ? "删除元件" : "Remove component"}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{isZh ? "删除" : "Delete"}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className="text-xs text-ink-muted">
                  <span className="mb-1 block">{selected.kind === "OPAMP" ? "V+ Node" : isZh ? "节点 n1 (+)" : "Node n1 (+)"}</span>
                  <input
                    type="text"
                    value={selected.n1}
                    onChange={(e) => updateComponent(selected.id, { n1: e.target.value })}
                    className="w-full rounded-md border border-hairline bg-surface-sunken px-2 py-1.5 font-mono text-xs text-ink"
                  />
                </label>

                <label className="text-xs text-ink-muted">
                  <span className="mb-1 block">{selected.kind === "OPAMP" ? "V- Node" : isZh ? "节点 n2 (-)" : "Node n2 (-)"}</span>
                  <input
                    type="text"
                    value={selected.n2}
                    onChange={(e) => updateComponent(selected.id, { n2: e.target.value })}
                    className="w-full rounded-md border border-hairline bg-surface-sunken px-2 py-1.5 font-mono text-xs text-ink"
                  />
                </label>

                {selected.kind === "OPAMP" ? (
                  <label className="text-xs text-ink-muted">
                    <span className="mb-1 block">Vout Node</span>
                    <input
                      type="text"
                      value={selected.nOut ?? "out"}
                      onChange={(e) => updateComponent(selected.id, { nOut: e.target.value })}
                      className="w-full rounded-md border border-hairline bg-surface-sunken px-2 py-1.5 font-mono text-xs text-ink"
                    />
                  </label>
                ) : (
                  <label className="text-xs text-ink-muted">
                    <span className="mb-1 block">
                      {isZh ? "数值" : "Value"} ({COMPONENT_META[selected.kind].unit})
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={selected.value}
                      onChange={(e) => {
                        const v = Number.parseFloat(e.target.value)
                        if (Number.isFinite(v)) updateComponent(selected.id, { value: v })
                      }}
                      className="w-full rounded-md border border-hairline bg-surface-sunken px-2 py-1.5 font-mono text-xs text-ink"
                    />
                  </label>
                )}

                <div className="rounded-md border border-hairline bg-surface-sunken px-2.5 py-1.5 text-xs">
                  <div className="text-ink-muted">{isZh ? "实时读数" : "Live Readout"}</div>
                  <div className="mt-0.5 font-mono font-semibold text-ink">
                    {formatEng(selCurrent, "A", 2)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Virtual Multimeter + Dual-Channel Oscilloscope / Bode Plot */}
        <div className="space-y-4 lg:col-span-5">
          {/* Virtual Multimeter */}
          <section className="rounded-xl border border-hairline bg-surface p-4" aria-label={isZh ? "虚拟万用表" : "Virtual Multimeter"}>
            <div className="mb-3 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                <Gauge className="h-4 w-4 text-accent" />
                <span>{isZh ? "虚拟万用表" : "Virtual Multimeter"}</span>
              </div>
              <span className="font-mono text-xs text-ink-muted">DC V / I / P</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-ink-muted">
                <span className="mb-1 block">{isZh ? "红表笔 (+)" : "Red Probe (+)"}</span>
                <select
                  aria-label={isZh ? "红表笔节点" : "Red probe node"}
                  value={probePos}
                  onChange={(e) => setProbePos(e.target.value)}
                  className="w-full rounded-md border border-hairline bg-surface-sunken px-2 py-1.5 font-mono text-xs text-ink"
                >
                  {nodes.map((n) => (
                    <option key={n} value={n}>
                      {n === "0" ? "0 (GND)" : n}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs text-ink-muted">
                <span className="mb-1 block">{isZh ? "黑表笔 (-)" : "Black Probe (-)"}</span>
                <select
                  aria-label={isZh ? "黑表笔节点" : "Black probe node"}
                  value={probeNeg}
                  onChange={(e) => setProbeNeg(e.target.value)}
                  className="w-full rounded-md border border-hairline bg-surface-sunken px-2 py-1.5 font-mono text-xs text-ink"
                >
                  {nodes.map((n) => (
                    <option key={n} value={n}>
                      {n === "0" ? "0 (GND)" : n}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-hairline bg-surface-sunken p-2.5">
                <div className="text-xs text-ink-muted">ΔV ({probePos}−{probeNeg})</div>
                <div className="mt-1 font-mono text-base font-semibold text-accent" data-testid="multimeter-voltage">
                  {Number.isFinite(deltaV) ? `${deltaV.toFixed(3)} V` : "—"}
                </div>
              </div>
              <div className="rounded-lg border border-hairline bg-surface-sunken p-2.5">
                <div className="text-xs text-ink-muted">{selected?.id ?? "—"} {isZh ? "电流" : "Current"}</div>
                <div className="mt-1 font-mono text-sm font-semibold text-ink">
                  {formatEng(selCurrent, "A", 2)}
                </div>
              </div>
              <div className="rounded-lg border border-hairline bg-surface-sunken p-2.5">
                <div className="text-xs text-ink-muted">{selected?.id ?? "—"} {isZh ? "功耗" : "Power"}</div>
                <div className="mt-1 font-mono text-sm font-semibold text-ink">
                  {formatEng(Math.abs(selPower), "W", 2)}
                </div>
              </div>
            </div>

            {overPower && (
              <p className="mt-2 rounded-md border border-hairline bg-surface-sunken px-2.5 py-1.5 text-xs text-accent">
                {isZh
                  ? "提示：当前电阻功耗超过 0.25 W（1/4 W 常规电阻额定上限），实际制板需升级封装或增大阻值。"
                  : "Notice: Resistor power exceeds 0.25 W (1/4 W rating); increase package size or resistance."}
              </p>
            )}
          </section>

          {/* Dual-Channel Oscilloscope / Bode Plot */}
          <section className="rounded-xl border border-hairline bg-surface p-4" aria-label={isZh ? "双通道示波器与伯德图" : "Dual-Channel Oscilloscope and Bode Plot"}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                <Activity className="h-4 w-4 text-accent" />
                <span>{isZh ? "双通道示波器 / 伯德图" : "Dual-Channel Scope / Bode"}</span>
              </div>
              <div className="inline-flex rounded-lg border border-hairline bg-surface-sunken p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setScopeTab("transient")}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    scopeTab === "transient" ? "bg-surface text-accent shadow-xs" : "text-ink-muted"
                  }`}
                >
                  {isZh ? "瞬态波形" : "Transient"}
                </button>
                <button
                  type="button"
                  onClick={() => setScopeTab("bode")}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    scopeTab === "bode" ? "bg-surface text-accent shadow-xs" : "text-ink-muted"
                  }`}
                >
                  {isZh ? "交流伯德图" : "AC Bode"}
                </button>
              </div>
            </div>

            <div className="mb-3 grid grid-cols-3 gap-2 text-xs">
              <label className="text-ink-muted">
                <span className="mb-1 block">CH1</span>
                <select
                  aria-label="CH1 node"
                  value={ch1}
                  onChange={(e) => setCh1(e.target.value)}
                  className="w-full rounded-md border border-hairline bg-surface-sunken px-2 py-1 font-mono text-xs text-ink"
                >
                  {nodes.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>

              <label className="text-ink-muted">
                <span className="mb-1 block">CH2 {scopeTab === "bode" ? (isZh ? "(输出)" : "(Out)") : ""}</span>
                <select
                  aria-label="CH2 node"
                  value={ch2}
                  onChange={(e) => setCh2(e.target.value)}
                  className="w-full rounded-md border border-hairline bg-surface-sunken px-2 py-1 font-mono text-xs text-ink"
                >
                  {nodes.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>

              {scopeTab === "transient" ? (
                <label className="text-ink-muted">
                  <span className="mb-1 block">{isZh ? "时窗 (ms)" : "Window (ms)"}</span>
                  <input
                    type="number"
                    min={0.2}
                    max={100}
                    step={0.5}
                    value={transientMs}
                    onChange={(e) => {
                      const v = Number.parseFloat(e.target.value)
                      if (Number.isFinite(v) && v > 0) setTransientMs(v)
                    }}
                    className="w-full rounded-md border border-hairline bg-surface-sunken px-2 py-1 font-mono text-xs text-ink"
                  />
                </label>
              ) : (
                <label className="text-ink-muted">
                  <span className="mb-1 block">{isZh ? "扫频上限 (Hz)" : "Stop (Hz)"}</span>
                  <input
                    type="number"
                    min={100}
                    max={1000000}
                    step={1000}
                    value={bodeStopHz}
                    onChange={(e) => {
                      const v = Number.parseFloat(e.target.value)
                      if (Number.isFinite(v) && v >= 100) setBodeStopHz(v)
                    }}
                    className="w-full rounded-md border border-hairline bg-surface-sunken px-2 py-1 font-mono text-xs text-ink"
                  />
                </label>
              )}
            </div>

            {scopeTab === "transient" ? (
              <div>
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full rounded-lg border border-hairline bg-surface-sunken"
                  role="img"
                  aria-label={isZh ? "双通道瞬态示波器波形" : "Dual-channel transient oscilloscope waveform"}
                >
                  {/* Grid lines */}
                  {[0.25, 0.5, 0.75].map((f) => (
                    <line
                      key={f}
                      x1={svgPad}
                      y1={svgPad + (svgH - svgPad * 2) * f}
                      x2={svgW - svgPad}
                      y2={svgPad + (svgH - svgPad * 2) * f}
                      className="stroke-current text-ink-muted/30"
                      strokeDasharray="3 3"
                    />
                  ))}
                  {transient.ok && ch1Wave.length > 1 && (
                    <polyline
                      fill="none"
                      className="stroke-current text-ink-muted"
                      strokeWidth={1.75}
                      strokeDasharray="5 3"
                      points={buildPolyline(transient.times, ch1Wave, svgW, svgH, svgPad, scopeMinY, scopeMaxY)}
                    />
                  )}
                  {transient.ok && ch2Wave.length > 1 && (
                    <polyline
                      fill="none"
                      className="stroke-accent"
                      strokeWidth={2.25}
                      points={buildPolyline(transient.times, ch2Wave, svgW, svgH, svgPad, scopeMinY, scopeMaxY)}
                    />
                  )}
                  <text x={svgPad} y={15} fontSize={10} fontFamily="monospace" className="fill-current text-ink-muted">
                    max {scopeMaxY.toFixed(2)} V
                  </text>
                  <text x={svgPad} y={svgH - 6} fontSize={10} fontFamily="monospace" className="fill-current text-ink-muted">
                    0 → {transientMs} ms (CH1 dashed: {ch1}, CH2 solid: {ch2})
                  </text>
                </svg>
                {transient.ok && ch2Wave.length > 0 && (
                  <div className="mt-2 flex items-center justify-between font-mono text-xs text-ink-muted">
                    <span>CH1({ch1}): {ch1Wave[ch1Wave.length - 1].toFixed(2)} V</span>
                    <span className="text-accent">CH2({ch2}): {ch2Wave[ch2Wave.length - 1].toFixed(2)} V</span>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full rounded-lg border border-hairline bg-surface-sunken"
                  role="img"
                  aria-label={isZh ? "交流频率响应伯德图" : "AC frequency response Bode plot"}
                >
                  {[0.25, 0.5, 0.75].map((f) => (
                    <line
                      key={f}
                      x1={svgPad}
                      y1={svgPad + (svgH - svgPad * 2) * f}
                      x2={svgW - svgPad}
                      y2={svgPad + (svgH - svgPad * 2) * f}
                      className="stroke-current text-ink-muted/30"
                      strokeDasharray="3 3"
                    />
                  ))}
                  {bode.length > 1 && (
                    <>
                      <polyline
                        fill="none"
                        className="stroke-accent"
                        strokeWidth={2.25}
                        points={buildLogBodePolyline(bode, (p) => p.db, svgW, svgH, svgPad, -60, 20)}
                      />
                      <polyline
                        fill="none"
                        className="stroke-current text-ink-muted"
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                        points={buildLogBodePolyline(bode, (p) => p.phaseDeg, svgW, svgH, svgPad, -180, 180)}
                      />
                    </>
                  )}
                  <text x={svgPad} y={15} fontSize={10} fontFamily="monospace" className="fill-current text-ink-muted">
                    Gain [-60..+20 dB] (solid) / Phase [-180..+180°] (dashed)
                  </text>
                  <text x={svgPad} y={svgH - 6} fontSize={10} fontFamily="monospace" className="fill-current text-ink-muted">
                    {bodeStartHz} Hz → {formatEng(bodeStopHz, "Hz", 0)} (node: {ch2})
                  </text>
                </svg>
                {bode.length > 0 && (
                  <div className="mt-2 flex items-center justify-between font-mono text-xs text-ink-muted">
                    <span>@{bode[0].freqHz.toFixed(0)} Hz: {bode[0].db.toFixed(1)} dB</span>
                    <span className="text-accent">
                      @{formatEng(bode[bode.length - 1].freqHz, "Hz", 0)}: {bode[bode.length - 1].db.toFixed(1)} dB ({bode[bode.length - 1].phaseDeg.toFixed(0)}°)
                    </span>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
      {/* Integrated Real-Device, Fault Injection & Board-Repair Bench */}
      <section className="mt-8 border-t border-hairline pt-6" aria-label={isZh ? "修板子排障挑战台" : "Board-Repair Bench"}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {(Object.keys(FAULT_SCENARIOS) as FaultScenarioId[]).map((id) => {
            const active = faultScenario === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setFaultScenario(id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-hairline bg-surface text-ink hover:bg-surface-sunken"
                }`}
              >
                {FAULT_SCENARIOS[id].title[isZh ? "zh" : "en"]}
              </button>
            )
          })}
        </div>
        <FaultLabWidget scenario={faultScenario} />
      </section>
    </main>
  )
}
