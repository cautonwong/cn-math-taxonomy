import * as React from "react"
import { Activity, Atom, Compass, Zap } from "lucide-react"
import { useLocale } from "jim-learn/kit"

export type PhysicsLabMode = "collision" | "shm" | "optics" | "induction"

export interface PhysicsLabProps {
  mode: PhysicsLabMode
}

export function PhysicsLab({ mode }: PhysicsLabProps) {
  const locale = useLocale()
  const isZh = locale === "zh"

  // 1. 1D Collision state
  const [m1, setM1] = React.useState(2)
  const [v1, setV1] = React.useState(6)
  const [m2, setM2] = React.useState(4)
  const [v2, setV2] = React.useState(-2)
  const [restitution, setRestitution] = React.useState(1)

  // 2. SHM state
  const [mass, setMass] = React.useState(1)
  const [kSpring, setKSpring] = React.useState(16)
  const [amp, setAmp] = React.useState(0.2)
  const [phaseDeg, setPhaseDeg] = React.useState(30)

  // 3. Optics state (Snell + Thin Lens)
  const [n1, setN1] = React.useState(1.5)
  const [n2, setN2] = React.useState(1.0)
  const [theta1Deg, setTheta1Deg] = React.useState(35)
  const [focalCm, setFocalCm] = React.useState(15)
  const [objCm, setObjCm] = React.useState(30)

  // 4. Faraday Induction state
  const [bTesla, setBTesla] = React.useState(0.5)
  const [lengthM, setLengthM] = React.useState(0.4)
  const [velMs, setVelMs] = React.useState(5)
  const [resOhm, setResOhm] = React.useState(2)

  if (mode === "collision") {
    const pBefore = m1 * v1 + m2 * v2
    const v1After = (m1 * v1 + m2 * v2 + m2 * restitution * (v2 - v1)) / (m1 + m2)
    const v2After = (m1 * v1 + m2 * v2 + m1 * restitution * (v1 - v2)) / (m1 + m2)
    const pAfter = m1 * v1After + m2 * v2After
    const ekBefore = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2
    const ekAfter = 0.5 * m1 * v1After * v1After + 0.5 * m2 * v2After * v2After
    const ekLoss = Math.max(0, ekBefore - ekAfter)

    return (
      <section className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5" aria-label={isZh ? "一维碰撞动量守恒实验台" : "1D Collision Momentum Lab"}>
        <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3">
          <Atom className="h-4 w-4 text-accent" />
          <h3 className="text-base font-semibold text-ink">
            {isZh ? "一维弹性 / 非弹性碰撞实时实验台" : "1D Elastic & Inelastic Collision Lab"}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
          <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5">
            <label className="block text-ink-muted">
              <span>m₁ = {m1} kg · v₁ = {v1} m/s</span>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input type="range" min={1} max={10} step={1} value={m1} onChange={(e) => setM1(Number(e.target.value))} aria-label="m1" />
                <input type="range" min={-10} max={10} step={1} value={v1} onChange={(e) => setV1(Number(e.target.value))} aria-label="v1" />
              </div>
            </label>
            <label className="block text-ink-muted">
              <span>m₂ = {m2} kg · v₂ = {v2} m/s</span>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input type="range" min={1} max={10} step={1} value={m2} onChange={(e) => setM2(Number(e.target.value))} aria-label="m2" />
                <input type="range" min={-10} max={10} step={1} value={v2} onChange={(e) => setV2(Number(e.target.value))} aria-label="v2" />
              </div>
            </label>
            <label className="block text-ink-muted">
              <span>{isZh ? "恢复系数 e（1=完全弹性，0=完全非弹性）" : "Restitution e (1=elastic, 0=inelastic)"}: {restitution.toFixed(2)}</span>
              <input type="range" min={0} max={1} step={0.05} value={restitution} onChange={(e) => setRestitution(Number(e.target.value))} className="mt-1 w-full" />
            </label>
          </div>

          <div className="space-y-2 rounded-lg border border-hairline bg-surface-sunken p-3.5 font-mono">
            <div className="text-ink" data-testid="collision-v">
              v₁&apos; = <span className="font-semibold text-accent">{v1After.toFixed(2)} m/s</span> · v₂&apos; = <span className="font-semibold text-accent">{v2After.toFixed(2)} m/s</span>
            </div>
            <div className="text-ink-muted" data-testid="collision-p">
              p_before = {pBefore.toFixed(2)} kg·m/s · p_after = {pAfter.toFixed(2)} kg·m/s
            </div>
            <div className="text-ink-muted" data-testid="collision-ek">
              E_k: {ekBefore.toFixed(1)} J → {ekAfter.toFixed(1)} J (ΔE_k = −{ekLoss.toFixed(1)} J)
            </div>
            <svg viewBox="0 0 320 76" className="mt-2 w-full rounded-md border border-hairline bg-surface" role="img" aria-label="Collision diagram">
              <line x1={16} y1={58} x2={304} y2={58} className="stroke-current text-ink-muted" strokeWidth={1.5} />
              <rect x={80} y={24} width={44} height={34} rx={4} className="fill-surface-sunken stroke-accent" strokeWidth={2} />
              <text x={102} y={45} textAnchor="middle" fontSize={11} className="fill-current text-ink">m₁</text>
              <rect x={196} y={24} width={44} height={34} rx={4} className="fill-surface-sunken stroke-current text-ink" strokeWidth={1.5} />
              <text x={218} y={45} textAnchor="middle" fontSize={11} className="fill-current text-ink">m₂</text>
            </svg>
          </div>
        </div>
      </section>
    )
  }

  if (mode === "shm") {
    const omega = Math.sqrt(kSpring / mass)
    const period = (2 * Math.PI) / omega
    const vMax = omega * amp
    const eTotal = 0.5 * kSpring * amp * amp
    const rad = (phaseDeg * Math.PI) / 180
    const xNow = amp * Math.cos(rad)
    const epNow = 0.5 * kSpring * xNow * xNow
    const ekNow = Math.max(0, eTotal - epNow)

    const pts = Array.from({ length: 81 }, (_, i) => {
      const tNorm = i / 80
      const x = 20 + tNorm * 280
      const y = 55 - Math.cos(tNorm * 4 * Math.PI + rad) * 34
      return `${x.toFixed(1)},${y.toFixed(1)}`
    }).join(" ")

    return (
      <section className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5" aria-label={isZh ? "简谐振动实验台" : "Simple Harmonic Motion Lab"}>
        <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3">
          <Activity className="h-4 w-4 text-accent" />
          <h3 className="text-base font-semibold text-ink">
            {isZh ? "弹簧振子简谐振动与能量转换实验台" : "Spring-Mass SHM & Energy Exchange Lab"}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
          <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5">
            <label className="block text-ink-muted">
              <span>{isZh ? "质量 m" : "Mass m"}: {mass.toFixed(1)} kg</span>
              <input type="range" min={0.5} max={5} step={0.5} value={mass} onChange={(e) => setMass(Number(e.target.value))} className="mt-1 w-full" />
            </label>
            <label className="block text-ink-muted">
              <span>{isZh ? "劲度系数 k" : "Spring k"}: {kSpring} N/m</span>
              <input type="range" min={4} max={64} step={2} value={kSpring} onChange={(e) => setKSpring(Number(e.target.value))} className="mt-1 w-full" />
            </label>
            <label className="block text-ink-muted">
              <span>{isZh ? "振幅 A" : "Amplitude A"}: {amp.toFixed(2)} m · φ = {phaseDeg}°</span>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input type="range" min={0.05} max={0.5} step={0.05} value={amp} onChange={(e) => setAmp(Number(e.target.value))} aria-label="amplitude" />
                <input type="range" min={0} max={360} step={15} value={phaseDeg} onChange={(e) => setPhaseDeg(Number(e.target.value))} aria-label="phase" />
              </div>
            </label>
          </div>

          <div className="space-y-2 rounded-lg border border-hairline bg-surface-sunken p-3.5 font-mono">
            <div className="text-ink" data-testid="shm-period">
              ω = {omega.toFixed(2)} rad/s · T = <span className="font-semibold text-accent">{period.toFixed(2)} s</span> · v_max = {vMax.toFixed(2)} m/s
            </div>
            <div className="text-ink-muted" data-testid="shm-energy">
              E = {eTotal.toFixed(3)} J (E_k = {ekNow.toFixed(3)} J, E_p = {epNow.toFixed(3)} J)
            </div>
            <svg viewBox="0 0 320 110" className="mt-2 w-full rounded-md border border-hairline bg-surface" role="img" aria-label="SHM displacement curve">
              <line x1={20} y1={55} x2={300} y2={55} className="stroke-current text-ink-muted" strokeDasharray="3 3" />
              <polyline fill="none" className="stroke-accent" strokeWidth={2} points={pts} />
            </svg>
          </div>
        </div>
      </section>
    )
  }

  if (mode === "optics") {
    const sinTheta2 = (n1 / n2) * Math.sin((theta1Deg * Math.PI) / 180)
    const tir = sinTheta2 > 1
    const theta2Deg = tir ? Number.NaN : (Math.asin(sinTheta2) * 180) / Math.PI
    const criticalDeg = n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : Number.NaN

    const lensV = Math.abs(objCm - focalCm) < 0.01 ? Number.POSITIVE_INFINITY : (objCm * focalCm) / (objCm - focalCm)
    const mag = Number.isFinite(lensV) ? -lensV / objCm : Number.NaN
    const imageDesc = !Number.isFinite(lensV)
      ? isZh
        ? "焦点处不成像（平行光）"
        : "No image (parallel rays)"
      : lensV > 0
        ? isZh
          ? `倒立${Math.abs(mag) > 1 ? "放大" : Math.abs(mag) < 1 ? "缩小" : "等大"}实像`
          : `Inverted ${Math.abs(mag) > 1 ? "magnified" : "diminished"} real image`
        : isZh
          ? "正立放大虚像（放大镜）"
          : "Upright magnified virtual image"

    return (
      <section className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5" aria-label={isZh ? "光学折射与凸透镜成像实验台" : "Optics Refraction & Lens Lab"}>
        <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3">
          <Compass className="h-4 w-4 text-accent" />
          <h3 className="text-base font-semibold text-ink">
            {isZh ? "斯涅尔折射、全反射与凸透镜成像实验台" : "Snell's Law, TIR & Thin Lens Lab"}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
          <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5">
            <div className="font-semibold text-ink">{isZh ? "1. 斯涅尔折射与全反射" : "1. Refraction & TIR"}</div>
            <label className="block text-ink-muted">
              <span>n₁ = {n1.toFixed(2)} · n₂ = {n2.toFixed(2)}</span>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input type="range" min={1.0} max={2.0} step={0.05} value={n1} onChange={(e) => setN1(Number(e.target.value))} aria-label="n1" />
                <input type="range" min={1.0} max={2.0} step={0.05} value={n2} onChange={(e) => setN2(Number(e.target.value))} aria-label="n2" />
              </div>
            </label>
            <label className="block text-ink-muted">
              <span>θ₁ = {theta1Deg}°</span>
              <input type="range" min={0} max={85} step={1} value={theta1Deg} onChange={(e) => setTheta1Deg(Number(e.target.value))} className="mt-1 w-full" />
            </label>
            <div className="border-t border-hairline pt-2 font-mono text-ink" data-testid="optics-snell">
              {tir
                ? isZh
                  ? `发生全反射！(临界角 θ_c = ${criticalDeg.toFixed(1)}°)`
                  : `Total Internal Reflection! (θ_c = ${criticalDeg.toFixed(1)}°)`
                : `θ₂ = ${theta2Deg.toFixed(1)}°` + (Number.isFinite(criticalDeg) ? ` (θ_c = ${criticalDeg.toFixed(1)}°)` : "")}
            </div>
          </div>

          <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5">
            <div className="font-semibold text-ink">{isZh ? "2. 凸透镜成像公式 1/u + 1/v = 1/f" : "2. Thin Lens 1/u + 1/v = 1/f"}</div>
            <label className="block text-ink-muted">
              <span>{isZh ? "焦距 f" : "Focal f"}: {focalCm} cm · {isZh ? "物距 u" : "Object u"}: {objCm} cm</span>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input type="range" min={5} max={30} step={1} value={focalCm} onChange={(e) => setFocalCm(Number(e.target.value))} aria-label="focal" />
                <input type="range" min={5} max={80} step={1} value={objCm} onChange={(e) => setObjCm(Number(e.target.value))} aria-label="object" />
              </div>
            </label>
            <div className="border-t border-hairline pt-2 font-mono text-ink" data-testid="optics-lens">
              v = {Number.isFinite(lensV) ? `${lensV.toFixed(1)} cm` : "∞"} · M = {Number.isFinite(mag) ? `${mag.toFixed(2)}×` : "∞"}
            </div>
            <div className="font-medium text-accent">{imageDesc}</div>
          </div>
        </div>
      </section>
    )
  }

  // induction mode
  const emf = bTesla * lengthM * velMs
  const current = emf / resOhm
  const fAmpere = bTesla * current * lengthM
  const powerW = current * current * resOhm

  return (
    <section className="my-6 rounded-xl border border-hairline bg-surface p-4 sm:p-5" aria-label={isZh ? "法拉第电磁感应实验台" : "Faraday Induction Lab"}>
      <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3">
        <Zap className="h-4 w-4 text-accent" />
        <h3 className="text-base font-semibold text-ink">
          {isZh ? "导体棒切割磁感线与能量守恒实验台" : "Motional EMF & Lenz's Law Lab"}
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
        <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-sunken p-3.5">
          <label className="block text-ink-muted">
            <span>B = {bTesla.toFixed(2)} T · L = {lengthM.toFixed(2)} m</span>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <input type="range" min={0.1} max={2.0} step={0.1} value={bTesla} onChange={(e) => setBTesla(Number(e.target.value))} aria-label="B" />
              <input type="range" min={0.1} max={1.0} step={0.1} value={lengthM} onChange={(e) => setLengthM(Number(e.target.value))} aria-label="L" />
            </div>
          </label>
          <label className="block text-ink-muted">
            <span>v = {velMs.toFixed(1)} m/s · R = {resOhm.toFixed(1)} Ω</span>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <input type="range" min={1} max={20} step={1} value={velMs} onChange={(e) => setVelMs(Number(e.target.value))} aria-label="v" />
              <input type="range" min={0.5} max={10} step={0.5} value={resOhm} onChange={(e) => setResOhm(Number(e.target.value))} aria-label="R" />
            </div>
          </label>
        </div>

        <div className="space-y-2 rounded-lg border border-hairline bg-surface-sunken p-3.5 font-mono">
          <div className="text-ink" data-testid="induction-emf">
            E = B·L·v = <span className="font-semibold text-accent">{emf.toFixed(2)} V</span> · I = {current.toFixed(2)} A
          </div>
          <div className="text-ink-muted" data-testid="induction-force">
            F_Amp = B·I·L = {fAmpere.toFixed(3)} N
          </div>
          <div className="text-ink-muted" data-testid="induction-power">
            P_elec = I²R = {powerW.toFixed(2)} W = F_Amp·v ({(fAmpere * velMs).toFixed(2)} W)
          </div>
        </div>
      </div>
    </section>
  )
}
