import Link from "next/link"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  ClockIcon,
  LightbulbIcon,
  MessageCircleIcon,
} from "lucide-react"

import { HelpfulFeedback } from "@/components/helpful-feedback"
import { TopBarSearch } from "@/components/command-menu"
import { TallyMark } from "@/components/tally-mark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { formatDate } from "@/lib/format"
import {
  guideCategoryLabels,
  parseGuideSections,
  relatedGuides,
} from "@/lib/guide-meta"
import type { GuideRow } from "@/lib/queries"

export function GuideArticle({
  guide,
  allGuides,
}: {
  guide: GuideRow
  allGuides: GuideRow[]
}) {
  const sections = parseGuideSections(guide.sections)
  const related = relatedGuides(guide, allGuides)
  const categoryLabel = guideCategoryLabels[guide.category]

  return (
    <div className="flex flex-1 flex-col">
      <header className="hidden items-center justify-between px-6 py-3 lg:flex">
        <TallyMark />
        <TopBarSearch />
      </header>

      <main className="mx-auto w-full max-w-[820px] flex-1 px-4 pt-6 pb-24 sm:px-8 lg:pt-8">
        <Link
          href="/help/how-to-guides"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          All how-to guides
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="font-normal text-muted-foreground">
            {categoryLabel}
          </Badge>
          {guide.popular && (
            <Badge className="bg-highlight text-highlight-foreground">Popular</Badge>
          )}
        </div>
        <h1 className="mt-3 text-[32px] leading-tight font-bold tracking-tight sm:text-[38px]">
          {guide.title}
        </h1>
        <p className="mt-3 text-[17px] leading-8 text-muted-foreground">{guide.excerpt}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon className="size-4" />
            {guide.read_time}
          </span>
          <span>Updated {formatDate(guide.updated_at)}</span>
        </div>

        <Separator className="mt-8" />

        <article className="mt-2">
          {sections.length === 0 && (
            <p className="mt-8 text-[16px] leading-8 text-muted-foreground">
              This guide doesn&apos;t have any content yet.
            </p>
          )}
          {sections.map((section) => (
            <section key={section.heading} className="mt-9">
              <h2 className="text-[22px] leading-snug font-semibold tracking-tight">
                {section.heading}
              </h2>
              {section.paragraphs && (
                <div className="mt-3 flex flex-col gap-4">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="text-[16px] leading-8 text-foreground/85">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}
              {section.steps && (
                <ol className="mt-5 flex flex-col gap-3">
                  {section.steps.map((step, index) => (
                    <li key={step} className="flex gap-3 text-[16px] leading-7">
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-highlight text-xs font-semibold text-highlight-foreground">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              )}
              {section.tip && (
                <div className="mt-5 flex gap-3 rounded-lg border border-pink-link/20 bg-pink-soft p-4">
                  <LightbulbIcon className="mt-0.5 size-[18px] shrink-0 text-pink-link" />
                  <p className="text-[15px] leading-7">
                    <span className="font-semibold">Tip: </span>
                    {section.tip}
                  </p>
                </div>
              )}
            </section>
          ))}
        </article>

        <Card className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
            <div>
              <p className="text-[15px] font-semibold">Was this article helpful?</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Your feedback helps us improve the help center.
              </p>
            </div>
            <HelpfulFeedback articleTitle={guide.title} />
          </div>
        </Card>

        {related.length > 0 && (
          <section className="mt-12 flex flex-col gap-4">
            <h2 className="text-[19px] font-semibold tracking-tight">Related guides</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {related.map((item) => (
                <Link key={item.slug} href={`/help/how-to-guides/${item.slug}`} className="group block">
                  <Card className="h-full transition-shadow group-hover:shadow-md">
                    <CardHeader>
                      <Badge variant="secondary" className="w-fit font-normal text-muted-foreground">
                        {guideCategoryLabels[item.category]}
                      </Badge>
                      <CardTitle className="flex items-center justify-between gap-2 text-base">
                        {item.title}
                        <ArrowUpRightIcon className="size-4 shrink-0 text-muted-foreground" />
                      </CardTitle>
                      <CardDescription>{item.excerpt}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        <Card className="mt-10 border-pink-link/20 bg-pink-soft">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
            <div>
              <p className="text-[15px] font-semibold">Still stuck?</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Our support team usually replies within a few hours.
              </p>
            </div>
            <Button nativeButton={false} render={<Link href="/help/contact" />}>
              <MessageCircleIcon data-icon="inline-start" />
              Contact support
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        </Card>
      </main>
    </div>
  )
}
