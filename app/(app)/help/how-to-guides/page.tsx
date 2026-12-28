import { Suspense } from "react"
import Link from "next/link"
import { ArrowUpRightIcon, ClockIcon } from "lucide-react"

import { PageLoading } from "@/components/page-loading"
import { PageShell } from "@/components/page-shell"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { guideCategoryLabels } from "@/lib/guide-meta"
import { getGuides } from "@/lib/queries"

async function GuidesContent() {
  const guides = await getGuides()

  return (
    <PageShell
      title="How-to guides"
      description="Step-by-step guides for the most useful blocks and workflows in TallyClone."
    >
      {guides.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
          No guides available yet.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {guides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/help/how-to-guides/${guide.slug}`}
              className="group block h-full"
            >
              <Card className="h-full gap-4 transition-shadow group-hover:shadow-md">
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="font-normal text-muted-foreground">
                      {guideCategoryLabels[guide.category]}
                    </Badge>
                    {guide.popular && (
                      <Badge className="bg-highlight text-highlight-foreground">Popular</Badge>
                    )}
                  </div>
                  <CardTitle className="text-[17px] font-semibold">{guide.title}</CardTitle>
                  <CardDescription className="leading-6">{guide.excerpt}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <ClockIcon className="size-3.5" />
                    {guide.read_time}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-primary">
                    Read guide
                    <ArrowUpRightIcon className="size-3.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  )
}

export default function HowToGuidesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <GuidesContent />
    </Suspense>
  )
}
