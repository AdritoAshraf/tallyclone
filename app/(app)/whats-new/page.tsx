import { Suspense } from "react"
import Link from "next/link"
import { ArrowRightIcon, CheckIcon } from "lucide-react"

import { PageLoading } from "@/components/page-loading"
import { PageShell } from "@/components/page-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDayParts, titleCase } from "@/lib/format"
import { listChangelog, type ChangelogRow } from "@/lib/queries"
import { cn } from "@/lib/utils"

const tagStyles: Record<ChangelogRow["tag"], string> = {
  new: "bg-brand/10 text-brand",
  improved: "bg-tag-input-bg text-tag-input-fg",
  fixed: "bg-tag-dashboard-bg text-tag-dashboard-fg",
}

async function WhatsNewContent() {
  const entries = await listChangelog()

  return (
    <PageShell
      title="What's new"
      description="The latest features, improvements and fixes shipped to TallyClone. Updated every couple of weeks."
      actions={
        <Button variant="outline" size="lg" nativeButton={false} render={<Link href="/roadmap" />}>
          View roadmap
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      }
    >
      {entries.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-base">Nothing new yet</CardTitle>
            <CardDescription>Check back soon for product updates.</CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <ol className="flex flex-col">
          {entries.map((entry, index) => {
            const { day, month, date } = formatDayParts(entry.published_at)
            return (
              <li key={entry.id} className="relative flex gap-4 pb-10 sm:gap-6">
                {index < entries.length - 1 && (
                  <span className="absolute top-14 bottom-0 left-[27px] hidden w-px bg-border sm:block" />
                )}
                <div className="hidden w-14 shrink-0 flex-col items-center sm:flex">
                  <div className="flex size-14 flex-col items-center justify-center rounded-xl border bg-card shadow-xs">
                    <span className="text-lg leading-none font-bold">{day}</span>
                    <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                      {month}
                    </span>
                  </div>
                </div>

                <Card className="min-w-0 flex-1">
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        className={cn(
                          "h-[22px] rounded-sm px-1.5 text-[13px] font-medium",
                          tagStyles[entry.tag]
                        )}
                      >
                        {titleCase(entry.tag)}
                      </Badge>
                      <span className="text-xs text-muted-foreground sm:hidden">{date}</span>
                      <span className="hidden text-xs text-muted-foreground sm:inline">{date}</span>
                    </div>
                    <CardTitle className="text-[19px] font-semibold tracking-tight">
                      {entry.title}
                    </CardTitle>
                    <CardDescription className="text-[15px] leading-7">
                      {entry.description}
                    </CardDescription>
                  </CardHeader>
                  {entry.highlights.length > 0 && (
                    <CardContent>
                      <ul className="flex flex-col gap-2.5">
                        {entry.highlights.map((highlight) => (
                          <li
                            key={highlight}
                            className="flex items-start gap-2.5 text-sm text-foreground/85"
                          >
                            <CheckIcon className="mt-0.5 size-4 shrink-0 text-tag-input-fg" />
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  )}
                </Card>
              </li>
            )
          })}
        </ol>
      )}

      <Card className="border-pink-link/20 bg-pink-soft">
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[15px] font-semibold">Missing a feature you need?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Tell us what would make TallyClone better. We tally up every request for the roadmap.
            </p>
          </div>
          <Button nativeButton={false} render={<Link href="/feature-requests" />}>
            Submit a request
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </CardContent>
      </Card>
    </PageShell>
  )
}

export default function WhatsNewPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <WhatsNewContent />
    </Suspense>
  )
}
