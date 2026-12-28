import { Suspense } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  CircleIcon,
  FileTextIcon,
  LayoutTemplateIcon,
  PlayIcon,
  Share2Icon,
  PlugIcon,
} from "lucide-react"

import { PageLoading } from "@/components/page-loading"
import { PageSection, PageShell } from "@/components/page-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { requireSession } from "@/lib/auth"
import { formatDate } from "@/lib/format"
import { guideCategoryLabels } from "@/lib/guide-meta"
import { getGuides, listWorkspaceForms } from "@/lib/queries"
import { cn } from "@/lib/utils"

const basicsSlugs = ["conditional-logic", "calculator", "embed-forms"]

async function GetStartedContent() {
  const session = await requireSession()
  const [forms, guides] = await Promise.all([
    listWorkspaceForms(session.workspace.id),
    getGuides(),
  ])

  const firstForm = forms[0]
  const firstPublished = forms.find((form) => form.status === "published")
  const hasForm = forms.length > 0
  const hasPublished = Boolean(firstPublished)

  const setupSteps = [
    {
      title: "Create your workspace account",
      description: "Your workspace is where all your forms and teammates live.",
      href: "/settings",
      cta: "Workspace settings",
      icon: CheckCircle2Icon,
      done: true,
    },
    {
      title: "Create your first form",
      description: "Start from scratch or pick one of our templates.",
      href: hasForm && firstForm ? `/forms/${firstForm.id}/edit` : "/templates",
      cta: hasForm ? "Open form" : "Browse templates",
      icon: hasForm ? CheckCircle2Icon : CircleIcon,
      done: hasForm,
    },
    {
      title: "Publish and share your form",
      description: "Copy the share link or embed the form on your website.",
      href: firstPublished ? `/forms/${firstPublished.id}` : firstForm ? `/forms/${firstForm.id}/edit` : "/forms/new",
      cta: firstPublished ? "Open form" : "Publish a form",
      icon: hasPublished ? CheckCircle2Icon : Share2Icon,
      done: hasPublished,
    },
    {
      title: "Connect an integration",
      description: "Send submissions to Google Sheets, Slack or your own endpoints.",
      href: firstPublished ? `/forms/${firstPublished.id}` : "/forms/new",
      cta: "View integrations",
      icon: PlugIcon,
      done: false,
    },
  ]

  const basics = guides.filter((guide) => basicsSlugs.includes(guide.slug))
  const completed = setupSteps.filter((step) => step.done).length

  return (
    <PageShell
      title="Get started"
      description="New here? Follow these four steps to build, publish and supercharge your first form."
      actions={
        <Button size="lg" nativeButton={false} render={<Link href="/forms/new" />}>
          <FileTextIcon data-icon="inline-start" />
          Create a form
        </Button>
      }
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Setup checklist</CardTitle>
          <CardDescription>
            {completed} of {setupSteps.length} steps complete
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <Progress value={(completed / setupSteps.length) * 100} />
          <ol className="flex flex-col divide-y">
            {setupSteps.map((step) => {
              const Icon = step.icon
              return (
                <li
                  key={step.title}
                  className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <Icon
                    className={cn(
                      "size-6 shrink-0",
                      step.done ? "text-tag-input-fg" : "text-muted-foreground/50"
                    )}
                    strokeWidth={step.done ? 2 : 1.5}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "text-[15px] font-medium",
                        step.done && "text-muted-foreground line-through"
                      )}
                    >
                      {step.title}
                    </p>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                  <Button
                    variant={step.done ? "ghost" : "outline"}
                    size="sm"
                    nativeButton={false}
                    render={<Link href={step.href} />}
                  >
                    {step.cta}
                    <ArrowRightIcon data-icon="inline-end" />
                  </Button>
                </li>
              )
            })}
          </ol>
        </CardContent>
      </Card>

      <PageSection
        title="Learn the basics"
        description="Short guides for the blocks that make the biggest difference."
      >
        {basics.length === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
            Guides are on their way.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {basics.map((guide) => (
              <Link
                key={guide.slug}
                href={`/help/how-to-guides/${guide.slug}`}
                className="group"
              >
                <Card className="h-full transition-shadow group-hover:shadow-md">
                  <CardHeader>
                    <Badge variant="secondary" className="w-fit font-normal text-muted-foreground">
                      {guideCategoryLabels[guide.category]}
                    </Badge>
                    <CardTitle className="text-base">{guide.title}</CardTitle>
                    <CardDescription>{guide.excerpt}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    {guide.read_time} · Updated {formatDate(guide.updated_at)}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </PageSection>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card className="overflow-hidden pt-0">
          <div className="relative flex aspect-video items-center justify-center bg-linear-to-br from-highlight via-pink-soft to-brand/15">
            <div className="flex w-[78%] flex-col gap-2.5 rounded-xl border bg-background/95 p-5 shadow-md">
              <div className="h-3 w-1/2 rounded-xs bg-foreground/25" />
              <div className="h-1.5 w-4/5 rounded-xs bg-muted" />
              <div className="h-8 w-full rounded-md border bg-muted/40" />
              <div className="h-7 w-24 rounded-md bg-foreground" />
            </div>
            <span className="absolute flex size-14 items-center justify-center rounded-full bg-foreground text-background shadow-lg">
              <PlayIcon className="ml-0.5 size-6 fill-current" />
            </span>
          </div>
          <CardHeader className="pt-5">
            <CardTitle className="text-base">Watch how it works</CardTitle>
            <CardDescription>
              A two-minute tour of the builder: typing blocks, adding logic and publishing your
              form.
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="flex-1">
            <CardHeader>
              <span className="mb-1 flex size-9 items-center justify-center rounded-lg bg-muted text-foreground/70">
                <LayoutTemplateIcon className="size-[18px]" />
              </span>
              <CardTitle className="text-base">Start from a template</CardTitle>
              <CardDescription>
                Skip the blank page. Pick a template and customise it to fit your needs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" nativeButton={false} render={<Link href="/templates" />}>
                Browse templates
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardHeader>
              <span className="mb-1 flex size-9 items-center justify-center rounded-lg bg-muted text-foreground/70">
                <CircleIcon className="size-[18px]" />
              </span>
              <CardTitle className="text-base">Explore every guide</CardTitle>
              <CardDescription>
                From conditional logic to custom domains, the how-to guides cover it all.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/help/how-to-guides" />}
              >
                Open how-to guides
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  )
}

export default function GetStartedPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <GetStartedContent />
    </Suspense>
  )
}
