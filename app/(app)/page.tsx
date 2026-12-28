import { Suspense } from "react"
import Link from "next/link"
import { FileTextIcon, SettingsIcon, SparklesIcon } from "lucide-react"

import { TopBarSearch } from "@/components/command-menu"
import { FormRowActions, NewFormButton, NewFormCard } from "@/components/form-actions"
import { NewWorkspaceButton } from "@/components/new-workspace-dialog"
import { PageLoading } from "@/components/page-loading"
import { TallyMark } from "@/components/tally-mark"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { requireSession } from "@/lib/auth"
import { listWorkspaceForms } from "@/lib/queries"
import type { FormSummary } from "@/lib/queries"

export default function HomePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <HomeContent />
    </Suspense>
  )
}

async function HomeContent() {
  const session = await requireSession()
  const forms = await listWorkspaceForms(session.workspace.id)

  return (
    <div className="flex flex-1 flex-col">
      <header className="hidden items-center justify-between px-8 py-3 lg:flex">
        <TallyMark />
        <div className="flex items-center gap-1">
          <TopBarSearch />
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="What's new"
            className="text-muted-foreground"
            nativeButton={false}
            render={<Link href="/whats-new" />}
          >
            <SparklesIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Settings"
            className="text-muted-foreground"
            nativeButton={false}
            render={<Link href="/settings" />}
          >
            <SettingsIcon />
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 pt-6 pb-16 sm:px-8 lg:px-10 lg:pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[28px] font-bold tracking-tight sm:text-[32px]">Home</h1>
          <div className="flex flex-wrap items-center gap-2.5">
            <NewWorkspaceButton />
            <NewFormButton />
          </div>
        </div>

        <section className="mt-10 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-semibold text-muted-foreground">
              {session.workspace.name}
            </h2>
            <Badge variant="secondary" className="h-5 px-2 text-xs font-normal">
              {forms.length} {forms.length === 1 ? "form" : "forms"}
            </Badge>
          </div>

          {forms.length === 0 ? (
            <Empty className="border py-14">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileTextIcon />
                </EmptyMedia>
                <EmptyTitle>No forms in this workspace yet</EmptyTitle>
                <EmptyDescription>
                  Create your first form to start collecting responses, or start from one of our
                  templates.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <NewFormButton size="default" />
                  <Button variant="outline" nativeButton={false} render={<Link href="/templates" />}>
                    Browse templates
                  </Button>
                </div>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {forms.map((form) => (
                <FormCard key={form.id} form={form} />
              ))}
              <NewFormCard />
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

const statusLabel: Record<FormSummary["status"], string> = {
  draft: "Draft",
  published: "Published",
  closed: "Closed",
}

function FormCard({ form }: { form: FormSummary }) {
  return (
    <article className="group relative flex flex-col gap-3 rounded-xl border bg-card p-4 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar className="size-8">
            <AvatarFallback className="bg-avatar-bg text-xs font-medium text-avatar-foreground">
              {form.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col">
            <Link
              href={`/forms/${form.id}`}
              className="truncate text-[15px] font-semibold after:absolute after:inset-0"
            >
              {form.name}
            </Link>
            <span className="text-xs text-muted-foreground">
              {form.submissions} {form.submissions === 1 ? "submission" : "submissions"}
            </span>
          </div>
        </div>
        <FormRowActions formId={form.id} formName={form.name} />
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="font-normal text-muted-foreground">
          {statusLabel[form.status]}
        </Badge>
        <Badge variant="outline" className="font-normal text-muted-foreground">
          {form.views} {form.views === 1 ? "view" : "views"}
        </Badge>
      </div>
    </article>
  )
}
