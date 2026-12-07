import * as React from "react"
import { useLocation } from "react-router"
import { ArrowUpRight, Compass } from "lucide-react"
import { LESSONS } from "@/curriculum/curriculum"
import { useLocale } from "@/i18n/react"
import {
  MAIN_SITE_LINKS,
  buildDiagnoseUrl,
  buildExploreUrl,
  getLinkedTopics,
  syncCircuitsProgressToMainSite,
} from "@/lib/taxonomy-bridge"

function parseLessonRoute(pathname: string): { chapterId?: string; lessonSlug?: string } {
  const clean = pathname.replace(/^\/en(?=\/|$)/, "")
  const match = clean.match(/^\/learn\/([^/]+)(?:\/([^/]+))?/)
  if (!match) return {}
  return { chapterId: match[1], lessonSlug: match[2] }
}

/**
 * Slim top bridge bar connecting `/circuits/` back to the main `cn-math-taxonomy` site
 * and surfacing real-time linked knowledge-graph & diagnostic topics for the current lesson.
 */
export function SiteBridgeBar() {
  const location = useLocation()
  const locale = useLocale()
  const { chapterId, lessonSlug } = parseLessonRoute(location.pathname)
  const linkedTopics = React.useMemo(() => getLinkedTopics(chapterId, lessonSlug), [chapterId, lessonSlug])

  React.useEffect(() => {
    const key = chapterId && lessonSlug ? `${chapterId}/${lessonSlug}` : null
    if (key) {
      syncCircuitsProgressToMainSite(key, LESSONS.length)
    }
  }, [chapterId, lessonSlug])

  return (
    <div
      data-testid="site-bridge-bar"
      className="sticky top-0 z-(--z-sticky) flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-background/95 px-3 py-1.5 text-xs backdrop-blur"
    >
      <nav aria-label={locale === "en" ? "Main site navigation" : "主站快捷导航"} className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          {locale === "en" ? "Platform:" : "全站导航："}
        </span>
        {MAIN_SITE_LINKS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="rounded px-1.5 py-0.5 text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
          >
            {locale === "en" ? item.labelEn : item.label}
          </a>
        ))}
      </nav>

      {linkedTopics.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5" data-testid="linked-taxonomy-topics">
          <span className="text-muted-foreground">
            {locale === "en" ? "Linked topics:" : "关联图谱："}
          </span>
          {linkedTopics.slice(0, 2).map((topic) => (
            <span key={topic.id} className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-2 py-0.5">
              <a
                href={buildExploreUrl(topic)}
                className="inline-flex items-center gap-0.5 font-medium text-foreground hover:underline"
              >
                {locale === "en" ? topic.labelEn : topic.label}
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <span className="text-muted-foreground/50">|</span>
              <a
                href={buildDiagnoseUrl(topic)}
                className="text-primary hover:underline"
              >
                {locale === "en" ? "Diagnose" : "诊断"}
              </a>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
