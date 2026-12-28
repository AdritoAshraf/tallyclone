import { Suspense } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  BlocksIcon,
  BookOpenIcon,
  ClockIcon,
  MessageCircleIcon,
  PlugIcon,
  RocketIcon,
  Share2Icon,
} from "lucide-react"

import { PageLoading } from "@/components/page-loading"
import { PageSection, PageShell } from "@/components/page-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { guideCategoryLabels, helpCategories } from "@/lib/guide-meta"
import { getGuides } from "@/lib/queries"

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  rocket: RocketIcon,
  blocks: BlocksIcon,
  share: Share2Icon,
  plug: PlugIcon,
}

async function HelpCenterContent() {
  const guides = await getGuides()
  const popularAll = guides.filter((guide) => guide.popular)
  const popular = popularAll.length > 0 ? popularAll : guides.slice(0, 4)

  return (
    <PageShell
      title="Help center"
      description="Answers, guides and support for everything you build with TallyClone."
      actions={
        <Button size="lg" nativeButton={false} render={<Link href="/help/contact" />}>
          <MessageCircleIcon data-icon="inline-start" />
          Contact support
        </Button>
      }
    >
      <section className="flex flex-col gap-4">
        <h2 className="text-[19px] font-semibold tracking-tight">Browse by topic</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {helpCategories.map((category) => {
            const Icon = categoryIcons[category.icon] ?? BookOpenIcon
            const count = guides.filter((guide) => guide.category === category.key).length
            return (
              <Link key={category.key} href="/help/how-to-guides" className="group">
                <Card className="h-full transition-shadow group-hover:shadow-md">
                  <CardHeader>
                    <span className="mb-1 flex size-9 items-center justify-center rounded-lg bg-highlight text-highlight-foreground">
                      <Icon className="size-[18px]" />
                    </span>
                    <CardTitle className="text-base">{category.name}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm font-medium text-primary">
                    {count} {count === 1 ? "article" : "articles"} →
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </section>

      <PageSection
        title="Popular articles"
        description="The guides people reach for most often."
        action={
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/help/how-to-guides" />}>
            View all guides
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        }
      >
        <Card className="overflow-hidden py-0">
          {popular.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              Guides are on their way.
            </p>
          ) : (
            <ul className="divide-y">
              {popular.map((guide) => (
                <li key={guide.slug}>
                  <Link
                    href={`/help/how-to-guides/${guide.slug}`}
                    className="flex items-start gap-4 px-4 py-4 transition-colors hover:bg-muted/40"
                  >
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/70">
                      <BookOpenIcon className="size-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold">{guide.title}</span>
                        <Badge variant="secondary" className="font-normal text-muted-foreground">
                          {guideCategoryLabels[guide.category]}
                        </Badge>
                      </span>
                      <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                        {guide.excerpt}
                      </span>
                      <span className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <ClockIcon className="size-3.5" />
                        {guide.read_time}
                      </span>
                    </span>
                    <ArrowRightIcon className="mt-1 size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </PageSection>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-pink-link/20 bg-pink-soft">
          <CardHeader>
            <CardTitle className="text-base">New to TallyClone?</CardTitle>
            <CardDescription>
              Follow the setup checklist to publish your first form in minutes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button nativeButton={false} render={<Link href="/help/get-started" />}>
              Get started
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Still need help?</CardTitle>
            <CardDescription>
              Our support team replies within a few hours on business days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" nativeButton={false} render={<Link href="/help/contact" />}>
              Contact support
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  )
}

export default function HelpCenterPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <HelpCenterContent />
    </Suspense>
  )
}
