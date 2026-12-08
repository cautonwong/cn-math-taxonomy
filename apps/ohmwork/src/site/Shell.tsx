import { Calculator, CircuitBoard, Shapes } from "lucide-react"
import { Shell as CourseShell, type NavPage, type SearchGroup } from "jim-learn/kit"
import type { Locale } from "@/i18n/locale"
import { SITE_TEXT } from "@/i18n/site"
import { SiteBridgeBar } from "@/site/SiteBridgeBar"
import { TOOLS, toolPath, toolText } from "@/site/tools"

/*
 * jim-learn/kit's shell with Ohmwork's own pages (sandbox, toolbox, symbols) in the sidebar and ⌘K, and every tool as a ⌘K
 * group. 首页 and 术语表 are the kit's.
 */
const pages = (locale: Locale): NavPage[] => {
  const { nav } = SITE_TEXT[locale]
  return [
    { path: "/sandbox", label: nav.sandbox, icon: CircuitBoard, keywords: nav.sandboxKeywords },
    { path: "/tools", label: nav.tools, icon: Calculator, keywords: nav.toolsKeywords },
    { path: "/symbols", label: nav.symbols, icon: Shapes, keywords: nav.symbolsKeywords },
  ]
}

const search = (locale: Locale): SearchGroup[] => [
  {
    heading: SITE_TEXT[locale].search.tools,
    items: TOOLS.map((tool) => {
      const words = toolText(tool, locale)
      return { value: `tool ${words.title}`, label: words.title, to: toolPath(tool.id), icon: <tool.icon />, keywords: words.keywords }
    }),
  },
]

export function Shell() {
  return (
    <>
      <SiteBridgeBar />
      <CourseShell pages={pages} search={search} />
    </>
  )
}
