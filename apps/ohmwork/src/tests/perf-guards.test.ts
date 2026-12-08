import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const ROOT = path.resolve(import.meta.dirname, "../..")

function read(rel: string) {
  return fs.readFileSync(path.join(ROOT, rel), "utf-8")
}

describe("lazy loading & bundle splitting guards (P1.4)", () => {
  it("keeps Three.js strictly out of entry & 2D shell files", () => {
    for (const rel of ["src/App.tsx", "src/site/Shell.tsx", "src/site/HomePage.tsx", "src/lab/view3d.tsx"]) {
      const code = read(rel)
      expect(code, rel).not.toMatch(/from\s+["']three["']/)
    }
  })

  it("keeps heavy routes and homepage demo widget lazy-loaded", () => {
    const app = read("src/App.tsx")
    expect(app).toContain('import("@/site/ToolsPage")')
    expect(app).toContain('import("@/site/SymbolsPage")')

    const home = read("src/site/HomePage.tsx")
    expect(home).toContain('import("@/widgets/basics/OhmsLawLab")')
  })

  it("defines dedicated Vite/Rolldown code-splitting groups for heavy vendor libraries", () => {
    const cfg = read("vite.config.ts")
    expect(cfg).toContain("vendor-three")
    expect(cfg).toContain("vendor-katex")
    expect(cfg).toContain("vendor-react")
  })
})
