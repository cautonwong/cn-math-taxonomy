export interface TaxonomyTopicLink {
  id: string
  subject: "physics" | "math" | "chemistry" | "biology" | "geography"
  label: string
  labelEn: string
}

export interface MainSiteLink {
  href: string
  label: string
  labelEn: string
}

export const MAIN_SITE_LINKS: MainSiteLink[] = [
  { href: "/", label: "主站首页", labelEn: "Home" },
  { href: "/explore/", label: "知识图谱", labelEn: "Knowledge Graph" },
  { href: "/diagnose/", label: "自适应诊断", labelEn: "Diagnose" },
  { href: "/learn/", label: "费曼精讲", labelEn: "Feynman Learn" },
  { href: "/labs/", label: "互动实验室", labelEn: "Labs" },
  { href: "/games/", label: "知识小游戏", labelEn: "Games" },
]

export const LESSON_TAXONOMY_MAP: Record<string, TaxonomyTopicLink[]> = {
  "chemistry/periodic-table-orbitals": [
    { id: "cnk_h015", subject: "chemistry", label: "原子结构与元素周期表", labelEn: "Atomic Structure & Periodic Table" },
    { id: "cnk_h016", subject: "chemistry", label: "元素周期律", labelEn: "Periodic Law" },
    { id: "cnk_h067", subject: "chemistry", label: "原子结构与元素的性质", labelEn: "Atomic Orbitals & Properties" },
  ],
  "chemistry/molecular-geometry-3d": [
    { id: "cnk_h070", subject: "chemistry", label: "分子的空间结构", labelEn: "3D Molecular Geometry" },
    { id: "cnk_h071", subject: "chemistry", label: "分子结构与物质的性质", labelEn: "Molecular Structure & Polarity" },
    { id: "cnk_h017", subject: "chemistry", label: "化学键", labelEn: "Chemical Bonds" },
  ],
  "chemistry/acid-base-equilibrium": [
    { id: "cnk_h053", subject: "chemistry", label: "水的电离和溶液的pH", labelEn: "Water Ionization & pH" },
    { id: "cnk_h057", subject: "chemistry", label: "强酸与强碱的中和滴定", labelEn: "Acid-Base Titration" },
    { id: "cnk_h047", subject: "chemistry", label: "化学平衡", labelEn: "Chemical Equilibrium" },
  ],
  "chemistry/electrochemistry-cells": [
    { id: "cnk_h059", subject: "chemistry", label: "原电池", labelEn: "Galvanic Cells" },
    { id: "cnk_h060", subject: "chemistry", label: "电解池", labelEn: "Electrolytic Cells" },
    { id: "cnk_h004", subject: "chemistry", label: "氧化还原反应", labelEn: "Redox Reactions" },
  ],
  "math/calculus-derivative-integral": [
    { id: "cnm_h217", subject: "math", label: "导数的概念", labelEn: "Concept of Derivative" },
    { id: "cnm_h219", subject: "math", label: "导数的几何意义", labelEn: "Geometric Meaning of Derivative" },
    { id: "cnm_h221", subject: "math", label: "基本初等函数的导数", labelEn: "Derivatives of Elementary Functions" },
  ],
  "math/conic-sections": [
    { id: "cnm_h184", subject: "math", label: "椭圆的标准方程", labelEn: "Standard Equation of Ellipse" },
    { id: "cnm_h189", subject: "math", label: "双曲线的标准方程", labelEn: "Standard Equation of Hyperbola" },
    { id: "cnm_h193", subject: "math", label: "抛物线的标准方程", labelEn: "Standard Equation of Parabola" },
  ],
  "math/vectors-3d-geometry": [
    { id: "cnm_h144", subject: "math", label: "空间向量的概念", labelEn: "3D Vectors" },
    { id: "cnm_h146", subject: "math", label: "空间向量的数量积", labelEn: "3D Dot Product" },
    { id: "cnm_h147", subject: "math", label: "空间向量的模与夹角", labelEn: "Vector Magnitude & Angle" },
  ],
  "math/probability-distributions": [
    { id: "cnm_h255", subject: "math", label: "二项分布", labelEn: "Binomial Distribution" },
    { id: "cnm_h256", subject: "math", label: "二项分布的均值与方差", labelEn: "Binomial Mean & Variance" },
    { id: "cnm_h259", subject: "math", label: "正态分布的特征", labelEn: "Normal Distribution" },
  ],
  "physics/mechanics-collision": [
    { id: "cnp_029", subject: "physics", label: "力", labelEn: "Force" },
    { id: "cnp_h093", subject: "physics", label: "动量守恒定律", labelEn: "Momentum Conservation" },
    { id: "cnp_h095", subject: "physics", label: "弹性碰撞和非弹性碰撞", labelEn: "Elastic & Inelastic Collisions" },
  ],
  "physics/harmonic-oscillation": [
    { id: "cnp_h098", subject: "physics", label: "简谐运动", labelEn: "Simple Harmonic Motion" },
    { id: "cnp_h100", subject: "physics", label: "简谐运动的回复力和能量", labelEn: "SHM Restoring Force & Energy" },
    { id: "cnp_h103", subject: "physics", label: "受迫振动与共振", labelEn: "Forced Oscillation & Resonance" },
  ],
  "physics/optics-refraction": [
    { id: "cnp_018", subject: "physics", label: "光的折射", labelEn: "Refraction of Light" },
    { id: "cnp_022", subject: "physics", label: "凸透镜成像的规律", labelEn: "Convex Lens Imaging" },
    { id: "cnp_h110", subject: "physics", label: "光的折射与全反射", labelEn: "Snell's Law & TIR" },
  ],
  "physics/electromagnetic-induction": [
    { id: "cnp_h087", subject: "physics", label: "电磁感应现象及应用", labelEn: "Electromagnetic Induction" },
    { id: "cnp_h126", subject: "physics", label: "法拉第电磁感应定律", labelEn: "Faraday's Law" },
    { id: "cnp_h128", subject: "physics", label: "电磁感应中的电路、能量与动力学问题", labelEn: "Induction Energy & Dynamics" },
  ],
  "basics/voltage-current-resistance": [
    { id: "cnp_061", subject: "physics", label: "电流和电路", labelEn: "Current & Circuits" },
    { id: "cnp_065", subject: "physics", label: "电压", labelEn: "Voltage" },
    { id: "cnp_067", subject: "physics", label: "电阻", labelEn: "Resistance" },
  ],
  "basics/ohms-law": [
    { id: "cnp_071", subject: "physics", label: "欧姆定律", labelEn: "Ohm's Law" },
    { id: "cnp_h068", subject: "physics", label: "伏安特性曲线", labelEn: "I-V Curve" },
    { id: "cnp_h079", subject: "physics", label: "闭合电路欧姆定律", labelEn: "Closed-Circuit Ohm's Law" },
  ],
  "basics/series-parallel": [
    { id: "cnp_062", subject: "physics", label: "串联与并联电路", labelEn: "Series & Parallel" },
    { id: "cnp_073", subject: "physics", label: "欧姆定律在串并联中的应用", labelEn: "Series/Parallel Ohm's Law" },
  ],
  "basics/power-energy": [
    { id: "cnp_075", subject: "physics", label: "电功率", labelEn: "Electric Power" },
    { id: "cnp_h075", subject: "physics", label: "电功和电功率", labelEn: "Electric Work & Power" },
  ],
  "basics/voltage-divider": [
    { id: "cnp_066", subject: "physics", label: "串并联电压规律", labelEn: "Voltage Division" },
    { id: "cnp_h072", subject: "physics", label: "串并联电路分析", labelEn: "Circuit Analysis" },
  ],
  "components/resistors": [
    { id: "cnp_067", subject: "physics", label: "电阻", labelEn: "Resistance" },
    { id: "cnp_h069", subject: "physics", label: "电阻定律与电阻率", labelEn: "Resistivity Law" },
  ],
  "components/capacitors": [
    { id: "cnp_h063", subject: "physics", label: "电容器的电容", labelEn: "Capacitance" },
    { id: "cnp_h064", subject: "physics", label: "电容器充放电实验", labelEn: "RC Charge/Discharge" },
  ],
  "components/inductors": [
    { id: "cnp_h087", subject: "physics", label: "电磁感应现象", labelEn: "Electromagnetic Induction" },
    { id: "cnp_h126", subject: "physics", label: "法拉第电磁感应定律", labelEn: "Faraday's Law" },
  ],
  "ac-signals/waveforms": [
    { id: "cnp_h131", subject: "physics", label: "交变电流的产生", labelEn: "AC Generation" },
    { id: "cnm_h066", subject: "math", label: "正弦函数图象与性质", labelEn: "Sine Functions" },
  ],
  "ac-signals/impedance": [
    { id: "cnp_h132", subject: "physics", label: "交变电流的描述", labelEn: "AC Description" },
    { id: "cnm_h097", subject: "math", label: "复数的概念", labelEn: "Complex Numbers" },
  ],
  "ac-signals/rc-filters": [
    { id: "cnp_h064", subject: "physics", label: "电容器充放电", labelEn: "Capacitor Charging" },
    { id: "cnm_h217", subject: "math", label: "导数的概念", labelEn: "Derivatives" },
  ],
  "ac-signals/resonance": [
    { id: "cnp_h132", subject: "physics", label: "交变电流与谐振", labelEn: "AC & Resonance" },
    { id: "cnm_h066", subject: "math", label: "正弦函数性质", labelEn: "Sinusoidal Functions" },
  ],
  "ac-signals/spectrum": [
    { id: "cnp_h140", subject: "physics", label: "电磁波谱", labelEn: "EM Spectrum" },
    { id: "cnm_h066", subject: "math", label: "正弦函数叠加", labelEn: "Sinusoidal Synthesis" },
  ],
  "power/rectifiers": [
    { id: "cnp_h133", subject: "physics", label: "变压器", labelEn: "Transformers" },
    { id: "cnp_h131", subject: "physics", label: "交变电流", labelEn: "Alternating Current" },
  ],
  "power/switching-regulators": [
    { id: "cnp_h126", subject: "physics", label: "法拉第电磁感应定律", labelEn: "Faraday's Law" },
    { id: "cnp_h133", subject: "physics", label: "变压器与能量转换", labelEn: "Power Conversion" },
  ],
  "rf/em-waves": [
    { id: "cnp_087", subject: "physics", label: "电磁波的海洋", labelEn: "EM Waves" },
    { id: "cnp_h138", subject: "physics", label: "电磁场与电磁波", labelEn: "EM Fields & Waves" },
  ],
  "rf/antennas": [
    { id: "cnp_h088", subject: "physics", label: "电磁波的发现及应用", labelEn: "EM Wave Applications" },
    { id: "cnp_h140", subject: "physics", label: "电磁波谱", labelEn: "EM Spectrum" },
  ],
  "sensors/sensor-basics": [
    { id: "cnp_h141", subject: "physics", label: "认识传感器", labelEn: "Intro to Sensors" },
    { id: "cnp_h142", subject: "physics", label: "常见传感器原理", labelEn: "Sensor Principles" },
  ],
  "sensors/temperature": [
    { id: "cnp_h142", subject: "physics", label: "常见传感器原理", labelEn: "Temperature Sensors" },
    { id: "cnp_h069", subject: "physics", label: "电阻率与热敏特性", labelEn: "Resistivity" },
  ],
  "sensors/light-distance": [
    { id: "cnp_h142", subject: "physics", label: "光电与距离传感器", labelEn: "Optical & Distance Sensors" },
  ],
  "sensors/motion": [
    { id: "cnp_h143", subject: "physics", label: "传感器自动控制实验", labelEn: "Sensor Control Lab" },
  ],
  "sensors/force-environment": [
    { id: "cnp_h141", subject: "physics", label: "认识传感器", labelEn: "Sensors" },
  ],
}

const CHAPTER_FALLBACK_MAP: Record<string, TaxonomyTopicLink[]> = {
  basics: [{ id: "cnp_071", subject: "physics", label: "欧姆定律", labelEn: "Ohm's Law" }],
  components: [{ id: "cnp_h063", subject: "physics", label: "电容器与无源器件", labelEn: "Passive Components" }],
  "ac-signals": [{ id: "cnp_h132", subject: "physics", label: "交变电流", labelEn: "AC Signals" }],
  semiconductors: [{ id: "cnp_h068", subject: "physics", label: "伏安特性曲线", labelEn: "I-V Curves" }],
  analog: [{ id: "cnp_h072", subject: "physics", label: "电路分析基础", labelEn: "Circuit Analysis" }],
  digital: [{ id: "cnp_061", subject: "physics", label: "电流和电路", labelEn: "Digital Circuits" }],
  power: [{ id: "cnp_h075", subject: "physics", label: "电功和电功率", labelEn: "Electric Power" }],
  sensors: [{ id: "cnp_h141", subject: "physics", label: "认识传感器", labelEn: "Sensors" }],
  mcu: [{ id: "cnp_h143", subject: "physics", label: "传感器自动控制", labelEn: "Embedded Control" }],
  rf: [{ id: "cnp_h138", subject: "physics", label: "电磁场与电磁波", labelEn: "EM Waves" }],
  boards: [{ id: "cnp_h143", subject: "physics", label: "自动控制硬件实践", labelEn: "Hardware Boards" }],
  schematics: [{ id: "cnp_061", subject: "physics", label: "电路图与电流", labelEn: "Schematics" }],
  design: [{ id: "cnp_h079", subject: "physics", label: "闭合电路与工程设计", labelEn: "Circuit Design" }],
  physics: [{ id: "cnp_h093", subject: "physics", label: "动量守恒定律", labelEn: "Momentum Conservation" }],
  math: [{ id: "cnm_h217", subject: "math", label: "导数的概念", labelEn: "Derivatives" }],
  chemistry: [{ id: "cnk_h015", subject: "chemistry", label: "原子结构与元素周期表", labelEn: "Periodic Table" }],
}

export function getLinkedTopics(chapterId?: string, lessonSlug?: string): TaxonomyTopicLink[] {
  if (!chapterId) return []
  if (lessonSlug) {
    const exact = LESSON_TAXONOMY_MAP[`${chapterId}/${lessonSlug}`]
    if (exact && exact.length > 0) return exact
  }
  return CHAPTER_FALLBACK_MAP[chapterId] ?? []
}

export function buildExploreUrl(topic: TaxonomyTopicLink): string {
  return topic.subject === "math"
    ? `/explore/#${topic.id}`
    : `/explore/?subject=${topic.subject}#${topic.id}`
}

export function buildDiagnoseUrl(topic: TaxonomyTopicLink): string {
  return topic.subject === "math"
    ? `/diagnose/?target=${topic.id}`
    : `/diagnose/?subject=${topic.subject}&target=${topic.id}`
}

export const SHARED_PROGRESS_KEY = "cnmCircuits.progress.v1"

export interface SharedCircuitsProgress {
  visitedLessons: string[]
  lastLesson: string | null
  totalLessons: number
  updatedAt: string
}

/**
 * Mirrors Ohmwork lesson visits into a shared localStorage key (`cnmCircuits.progress.v1`)
 * so the main `cn-math-taxonomy` site can display unified learning progress.
 */
export function syncCircuitsProgressToMainSite(lessonKey: string | null, totalLessons: number): SharedCircuitsProgress | null {
  try {
    const raw = localStorage.getItem(SHARED_PROGRESS_KEY)
    const prev: SharedCircuitsProgress = raw
      ? JSON.parse(raw)
      : { visitedLessons: [], lastLesson: null, totalLessons, updatedAt: "" }
    const visited = new Set<string>(Array.isArray(prev.visitedLessons) ? prev.visitedLessons : [])
    if (lessonKey) visited.add(lessonKey)
    const next: SharedCircuitsProgress = {
      visitedLessons: Array.from(visited),
      lastLesson: lessonKey ?? prev.lastLesson ?? null,
      totalLessons,
      updatedAt: new Date().toISOString(),
    }
    localStorage.setItem(SHARED_PROGRESS_KEY, JSON.stringify(next))
    return next
  } catch {
    return null
  }
}
