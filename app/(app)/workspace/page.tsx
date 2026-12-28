import { Suspense } from "react"
import Link from "next/link"
import {
  ActivityIcon,
  EyeIcon,
  FileTextIcon,
  InboxIcon,
  PlusIcon,
  TrendingUpIcon,
} from "lucide-react"

import { NewFormButton, FormRowActions } from "@/components/form-actions"
import { PageLoading } from "@/components/page-loading"
import { PageSection, PageShell } from "@/components/page-shell"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { requireSession } from "@/lib/auth"
import { formatDate, formatRelative, initialsOf } from "@/lib/format"
import { listWorkspaceForms, type FormSummary } from "@/lib/queries"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

const statusLabel: Record<FormSummary["status"], string> = {
  draft: "Draft",
  published: "Published",
  closed: "Closed",
}

const statusStyles: Record<FormSummary["status"], string> = {
  published: "bg-tag-input-bg text-tag-input-fg",
  draft: "bg-secondary text-muted-foreground",
  closed: "bg-tag-dashboard-bg text-tag-dashboard-fg",
}

export default function WorkspacePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <WorkspaceContent />
    </Suspense>
  )
}

async function WorkspaceContent() {
  const session = await requireSession()
  const supabase = await createClient()
  const [forms, memberCountRes] = await Promise.all([
    listWorkspaceForms(session.workspace.id),
    supabase
      .from("workspace_members")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", session.workspace.id),
  ])
  const memberCount = memberCountRes.count ?? 0

  const totalSubmissions = forms.reduce((sum, f) => sum + f.submissions, 0)
  const totalViews = forms.reduce((sum, f) => sum + f.views, 0)
  const published = forms.filter((f) => f.status === "published").length
  const withCompletion = forms.filter((f) => f.completion !== null)
  const avgCompletion =
    withCompletion.length > 0
      ? `${Math.round(withCompletion.reduce((sum, f) => sum + (f.completion ?? 0), 0) / withCompletion.length)}%`
      : "—"

  const stats = [
    { label: "Forms", value: forms.length, icon: FileTextIcon, hint: `${published} published` },
    { label: "Submissions", value: totalSubmissions.toLocaleString(), icon: InboxIcon, hint: "Completed responses" },
    { label: "Views", value: totalViews.toLocaleString(), icon: EyeIcon, hint: "All time" },
    { label: "Avg. completion", value: avgCompletion, icon: TrendingUpIcon, hint: "Across forms with responses" },
  ]

  const activity = [...forms]
    .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))
    .slice(0, 5)
    .map((form) => ({
      id: form.id,
      who: form.ownerName,
      initials: initialsOf(form.ownerName),
      action: form.status === "published" ? "published" : "edited",
      target: form.name,
      time: formatRelative(form.updated_at),
    }))

  return (
    <PageShell
      title={session.workspace.name}
      description="Everything happening across the forms, members and activity in this workspace."
      actions={
        <>
          <Button variant="outline" size="lg" nativeButton={false} render={<Link href="/members" />}>
            Invite members
          </Button>
          <NewFormButton />
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                  <Icon className="size-4 text-muted-foreground" />
                </div>
                <CardTitle className="text-[28px] font-bold">{stat.value}</CardTitle>
              </CardHeader>
              <CardContent className="-mt-3 text-xs text-muted-foreground">{stat.hint}</CardContent>
            </Card>
          )
        })}
      </div>

      <PageSection
        title="All forms"
        description="Open a form to view its summary, share it or jump straight into the editor."
      >
        {forms.length === 0 ? (
          <Empty className="border py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileTextIcon />
              </EmptyMedia>
              <EmptyTitle>No forms yet</EmptyTitle>
              <EmptyDescription>
                Forms created in this workspace will show up here with their submissions and views.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <div className="flex flex-wrap justify-center gap-2">
                <NewFormButton size="default" />
                <Button variant="outline" nativeButton={false} render={<Link href="/templates" />}>
                  <PlusIcon data-icon="inline-start" />
                  Use a template
                </Button>
              </div>
            </EmptyContent>
          </Empty>
        ) : (
          <Card className="overflow-hidden py-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-11 py-3 pl-4 font-normal text-muted-foreground">Form</TableHead>
                  <TableHead className="h-11 py-3 font-normal text-muted-foreground">Status</TableHead>
                  <TableHead className="h-11 py-3 text-right font-normal text-muted-foreground">Submissions</TableHead>
                  <TableHead className="h-11 py-3 text-right font-normal text-muted-foreground">Views</TableHead>
                  <TableHead className="h-11 py-3 font-normal text-muted-foreground">Owner</TableHead>
                  <TableHead className="h-11 py-3 font-normal text-muted-foreground">Last edited</TableHead>
                  <TableHead className="h-11 w-10 py-3 pr-4">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {forms.map((form) => (
                  <TableRow key={form.id}>
                    <TableCell className="py-3 pl-4">
                      <Link href={`/forms/${form.id}`} className="flex items-center gap-2.5 hover:underline">
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-avatar-bg text-xs font-medium text-avatar-foreground">
                            {form.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{form.name}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="py-3">
                      <Badge className={cn("h-[22px] rounded-sm px-1.5 text-[13px] font-medium", statusStyles[form.status])}>
                        {statusLabel[form.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 text-right tabular-nums">{form.submissions.toLocaleString()}</TableCell>
                    <TableCell className="py-3 text-right tabular-nums">{form.views.toLocaleString()}</TableCell>
                    <TableCell className="py-3 text-foreground/80">{form.ownerName}</TableCell>
                    <TableCell className="py-3 text-muted-foreground">{formatRelative(form.updated_at)}</TableCell>
                    <TableCell className="py-3 pr-4 text-right">
                      <div className="flex justify-end">
                        <FormRowActions formId={form.id} formName={form.name} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </PageSection>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ActivityIcon className="size-4 text-muted-foreground" />
              Recent activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Activity from your workspace will appear here once forms are created.
              </p>
            ) : (
              <ul className="flex flex-col gap-4">
                {activity.map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <Avatar className="size-7">
                      <AvatarFallback className="bg-avatar-bg text-[11px] font-medium text-avatar-foreground">
                        {item.initials}
                      </AvatarFallback>
                    </Avatar>
                    <p className="min-w-0 flex-1 truncate text-sm">
                      <span className="font-medium">{item.who}</span>{" "}
                      <span className="text-muted-foreground">{item.action}</span>{" "}
                      <span className="font-medium">{item.target}</span>
                    </p>
                    <span className="shrink-0 text-xs text-muted-foreground">{item.time}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Workspace details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="flex flex-col gap-3 text-sm">
              {[
                ["Workspace name", session.workspace.name],
                ["Your role", session.workspace.role.charAt(0).toUpperCase() + session.workspace.role.slice(1)],
                ["Plan", session.workspace.plan === "pro" ? "Pro" : "Free"],
                ["Members", `${memberCount} ${memberCount === 1 ? "member" : "members"}`],
                ["Forms", `${forms.length} ${forms.length === 1 ? "form" : "forms"}`],
                ["Created", formatDate(session.workspace.created_at)],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="truncate font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/settings" />}>
                Workspace settings
              </Button>
              <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/members" />}>
                Manage members
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  )
}
