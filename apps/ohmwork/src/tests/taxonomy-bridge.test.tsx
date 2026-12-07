import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { cleanup, render, screen, within } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router"
import { CourseProvider } from "jim-learn/kit"
import { TooltipProvider } from "jim-learn/kit/ui"
import { course } from "@/course"
import { Shell } from "@/site/Shell"
import {
  SHARED_PROGRESS_KEY,
  buildDiagnoseUrl,
  buildExploreUrl,
  getLinkedTopics,
} from "@/lib/taxonomy-bridge"

function renderAt(url: string) {
  return render(
    <TooltipProvider>
      <CourseProvider course={course}>
        <MemoryRouter initialEntries={[url]}>
          <Routes>
            <Route element={<Shell />}>
              <Route path="en">
                <Route index element={<div>home</div>} />
                <Route path="*" element={<div>page</div>} />
              </Route>
              <Route index element={<div>home</div>} />
              <Route path="*" element={<div>page</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </CourseProvider>
    </TooltipProvider>,
  )
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
})

describe("taxonomy bridge & main-site navigation (P1.2)", () => {
  it("renders main-site links in the top bridge bar", () => {
    renderAt("/")
    const bar = screen.getByTestId("site-bridge-bar")
    expect(bar).toBeTruthy()
    expect(screen.getByRole("link", { name: "主站首页" }).getAttribute("href")).toBe("/")
    expect(screen.getByRole("link", { name: "知识图谱" }).getAttribute("href")).toBe("/explore/")
    expect(screen.getByRole("link", { name: "自适应诊断" }).getAttribute("href")).toBe("/diagnose/")
    expect(screen.getByRole("link", { name: "费曼精讲" }).getAttribute("href")).toBe("/learn/")
  })

  it("shows linked cn-math-taxonomy topics and syncs shared progress on lesson pages", () => {
    renderAt("/learn/basics/ohms-law")
    const linked = screen.getByTestId("linked-taxonomy-topics")
    expect(linked.textContent).toContain("欧姆定律")
    const exploreLink = within(linked).getByRole("link", { name: /欧姆定律/ })
    expect(exploreLink.getAttribute("href")).toBe("/explore/?subject=physics#cnp_071")

    const stored = JSON.parse(localStorage.getItem(SHARED_PROGRESS_KEY) || "null")
    expect(stored).not.toBeNull()
    expect(stored.lastLesson).toBe("basics/ohms-law")
    expect(stored.visitedLessons).toContain("basics/ohms-law")
    expect(stored.totalLessons).toBeGreaterThanOrEqual(57)
  })

  it("builds valid explore and diagnose URLs for both math and physics topics", () => {
    const rcTopics = getLinkedTopics("ac-signals", "rc-filters")
    expect(rcTopics.length).toBeGreaterThanOrEqual(2)
    expect(buildExploreUrl(rcTopics[0])).toBe("/explore/?subject=physics#cnp_h064")
    expect(buildDiagnoseUrl(rcTopics[1])).toBe("/diagnose/?target=cnm_h217")
  })
})
