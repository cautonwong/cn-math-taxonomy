import { useMemo, useState } from "react"
import { useLocale } from "jim-learn/kit"

export type ChemistryMode = "periodic" | "molecules" | "titration" | "electrochem"

interface ElementInfo {
  z: number
  symbol: string
  nameZh: string
  nameEn: string
  period: number
  group: string
  mass: string
  config: string
  shells: number[]
  eneg: string
  categoryZh: string
  categoryEn: string
}

const ELEMENTS: ElementInfo[] = [
  { z: 1, symbol: "H", nameZh: "氢", nameEn: "Hydrogen", period: 1, group: "IA", mass: "1.008", config: "1s¹", shells: [1], eneg: "2.20", categoryZh: "非金属", categoryEn: "Nonmetal" },
  { z: 2, symbol: "He", nameZh: "氦", nameEn: "Helium", period: 1, group: "0", mass: "4.003", config: "1s²", shells: [2], eneg: "—", categoryZh: "稀有气体", categoryEn: "Noble gas" },
  { z: 6, symbol: "C", nameZh: "碳", nameEn: "Carbon", period: 2, group: "IVA", mass: "12.01", config: "1s² 2s² 2p²", shells: [2, 4], eneg: "2.55", categoryZh: "非金属", categoryEn: "Nonmetal" },
  { z: 7, symbol: "N", nameZh: "氮", nameEn: "Nitrogen", period: 2, group: "VA", mass: "14.01", config: "1s² 2s² 2p³", shells: [2, 5], eneg: "3.04", categoryZh: "非金属", categoryEn: "Nonmetal" },
  { z: 8, symbol: "O", nameZh: "氧", nameEn: "Oxygen", period: 2, group: "VIA", mass: "16.00", config: "1s² 2s² 2p⁴", shells: [2, 6], eneg: "3.44", categoryZh: "非金属", categoryEn: "Nonmetal" },
  { z: 11, symbol: "Na", nameZh: "钠", nameEn: "Sodium", period: 3, group: "IA", mass: "22.99", config: "[Ne] 3s¹", shells: [2, 8, 1], eneg: "0.93", categoryZh: "碱金属", categoryEn: "Alkali metal" },
  { z: 17, symbol: "Cl", nameZh: "氯", nameEn: "Chlorine", period: 3, group: "VIIA", mass: "35.45", config: "[Ne] 3s² 3p⁵", shells: [2, 8, 7], eneg: "3.16", categoryZh: "卤素", categoryEn: "Halogen" },
  { z: 26, symbol: "Fe", nameZh: "铁", nameEn: "Iron", period: 4, group: "VIII", mass: "55.85", config: "[Ar] 3d⁶ 4s²", shells: [2, 8, 14, 2], eneg: "1.83", categoryZh: "过渡金属", categoryEn: "Transition metal" },
  { z: 29, symbol: "Cu", nameZh: "铜", nameEn: "Copper", period: 4, group: "IB", mass: "63.55", config: "[Ar] 3d¹⁰ 4s¹", shells: [2, 8, 18, 1], eneg: "1.90", categoryZh: "过渡金属", categoryEn: "Transition metal" },
]

interface MoleculeModel {
  id: string
  formula: string
  nameZh: string
  nameEn: string
  geometryZh: string
  geometryEn: string
  hybrid: string
  angle: string
  polarZh: string
  polarEn: string
  center: string
  ligands: Array<{ label: string; x: number; y: number; z: number }>
  lonePairs: number
}

const MOLECULES: MoleculeModel[] = [
  {
    id: "co2",
    formula: "CO₂",
    nameZh: "二氧化碳",
    nameEn: "Carbon Dioxide",
    geometryZh: "直线形",
    geometryEn: "Linear",
    hybrid: "sp",
    angle: "180°",
    polarZh: "非极性分子",
    polarEn: "Nonpolar",
    center: "C",
    ligands: [
      { label: "O", x: -72, y: 0, z: 0 },
      { label: "O", x: 72, y: 0, z: 0 },
    ],
    lonePairs: 0,
  },
  {
    id: "h2o",
    formula: "H₂O",
    nameZh: "水",
    nameEn: "Water",
    geometryZh: "V 形（角形）",
    geometryEn: "Bent (V-shaped)",
    hybrid: "sp³",
    angle: "104.5°",
    polarZh: "极性分子",
    polarEn: "Polar",
    center: "O",
    ligands: [
      { label: "H", x: -55, y: 42, z: 0 },
      { label: "H", x: 55, y: 42, z: 0 },
    ],
    lonePairs: 2,
  },
  {
    id: "nh3",
    formula: "NH₃",
    nameZh: "氨气",
    nameEn: "Ammonia",
    geometryZh: "三角锥形",
    geometryEn: "Trigonal Pyramidal",
    hybrid: "sp³",
    angle: "107.3°",
    polarZh: "极性分子",
    polarEn: "Polar",
    center: "N",
    ligands: [
      { label: "H", x: -54, y: 34, z: 32 },
      { label: "H", x: 54, y: 34, z: 32 },
      { label: "H", x: 0, y: 34, z: -58 },
    ],
    lonePairs: 1,
  },
  {
    id: "ch4",
    formula: "CH₄",
    nameZh: "甲烷",
    nameEn: "Methane",
    geometryZh: "正四面体形",
    geometryEn: "Tetrahedral",
    hybrid: "sp³",
    angle: "109.5°",
    polarZh: "非极性分子",
    polarEn: "Nonpolar",
    center: "C",
    ligands: [
      { label: "H", x: 0, y: -68, z: 0 },
      { label: "H", x: -58, y: 34, z: 32 },
      { label: "H", x: 58, y: 34, z: 32 },
      { label: "H", x: 0, y: 34, z: -60 },
    ],
    lonePairs: 0,
  },
]

function computeTitrationPh(volBaseMl: number, acidConc: number, isWeakAcid: boolean): number {
  const va = 20 // mL
  const cb = 0.1 // mol/L NaOH
  const totalVol = va + volBaseMl
  const nAcid = va * acidConc
  const nBase = volBaseMl * cb
  const ka = 1.8e-5

  if (!isWeakAcid) {
    if (Math.abs(nAcid - nBase) < 1e-6) return 7.0
    if (nAcid > nBase) {
      const h = (nAcid - nBase) / totalVol
      return Math.max(0, Math.min(14, -Math.log10(h)))
    }
    const oh = (nBase - nAcid) / totalVol
    return Math.max(0, Math.min(14, 14 + Math.log10(oh)))
  }

  // Weak acid (CH3COOH) + strong base (NaOH)
  if (volBaseMl <= 0.001) {
    const h = Math.sqrt(ka * acidConc)
    return -Math.log10(h)
  }
  if (nBase < nAcid - 1e-6) {
    // Buffer region: pH = pKa + log([A-]/[HA])
    const pKa = -Math.log10(ka)
    return pKa + Math.log10(nBase / (nAcid - nBase))
  }
  if (Math.abs(nAcid - nBase) <= 1e-6) {
    // Equivalence point: CH3COONa hydrolysis
    const cSalt = nAcid / totalVol
    const kb = 1e-14 / ka
    const oh = Math.sqrt(kb * cSalt)
    return 14 + Math.log10(oh)
  }
  const oh = (nBase - nAcid) / totalVol
  return Math.min(14, 14 + Math.log10(oh))
}

export function ChemistryLab({ mode }: { mode: ChemistryMode }) {
  const locale = useLocale()
  const isEn = locale === "en"

  // Mode 1: Periodic Table & Orbitals
  const [selectedZ, setSelectedZ] = useState(6)
  const elem = useMemo(() => ELEMENTS.find((e) => e.z === selectedZ) ?? ELEMENTS[2], [selectedZ])

  // Mode 2: 3D Molecular Geometry
  const [molId, setMolId] = useState("ch4")
  const [yawDeg, setYawDeg] = useState(25)
  const [pitchDeg, setPitchDeg] = useState(18)
  const mol = useMemo(() => MOLECULES.find((m) => m.id === molId) ?? MOLECULES[3], [molId])

  const projectedLigands = useMemo(() => {
    const yaw = (yawDeg * Math.PI) / 180
    const pitch = (pitchDeg * Math.PI) / 180
    const cosY = Math.cos(yaw)
    const sinY = Math.sin(yaw)
    const cosP = Math.cos(pitch)
    const sinP = Math.sin(pitch)
    return mol.ligands
      .map((lig, idx) => {
        const x1 = lig.x * cosY - lig.z * sinY
        const z1 = lig.x * sinY + lig.z * cosY
        const y2 = lig.y * cosP - z1 * sinP
        const z2 = lig.y * sinP + z1 * cosP
        return { ...lig, idx, px: 160 + x1, py: 95 + y2, depth: z2 }
      })
      .sort((a, b) => a.depth - b.depth)
  }, [mol, yawDeg, pitchDeg])

  // Mode 3: Acid-Base Titration & Equilibrium
  const [volNaoh, setVolNaoh] = useState(20)
  const [isWeakAcid, setIsWeakAcid] = useState(false)
  const [pressureAtm, setPressureAtm] = useState(200)
  const [tempC, setTempC] = useState(450)
  const phVal = useMemo(() => computeTitrationPh(volNaoh, 0.1, isWeakAcid), [volNaoh, isWeakAcid])
  const eqPh = useMemo(() => computeTitrationPh(20, 0.1, isWeakAcid), [isWeakAcid])
  const nh3Yield = useMemo(() => {
    const pFactor = Math.log10(pressureAtm / 10 + 1) * 18
    const tPenalty = (tempC - 350) * 0.06
    return Math.max(8, Math.min(72, 28 + pFactor - tPenalty))
  }, [pressureAtm, tempC])

  // Mode 4: Electrochemistry
  const [cellType, setCellType] = useState<"daniell" | "fe-cu" | "electrolysis">("daniell")
  const [ionRatio, setIonRatio] = useState(1.0)
  const cellInfo = useMemo(() => {
    if (cellType === "daniell") {
      const e0 = 1.1
      const eCell = e0 - (0.0592 / 2) * Math.log10(ionRatio)
      return {
        e0,
        eCell,
        anode: "Zn - 2e⁻ → Zn²⁺",
        cathode: "Cu²⁺ + 2e⁻ → Cu",
        flowZh: "电子流向：Zn 负极 → 外电路 → Cu 正极",
        flowEn: "Electron flow: Zn Anode → External Circuit → Cu Cathode",
      }
    }
    if (cellType === "fe-cu") {
      const e0 = 0.78
      const eCell = e0 - (0.0592 / 2) * Math.log10(ionRatio)
      return {
        e0,
        eCell,
        anode: "Fe - 2e⁻ → Fe²⁺",
        cathode: "Cu²⁺ + 2e⁻ → Cu",
        flowZh: "电子流向：Fe 负极 → 外电路 → Cu 正极",
        flowEn: "Electron flow: Fe Anode → External Circuit → Cu Cathode",
      }
    }
    return {
      e0: -0.98,
      eCell: -0.98 - (0.0592 / 2) * Math.log10(ionRatio),
      anode: "2Cl⁻ - 2e⁻ → Cl₂↑ (阳极氧化)",
      cathode: "Cu²⁺ + 2e⁻ → Cu (阴极还原)",
      flowZh: "外接直流电源驱动非自发反应：阴极析出铜，阳极产生氯气",
      flowEn: "External DC drives non-spontaneous electrolysis: Cu at cathode, Cl₂ at anode",
    }
  }, [cellType, ionRatio])

  if (mode === "periodic") {
    return (
      <div className="my-6 rounded-xl border border-edge bg-surface p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink">
            {isEn ? "Atomic Orbitals & Periodic Trends" : "原子核外电子排布与周期律交互台"}
          </span>
          <span className="text-xs text-muted" data-testid="chem-elem-summary">
            Z = {elem.z} · {elem.symbol} ({isEn ? elem.nameEn : elem.nameZh}) · {elem.config}
          </span>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {ELEMENTS.map((item) => (
            <button
              key={item.z}
              type="button"
              onClick={() => setSelectedZ(item.z)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                item.z === elem.z
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-edge bg-canvas text-ink hover:border-accent/50"
              }`}
            >
              {item.z} {item.symbol}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <svg viewBox="0 0 260 200" className="w-full rounded-lg border border-edge bg-canvas" aria-label="Bohr shell diagram">
            <circle cx={130} cy={100} r={18} className="fill-accent/20 stroke-accent" strokeWidth={2} />
            <text x={130} y={104} textAnchor="middle" className="fill-ink text-xs font-semibold">
              +{elem.z}
            </text>
            {elem.shells.map((count, sIdx) => {
              const r = 34 + sIdx * 20
              return (
                <g key={sIdx}>
                  <circle cx={130} cy={100} r={r} fill="none" className="stroke-edge" strokeWidth={1.2} strokeDasharray="3 2" />
                  {Array.from({ length: count }).map((_, eIdx) => {
                    const angle = (2 * Math.PI * eIdx) / count - Math.PI / 2
                    const ex = 130 + r * Math.cos(angle)
                    const ey = 100 + r * Math.sin(angle)
                    return <circle key={eIdx} cx={ex} cy={ey} r={3} className="fill-accent" />
                  })}
                </g>
              )
            })}
          </svg>

          <div className="space-y-2 rounded-lg border border-edge bg-canvas p-3 text-xs text-ink">
            <div>
              <span className="text-muted">{isEn ? "Period / Group: " : "周期与族："}</span>
              <span className="font-mono font-semibold">
                {isEn ? `Period ${elem.period}, Group ${elem.group}` : `第 ${elem.period} 周期 · ${elem.group} 族`}
              </span>
            </div>
            <div>
              <span className="text-muted">{isEn ? "Shells (K/L/M/N): " : "分层排布："}</span>
              <span className="font-mono font-semibold">{elem.shells.join(" - ")}</span>
            </div>
            <div>
              <span className="text-muted">{isEn ? "Orbital Config: " : "电子排布式："}</span>
              <span className="font-mono font-semibold">{elem.config}</span>
            </div>
            <div>
              <span className="text-muted">{isEn ? "Electronegativity: " : "泡利电负性："}</span>
              <span className="font-mono font-semibold">{elem.eneg}</span>
            </div>
            <div>
              <span className="text-muted">{isEn ? "Relative Atomic Mass: " : "相对原子质量："}</span>
              <span className="font-mono font-semibold">{elem.mass}</span>
            </div>
            <div>
              <span className="text-muted">{isEn ? "Category: " : "元素类别："}</span>
              <span className="font-semibold">{isEn ? elem.categoryEn : elem.categoryZh}</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (mode === "molecules") {
    return (
      <div className="my-6 rounded-xl border border-edge bg-surface p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink">
            {isEn ? "3D VSEPR Molecular Geometry" : "3D 分子空间构型与 VSEPR 理论实验室"}
          </span>
          <span className="text-xs font-mono text-accent" data-testid="chem-mol-summary">
            {mol.formula} · {isEn ? mol.geometryEn : mol.geometryZh} · {mol.hybrid} · {mol.angle}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {MOLECULES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMolId(m.id)}
              className={`rounded-lg border px-3 py-1 text-xs font-medium ${
                m.id === mol.id
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-edge bg-canvas text-ink hover:border-accent/50"
              }`}
            >
              {m.formula} ({isEn ? m.nameEn : m.nameZh})
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <svg viewBox="0 0 320 190" className="w-full rounded-lg border border-edge bg-canvas" aria-label="3D molecule projection">
            {projectedLigands.filter((l) => l.depth < 0).map((l) => (
              <g key={`back-${l.idx}`}>
                <line x1={160} y1={95} x2={l.px} y2={l.py} className="stroke-muted" strokeWidth={3} />
                <circle cx={l.px} cy={l.py} r={12} className="fill-surface stroke-edge" strokeWidth={2} />
                <text x={l.px} y={l.py + 4} textAnchor="middle" className="fill-ink text-xs font-semibold">{l.label}</text>
              </g>
            ))}
            <circle cx={160} cy={95} r={18} className="fill-accent/20 stroke-accent" strokeWidth={2.5} />
            <text x={160} y={99} textAnchor="middle" className="fill-ink text-sm font-semibold">{mol.center}</text>
            {projectedLigands.filter((l) => l.depth >= 0).map((l) => (
              <g key={`front-${l.idx}`}>
                <line x1={160} y1={95} x2={l.px} y2={l.py} className="stroke-ink" strokeWidth={3.5} />
                <circle cx={l.px} cy={l.py} r={14} className="fill-surface stroke-accent" strokeWidth={2} />
                <text x={l.px} y={l.py + 4} textAnchor="middle" className="fill-ink text-xs font-semibold">{l.label}</text>
              </g>
            ))}
          </svg>

          <div className="space-y-3 rounded-lg border border-edge bg-canvas p-3 text-xs text-ink">
            <label className="block">
              <span className="mb-1 block text-muted">{isEn ? `Azimuth Yaw: ${yawDeg}°` : `水平旋转角：${yawDeg}°`}</span>
              <input type="range" min={-180} max={180} value={yawDeg} onChange={(e) => setYawDeg(Number(e.target.value))} className="w-full" />
            </label>
            <label className="block">
              <span className="mb-1 block text-muted">{isEn ? `Elevation Pitch: ${pitchDeg}°` : `俯仰视角：${pitchDeg}°`}</span>
              <input type="range" min={-60} max={60} value={pitchDeg} onChange={(e) => setPitchDeg(Number(e.target.value))} className="w-full" />
            </label>
            <div className="space-y-1 border-t border-edge pt-2">
              <div>{isEn ? "Hybridization: " : "中心原子杂化类型："}{mol.hybrid}</div>
              <div>{isEn ? "Lone Pairs: " : "中心原子孤电子对数："}{mol.lonePairs}</div>
              <div>{isEn ? "Bond Angle: " : "实测键角："}{mol.angle}</div>
              <div>{isEn ? "Polarity: " : "分子极性："}{isEn ? mol.polarEn : mol.polarZh}</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (mode === "titration") {
    const curvePoints = Array.from({ length: 41 }, (_, v) => {
      const ph = computeTitrationPh(v, 0.1, isWeakAcid)
      const x = 35 + (v / 40) * 260
      const y = 160 - (ph / 14) * 135
      return `${x.toFixed(1)},${y.toFixed(1)}`
    }).join(" ")
    const curX = 35 + (volNaoh / 40) * 260
    const curY = 160 - (phVal / 14) * 135
    const phenolphthalein = phVal >= 8.2 ? (isEn ? "Pink/Red" : "浅红/紫红") : (isEn ? "Colorless" : "无色")

    return (
      <div className="my-6 rounded-xl border border-edge bg-surface p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink">
            {isEn ? "Acid-Base Titration & Chemical Equilibrium" : "酸碱中和滴定曲线与勒夏特列平衡"}
          </span>
          <span className="text-xs font-mono text-accent" data-testid="chem-titration-readout">
            V(NaOH) = {volNaoh.toFixed(1)} mL · pH = {phVal.toFixed(2)} · {isEn ? `Eq pH = ${eqPh.toFixed(2)}` : `等当点 pH = ${eqPh.toFixed(2)}`}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIsWeakAcid(false)}
            className={`rounded-lg border px-3 py-1 text-xs font-medium ${!isWeakAcid ? "border-accent bg-accent/10 text-accent" : "border-edge bg-canvas text-ink"}`}
          >
            {isEn ? "0.1 M HCl (Strong)" : "0.1 M 盐酸（强酸）"}
          </button>
          <button
            type="button"
            onClick={() => setIsWeakAcid(true)}
            className={`rounded-lg border px-3 py-1 text-xs font-medium ${isWeakAcid ? "border-accent bg-accent/10 text-accent" : "border-edge bg-canvas text-ink"}`}
          >
            {isEn ? "0.1 M CH₃COOH (Weak)" : "0.1 M 醋酸（弱酸）"}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <svg viewBox="0 0 320 185" className="w-full rounded-lg border border-edge bg-canvas" aria-label="Titration curve">
            <line x1={35} y1={25} x2={35} y2={160} className="stroke-edge" strokeWidth={1.5} />
            <line x1={35} y1={160} x2={295} y2={160} className="stroke-edge" strokeWidth={1.5} />
            <line x1={35} y1={160 - (7 / 14) * 135} x2={295} y2={160 - (7 / 14) * 135} className="stroke-muted" strokeDasharray="3 3" strokeWidth={1} />
            <polyline fill="none" className="stroke-accent" strokeWidth={2.5} points={curvePoints} />
            <circle cx={curX} cy={curY} r={5} className="fill-accent" />
            <text x={14} y={30} className="fill-muted text-xs">14</text>
            <text x={18} y={96} className="fill-muted text-xs">7</text>
            <text x={240} y={176} className="fill-muted text-xs">40 mL</text>
          </svg>

          <div className="space-y-3 rounded-lg border border-edge bg-canvas p-3 text-xs text-ink">
            <label className="block">
              <span className="mb-1 block text-muted">{isEn ? `NaOH Added (0.1 M): ${volNaoh} mL` : `滴加 0.1 M NaOH 体积：${volNaoh} mL`}</span>
              <input type="range" min={0} max={40} step={0.5} value={volNaoh} onChange={(e) => setVolNaoh(Number(e.target.value))} className="w-full" />
            </label>
            <div>{isEn ? "Phenolphthalein Color: " : "酚酞指示剂显色："}{phenolphthalein}</div>
            <div className="border-t border-edge pt-2">
              <div className="mb-1 font-semibold">N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔH &lt; 0)</div>
              <label className="block">
                <span className="text-muted">{isEn ? `Pressure: ${pressureAtm} atm` : `压强：${pressureAtm} atm`}</span>
                <input type="range" min={10} max={400} step={10} value={pressureAtm} onChange={(e) => setPressureAtm(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block">
                <span className="text-muted">{isEn ? `Temperature: ${tempC} °C` : `温度：${tempC} °C`}</span>
                <input type="range" min={300} max={600} step={10} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="w-full" />
              </label>
              <div className="mt-1 font-mono text-accent" data-testid="chem-eq-yield">
                {isEn ? `Equilibrium NH₃ Yield ≈ ${nh3Yield.toFixed(1)}%` : `平衡时 NH₃ 产率 ≈ ${nh3Yield.toFixed(1)}%`}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Mode 4: Electrochemistry
  return (
    <div className="my-6 rounded-xl border border-edge bg-surface p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink">
          {isEn ? "Galvanic & Electrolytic Cells Lab" : "原电池与电解池电化学实验室"}
        </span>
        <span className="text-xs font-mono text-accent" data-testid="chem-echem-voltage">
          E° = {cellInfo.e0.toFixed(2)} V · E = {cellInfo.eCell.toFixed(3)} V
        </span>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCellType("daniell")}
          className={`rounded-lg border px-3 py-1 text-xs font-medium ${cellType === "daniell" ? "border-accent bg-accent/10 text-accent" : "border-edge bg-canvas text-ink"}`}
        >
          {isEn ? "Zn-Cu Galvanic" : "Zn-Cu 铜锌原电池"}
        </button>
        <button
          type="button"
          onClick={() => setCellType("fe-cu")}
          className={`rounded-lg border px-3 py-1 text-xs font-medium ${cellType === "fe-cu" ? "border-accent bg-accent/10 text-accent" : "border-edge bg-canvas text-ink"}`}
        >
          {isEn ? "Fe-Cu Galvanic" : "Fe-Cu 铁铜原电池"}
        </button>
        <button
          type="button"
          onClick={() => setCellType("electrolysis")}
          className={`rounded-lg border px-3 py-1 text-xs font-medium ${cellType === "electrolysis" ? "border-accent bg-accent/10 text-accent" : "border-edge bg-canvas text-ink"}`}
        >
          {isEn ? "CuCl₂ Electrolysis" : "电解 CuCl₂ 溶液"}
        </button>
      </div>

      <div className="space-y-3 rounded-lg border border-edge bg-canvas p-3 text-xs text-ink">
        <label className="block">
          <span className="mb-1 block text-muted">
            {isEn ? `Reaction Quotient Q = ${ionRatio.toFixed(2)}` : `离子浓度商 Q = ${ionRatio.toFixed(2)}`}
          </span>
          <input type="range" min={0.1} max={10} step={0.1} value={ionRatio} onChange={(e) => setIonRatio(Number(e.target.value))} className="w-full" />
        </label>
        <div className="grid gap-2 md:grid-cols-2">
          <div className="rounded border border-edge bg-surface p-2">
            <div className="font-semibold text-accent">{isEn ? "Oxidation (Anode / 负极)" : "氧化反应（负极 / 阳极）"}</div>
            <div className="mt-1 font-mono">{cellInfo.anode}</div>
          </div>
          <div className="rounded border border-edge bg-surface p-2">
            <div className="font-semibold text-accent">{isEn ? "Reduction (Cathode / 正极)" : "还原反应（正极 / 阴极）"}</div>
            <div className="mt-1 font-mono">{cellInfo.cathode}</div>
          </div>
        </div>
        <div className="text-muted">{isEn ? cellInfo.flowEn : cellInfo.flowZh}</div>
      </div>
    </div>
  )
}
