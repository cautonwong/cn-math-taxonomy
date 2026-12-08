import * as React from "react"
import { BarChart3, Box, Compass, TrendingUp } from "lucide-react"
import { useLocale } from "jim-learn/kit"

export type MathLabMode = "calculus" | "conics" | "vectors" | "probability"

export interface MathLabProps {
  mode: MathLabMode
}

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  let res = 1
  for (let i = 1; i <= Math.min(k, n - k); i++) {
    res = (res * (n - i + 1)) / i
  }
  return res
}

export function MathLab({ mode }: MathLabProps) {
  const locale = useLocale()
  const isZh = locale === "zh"

  // 1. Calculus state: f(x) = a*x^2 + 1 on [0, 4]
  const [coeffA, setCoeffA] = React.useState(0.5)
  const [x0, setX0] = React.useState(2)
  const [nRects, setNRects] = React.useState(8)

  // 2. Conics state
  const [conicKind, setConicKind] = React.useState<"ellipse" | "hyperbola">("ellipse")
  const [semiA, setSemiA] = React.useState(5)
  const [semiB, setSemiB] = React.useState(3)

  // 3. 3D Vectors state
  const [ax, setAx] = React.useState(1)
  const [ay, setAy] = React.useState(2)
  const [az, setAz] = React.useState(2)
  const [bx, setBx] = React.useState(2)
  const [by, setBy] = React.useState(-1)
  const [bz, setBz] = React.useState(0)

  // 4. Binomial / Normal distribution state
  const [trialsN, setTrialsN] = React.useState(12)
  const [probP, setProbP] = React.useState(0.5)

  if (mode === "calculus") {
    const f = (x: number) => coeffA * x * x + 1
    const df = (x: number) => 2 * coeffA * x
    const fx0 = f(x0)
    const slope = df(x0)
    const exactInt = (coeffA * 64) / 3 + 4 // integral of (a*x^2 + 1) from 0 to 4
    const dx = 4 / nRects
    let riemann = 0
    const rects = Array.from({ length: nRects }, (_, i) => {
      const mid = (i + 0.5) * dx
      const h = f(mid)
      riemann += h * dx
      return { x: i * dx, h }
    })

    const maxY = Math.max(f(4), 6)
    const toX = (x: number) => 20 + (x / 4) * 280
    const toY = (y: number) => 110 - (y / maxY) * 90
    const curvePts = Array.from({ length: 41 }, (_, i) => {
      const x = (i / 40) * 4
      return `${toX(x).toFixed(1)},${toY(f(x)).toFixed(1)}`
    }).join(" ")

    return (
      <section className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5" aria-label={isZh ? "导数切线与定积分黎曼和实验台" : "Derivative & Integral Lab"}>
        <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3">
          <TrendingUp className="h-4 w-4 text-accent" />
          <h3 className="text-base font-semibold text-ink">
            {isZh ? "导数切线与黎曼和定积分实验台" : "Tangent Slope & Riemann Sum Lab"}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
          <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5">
            <div className="font-mono text-ink">f(x) = {coeffA.toFixed(2)}x² + 1, x ∈ [0, 4]</div>
            <label className="block text-ink-muted">
              <span>{isZh ? "二次系数 a" : "Coefficient a"}: {coeffA.toFixed(2)}</span>
              <input type="range" min={0.1} max={1.2} step={0.1} value={coeffA} onChange={(e) => setCoeffA(Number(e.target.value))} className="mt-1 w-full" />
            </label>
            <label className="block text-ink-muted">
              <span>{isZh ? "切点横坐标 x₀" : "Tangent x₀"}: {x0.toFixed(1)}</span>
              <input type="range" min={0} max={4} step={0.2} value={x0} onChange={(e) => setX0(Number(e.target.value))} className="mt-1 w-full" />
            </label>
            <label className="block text-ink-muted">
              <span>{isZh ? "黎曼矩形划分 N" : "Riemann partitions N"}: {nRects}</span>
              <input type="range" min={2} max={32} step={2} value={nRects} onChange={(e) => setNRects(Number(e.target.value))} className="mt-1 w-full" />
            </label>
          </div>

          <div className="space-y-2 rounded-lg border border-hairline bg-surface-sunken p-3.5 font-mono">
            <div className="text-ink" data-testid="calc-deriv">
              f({x0.toFixed(1)}) = {fx0.toFixed(2)} · f&apos;({x0.toFixed(1)}) = <span className="font-semibold text-accent">{slope.toFixed(2)}</span>
            </div>
            <div className="text-ink-muted" data-testid="calc-int">
              Riemann({nRects}) = {riemann.toFixed(3)} · Exact ∫₀⁴ = {exactInt.toFixed(3)}
            </div>
            <svg viewBox="0 0 320 124" className="mt-2 w-full rounded-md border border-hairline bg-surface" role="img" aria-label="Calculus curve and Riemann sum">
              {rects.map((r, idx) => (
                <rect
                  key={idx}
                  x={toX(r.x)}
                  y={toY(r.h)}
                  width={(dx / 4) * 280}
                  height={110 - toY(r.h)}
                  className="fill-accent/15 stroke-accent/50"
                  strokeWidth={0.8}
                />
              ))}
              <polyline fill="none" className="stroke-accent" strokeWidth={2} points={curvePts} />
              <circle cx={toX(x0)} cy={toY(fx0)} r={4} className="fill-accent" />
            </svg>
          </div>
        </div>
      </section>
    )
  }

  if (mode === "conics") {
    const a = conicKind === "ellipse" ? Math.max(semiA, semiB + 0.5) : semiA
    const b = semiB
    const c = conicKind === "ellipse" ? Math.sqrt(Math.max(0, a * a - b * b)) : Math.sqrt(a * a + b * b)
    const ecc = c / a
    const directrix = (a * a) / (c || 1e-6)

    return (
      <section className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5" aria-label={isZh ? "圆锥曲线离心率实验台" : "Conic Sections Lab"}>
        <div className="mb-4 flex items-center justify-between border-b border-hairline pb-3">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-accent" />
            <h3 className="text-base font-semibold text-ink">
              {isZh ? "椭圆与双曲线离心率实时实验台" : "Ellipse & Hyperbola Eccentricity Lab"}
            </h3>
          </div>
          <div className="inline-flex rounded-lg border border-hairline bg-surface-sunken p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setConicKind("ellipse")}
              className={`rounded-md px-2.5 py-1 font-medium ${conicKind === "ellipse" ? "bg-surface text-accent" : "text-ink-muted"}`}
            >
              {isZh ? "椭圆" : "Ellipse"}
            </button>
            <button
              type="button"
              onClick={() => setConicKind("hyperbola")}
              className={`rounded-md px-2.5 py-1 font-medium ${conicKind === "hyperbola" ? "bg-surface text-accent" : "text-ink-muted"}`}
            >
              {isZh ? "双曲线" : "Hyperbola"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
          <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5">
            <label className="block text-ink-muted">
              <span>a = {a.toFixed(1)}</span>
              <input type="range" min={2} max={8} step={0.5} value={semiA} onChange={(e) => setSemiA(Number(e.target.value))} className="mt-1 w-full" />
            </label>
            <label className="block text-ink-muted">
              <span>b = {b.toFixed(1)}</span>
              <input type="range" min={1} max={7} step={0.5} value={semiB} onChange={(e) => setSemiB(Number(e.target.value))} className="mt-1 w-full" />
            </label>
          </div>

          <div className="space-y-2 rounded-lg border border-hairline bg-surface-sunken p-3.5 font-mono">
            <div className="text-ink" data-testid="conics-ecc">
              c = {c.toFixed(2)} · e = c/a = <span className="font-semibold text-accent">{ecc.toFixed(3)}</span>
            </div>
            <div className="text-ink-muted">
              {isZh ? "焦点" : "Foci"}: (±{c.toFixed(2)}, 0) · {isZh ? "准线" : "Directrix"}: x = ±{directrix.toFixed(2)}
            </div>
            {conicKind === "hyperbola" && (
              <div className="text-ink-muted">
                {isZh ? "渐近线" : "Asymptotes"}: y = ±{(b / a).toFixed(2)}x
              </div>
            )}
          </div>
        </div>
      </section>
    )
  }

  if (mode === "vectors") {
    const dot = ax * bx + ay * by + az * bz
    const magA = Math.hypot(ax, ay, az)
    const magB = Math.hypot(bx, by, bz)
    const cosT = magA > 0 && magB > 0 ? Math.max(-1, Math.min(1, dot / (magA * magB))) : 0
    const angleDeg = (Math.acos(cosT) * 180) / Math.PI
    const cx = ay * bz - az * by
    const cy = az * bx - ax * bz
    const cz = ax * by - ay * bx

    return (
      <section className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5" aria-label={isZh ? "空间向量数量积与夹角实验台" : "3D Vector Dot & Cross Product Lab"}>
        <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3">
          <Box className="h-4 w-4 text-accent" />
          <h3 className="text-base font-semibold text-ink">
            {isZh ? "空间向量数量积、夹角与法向量实验台" : "3D Vectors: Dot Product, Angle & Cross Product"}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
          <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5 font-mono">
            <div>a = ({ax}, {ay}, {az})</div>
            <div className="grid grid-cols-3 gap-2">
              <input type="range" min={-5} max={5} step={1} value={ax} onChange={(e) => setAx(Number(e.target.value))} aria-label="ax" />
              <input type="range" min={-5} max={5} step={1} value={ay} onChange={(e) => setAy(Number(e.target.value))} aria-label="ay" />
              <input type="range" min={-5} max={5} step={1} value={az} onChange={(e) => setAz(Number(e.target.value))} aria-label="az" />
            </div>
            <div>b = ({bx}, {by}, {bz})</div>
            <div className="grid grid-cols-3 gap-2">
              <input type="range" min={-5} max={5} step={1} value={bx} onChange={(e) => setBx(Number(e.target.value))} aria-label="bx" />
              <input type="range" min={-5} max={5} step={1} value={by} onChange={(e) => setBy(Number(e.target.value))} aria-label="by" />
              <input type="range" min={-5} max={5} step={1} value={bz} onChange={(e) => setBz(Number(e.target.value))} aria-label="bz" />
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-hairline bg-surface-sunken p-3.5 font-mono">
            <div className="text-ink" data-testid="vec-dot">
              a·b = <span className="font-semibold text-accent">{dot}</span> · θ = <span className="font-semibold text-accent">{angleDeg.toFixed(1)}°</span>
            </div>
            <div className="text-ink-muted">
              |a| = {magA.toFixed(2)} · |b| = {magB.toFixed(2)}
            </div>
            <div className="text-ink-muted" data-testid="vec-cross">
              a × b = ({cx}, {cy}, {cz}) {dot === 0 ? (isZh ? "· 两向量正交" : "· Orthogonal") : ""}
            </div>
          </div>
        </div>
      </section>
    )
  }

  // probability mode
  const mean = trialsN * probP
  const variance = trialsN * probP * (1 - probP)
  const std = Math.sqrt(variance)
  const probs = Array.from({ length: trialsN + 1 }, (_, k) => comb(trialsN, k) * Math.pow(probP, k) * Math.pow(1 - probP, trialsN - k))
  const maxP = Math.max(...probs, 0.01)

  return (
    <section className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5" aria-label={isZh ? "二项分布与正态近似实验台" : "Binomial & Normal Distribution Lab"}>
      <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3">
        <BarChart3 className="h-4 w-4 text-accent" />
        <h3 className="text-base font-semibold text-ink">
          {isZh ? "二项分布 B(n, p) 与正态近似实验台" : "Binomial B(n, p) & Normal Approximation Lab"}
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
        <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5">
          <label className="block text-ink-muted">
            <span>{isZh ? "试验次数 n" : "Trials n"}: {trialsN}</span>
            <input type="range" min={4} max={24} step={1} value={trialsN} onChange={(e) => setTrialsN(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <label className="block text-ink-muted">
            <span>{isZh ? "成功概率 p" : "Probability p"}: {probP.toFixed(2)}</span>
            <input type="range" min={0.1} max={0.9} step={0.05} value={probP} onChange={(e) => setProbP(Number(e.target.value))} className="mt-1 w-full" />
          </label>
          <div className="border-t border-hairline pt-2 font-mono text-ink" data-testid="prob-stats">
            E(X) = np = <span className="font-semibold text-accent">{mean.toFixed(2)}</span> · D(X) = {variance.toFixed(2)} · σ = {std.toFixed(2)}
          </div>
        </div>

        <div className="rounded-lg border border-hairline bg-surface-sunken p-3.5">
          <svg viewBox="0 0 320 116" className="w-full rounded-md border border-hairline bg-surface" role="img" aria-label="Binomial PMF histogram">
            {probs.map((pk, k) => {
              const barW = 280 / (trialsN + 1)
              const h = (pk / maxP) * 86
              return (
                <rect
                  key={k}
                  x={20 + k * barW + 1}
                  y={100 - h}
                  width={Math.max(2, barW - 2)}
                  height={h}
                  className="fill-accent/70"
                />
              )
            })}
          </svg>
        </div>
      </div>
    </section>
  )
}
