"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  BlocksIcon,
  CopyIcon,
  EllipsisIcon,
  FileTextIcon,
  GlobeIcon,
  HashIcon,
  InboxIcon,
  Link2Icon,
  Loader2Icon,
  PencilIcon,
  SheetIcon,
  Trash2Icon,
  WebhookIcon,
  ZapIcon,
} from "lucide-react"
import { toast } from "sonner"

import {
  duplicateFormAction,
  setFormStatusAction,
  trashFormAction,
  updateFormAction,
} from "@/app/actions/forms"
import { deleteSubmissionAction } from "@/app/actions/submissions"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { WorkspaceTopBar } from "@/components/workspace-top-bar"
import { formatDateTime, formatRelative, initialsOf, titleCase } from "@/lib/format"
import { useOrigin } from "@/lib/use-origin"
import type { FormBlockRow, FormDetailData, FormRow, SubmissionRow } from "@/lib/queries"
import { cn } from "@/lib/utils"

const statusStyles: Record<FormRow["status"], string> = {
  published: "bg-tag-input-bg text-tag-input-fg",
  draft: "bg-secondary text-muted-foreground",
  closed: "bg-tag-dashboard-bg text-tag-dashboard-fg",
}

export function FormDetail({ data }: { data: FormDetailData }) {
  const { form, ownerName, domains } = data
  const router = useRouter()
  const origin = useOrigin()
  const [busy, setBusy] = React.useState<string | null>(null)

  const shareUrl = `${origin || "https://tally.so"}/r/${form.share_slug}`

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success("Share link copied to clipboard")
    } catch {
      toast.error("Could not copy the link. Copy it manually instead.")
    }
  }

  async function handleDuplicate() {
    setBusy("duplicate")
    const result = await duplicateFormAction({ id: form.id })
    setBusy(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Form duplicated")
    router.push(`/forms/${result.data.id}/edit`)
    router.refresh()
  }

  async function handleTrash() {
    setBusy("trash")
    const result = await trashFormAction({ id: form.id })
    setBusy(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Form moved to trash")
    router.push("/workspace")
    router.refresh()
  }

  return (
    <div className="flex flex-1 flex-col">
      <WorkspaceTopBar
        crumbs={[{ label: "My workspace", href: "/workspace" }, { label: form.name }]}
      />

      <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 pt-6 pb-20 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-[26px] font-bold tracking-tight sm:text-[30px]">
              {form.name}
            </h1>
            <Badge
              className={cn(
                "h-[22px] rounded-sm px-1.5 text-[13px] font-medium",
                statusStyles[form.status]
              )}
            >
              {titleCase(form.status)}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Form options"
                    className="text-muted-foreground"
                    disabled={busy !== null}
                  />
                }
              >
                {busy ? <Loader2Icon className="animate-spin" /> : <EllipsisIcon />}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-44">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.preventDefault()
                      void handleDuplicate()
                    }}
                  >
                    Duplicate
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={(e) => {
                      e.preventDefault()
                      void handleTrash()
                    }}
                  >
                    Move to trash
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label="Copy share link"
              className="text-muted-foreground"
              onClick={() => void copyShareLink()}
            >
              <Link2Icon />
            </Button>
            <Avatar className="size-8">
              <AvatarFallback className="bg-avatar-bg text-sm font-medium text-avatar-foreground">
                {initialsOf(ownerName)}
              </AvatarFallback>
            </Avatar>
            <Button size="lg" nativeButton={false} render={<Link href={`/forms/${form.id}/edit`} />}>
              <PencilIcon data-icon="inline-start" />
              Edit
            </Button>
          </div>
        </div>

        <Tabs defaultValue="share" className="mt-5 gap-0">
          <TabsList
            variant="line"
            className="no-scrollbar h-auto w-full justify-start gap-6 overflow-x-auto border-b border-border p-0 sm:gap-7"
          >
            {["Summary", "Submissions", "Share", "Integrations", "Settings"].map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab.toLowerCase()}
                className="h-auto flex-none px-0 pb-3 text-[15px] font-medium text-foreground/60 data-active:text-foreground"
              >
                {tab}
                {tab === "Submissions" && data.stats.completed > 0 && (
                  <span className="text-xs font-normal text-muted-foreground">
                    {data.stats.completed}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="summary" className="pt-8">
            <SummaryTab data={data} />
          </TabsContent>
          <TabsContent value="submissions" className="pt-8">
            <SubmissionsTab data={data} />
          </TabsContent>
          <TabsContent value="share" className="pt-8">
            <ShareTab form={form} shareUrl={shareUrl} />
          </TabsContent>
          <TabsContent value="integrations" className="pt-8">
            <IntegrationsTab />
          </TabsContent>
          <TabsContent value="settings" className="pt-8">
            <SettingsTab key={form.updated_at} form={form} domains={domains} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

function SectionHeading({ title }: { title: string }) {
  return <h2 className="text-[22px] font-semibold tracking-tight">{title}</h2>
}

// ---------------------------------------------------------------------------
// Share
// ---------------------------------------------------------------------------
function ShareTab({ form, shareUrl }: { form: FormRow; shareUrl: string }) {
  const router = useRouter()
  const [pending, startTransition] = React.useTransition()

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success("Share link copied to clipboard")
    } catch {
      toast.error("Could not copy the link. Copy it manually instead.")
    }
  }

  function changeStatus(status: "published" | "closed") {
    startTransition(async () => {
      const result = await setFormStatusAction({ id: form.id, status })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(
        status === "published"
          ? "Form published! It is now accepting responses."
          : "Form closed. It no longer accepts responses."
      )
      router.refresh()
    })
  }

  return (
    <div className="flex flex-col gap-16">
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <SectionHeading title="Share Link" />
          <Badge
            className={cn(
              "h-[22px] rounded-sm px-1.5 text-[13px] font-medium",
              statusStyles[form.status]
            )}
          >
            {titleCase(form.status)}
          </Badge>
        </div>

        {form.status === "published" ? (
          <p className="max-w-[640px] text-[15px] leading-7 text-foreground/85">
            Your form is now published and ready to be shared with the world. Copy this link to
            share it on social media, messaging apps or via email.
          </p>
        ) : form.status === "draft" ? (
          <p className="max-w-[640px] text-[15px] leading-7 text-foreground/85">
            This form is still a draft. Publish it to make the share link and embed live for
            respondents.
          </p>
        ) : (
          <p className="max-w-[640px] text-[15px] leading-7 text-foreground/85">
            This form is closed and no longer accepts new responses. Reopen it to start collecting
            submissions again.
          </p>
        )}

        <Input
          readOnly
          aria-label="Share link"
          value={form.status === "published" ? shareUrl : "Publish the form to get a live link"}
          className="h-11 max-w-[360px] rounded-md text-[15px] md:text-[15px]"
        />

        <div className="flex flex-wrap items-center gap-2">
          {form.status === "published" && (
            <Button
              size="lg"
              className="bg-foreground px-4 text-background hover:bg-foreground/85"
              onClick={() => void copyLink()}
            >
              <CopyIcon data-icon="inline-start" />
              Copy
            </Button>
          )}
          {form.status === "draft" && (
            <Button size="lg" disabled={pending} onClick={() => changeStatus("published")}>
              {pending ? (
                <Loader2Icon data-icon="inline-start" className="animate-spin" />
              ) : (
                <GlobeIcon data-icon="inline-start" />
              )}
              {pending ? "Publishing..." : "Publish now"}
            </Button>
          )}
          {form.status === "closed" && (
            <Button size="lg" disabled={pending} onClick={() => changeStatus("published")}>
              {pending && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
              Reopen form
            </Button>
          )}
          {form.status === "published" && (
            <Button
              variant="ghost"
              size="lg"
              className="px-4 text-muted-foreground"
              disabled={pending}
              onClick={() => changeStatus("closed")}
            >
              {pending && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
              Close form
            </Button>
          )}
          <Button
            variant="ghost"
            size="lg"
            className="px-4 text-muted-foreground"
            nativeButton={false}
            render={<Link href="/domains" />}
          >
            <GlobeIcon data-icon="inline-start" />
            Use custom domain
          </Button>
          {form.status === "published" && (
            <Button
              variant="ghost"
              size="lg"
              className="px-4 text-primary"
              nativeButton={false}
              render={<Link href={`/r/${form.share_slug}`} target="_blank" />}
            >
              Open live form
            </Button>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeading title="Embed Form" />
        <p className="text-[15px] text-foreground/85">
          Use these options to embed your form into your own website.
        </p>
        <div className="mt-2 grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
          <EmbedPreview variant="inline" />
          <EmbedPreview variant="popup" />
          <EmbedPreview variant="full" />
        </div>
      </section>
    </div>
  )
}

function EmbedPreview({ variant }: { variant: "inline" | "popup" | "full" }) {
  return (
    <div className="flex h-[190px] flex-col overflow-hidden rounded-xl border bg-card p-3 shadow-xs">
      <div className="flex gap-1.5">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-1.5 rounded-full bg-muted-foreground/35" />
        ))}
      </div>
      {variant === "full" ? (
        <div className="mt-3 flex-1 rounded-md bg-dot/55" />
      ) : (
        <div className="mt-4 flex flex-1 flex-col gap-2.5">
          <div className="h-2.5 w-1/2 rounded-xs bg-muted-foreground/35" />
          <div className="h-1.5 w-11/12 rounded-xs bg-muted" />
          <div className="h-1.5 w-11/12 rounded-xs bg-muted" />
          {variant === "inline" ? (
            <div className="mt-2 h-9 w-24 rounded-xs bg-dot/55" />
          ) : (
            <div className="mt-2 flex items-center gap-2">
              <span className="size-4 rounded-full bg-muted" />
              <span className="h-1.5 w-24 rounded-xs bg-muted" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Integrations
// ---------------------------------------------------------------------------
const integrations = [
  {
    name: "Google Sheets",
    description: "Send submissions to a sheet",
    icon: SheetIcon,
    iconClassName: "text-[#0f9d58]",
    guide: "google-sheets-integration",
  },
  {
    name: "Notion",
    description: "Send submissions to Notion",
    icon: FileTextIcon,
    iconClassName: "text-foreground",
  },
  {
    name: "Airtable",
    description: "Send submissions to Airtable",
    icon: BlocksIcon,
    iconClassName: "text-[#18bfff]",
  },
  {
    name: "Webhooks",
    description: "Send events for new submissions to HTTP endpoints",
    icon: WebhookIcon,
    iconClassName: "text-[#e0457b]",
  },
  {
    name: "Slack",
    description: "Send Slack messages for new submissions",
    icon: HashIcon,
    iconClassName: "text-[#611f69]",
  },
  {
    name: "Zapier",
    description: "Send submissions to your favourite tools",
    icon: ZapIcon,
    iconClassName: "text-[#ff4f00]",
  },
]

function IntegrationsTab() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading title="Discover integrations" />
      <p className="max-w-[520px] text-[15px] leading-7 text-foreground/85">
        Make Tally even more powerful by using these tools. Check out our{" "}
        <Link href="/roadmap" className="underline underline-offset-2">
          roadmap
        </Link>{" "}
        for upcoming integrations and to request new ones.
      </p>
      <div className="mt-4 grid gap-x-10 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
        {integrations.map((integration) => {
          const Icon = integration.icon
          return (
            <div key={integration.name} className="flex flex-col items-start gap-1">
              <Icon className={cn("mb-4 size-8", integration.iconClassName)} strokeWidth={1.75} />
              <h3 className="text-[17px] font-semibold">{integration.name}</h3>
              <p className="max-w-[230px] text-[15px] leading-6 text-muted-foreground">
                {integration.description}
              </p>
              {integration.guide ? (
                <Button
                  variant="link"
                  className="h-auto px-0 pt-2 text-[15px] font-semibold underline-offset-2"
                  nativeButton={false}
                  render={<Link href={`/help/how-to-guides/${integration.guide}`} />}
                >
                  Read setup guide
                </Button>
              ) : (
                <Button
                  variant="link"
                  className="h-auto px-0 pt-2 text-[15px] font-semibold underline-offset-2"
                  onClick={() =>
                    toast.info(`${integration.name} integration is coming soon`, {
                      description: "Check the roadmap to follow upcoming integrations.",
                    })
                  }
                >
                  Connect
                </Button>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// Answer formatting
// ---------------------------------------------------------------------------
function formatAnswer(value: unknown): string {
  if (value === null || value === undefined) return "—"
  if (Array.isArray(value)) {
    return value.length ? value.map((v) => formatAnswer(v)).join(", ") : "—"
  }
  if (typeof value === "boolean") return value ? "Yes" : "No"
  if (typeof value === "object") return JSON.stringify(value)
  const text = String(value)
  return text === "" ? "—" : text
}

function previewSubmission(
  submission: SubmissionRow,
  blocks: FormBlockRow[],
  answers: FormDetailData["answers"]
): string {
  const first = blocks.find((b) => !["statement", "hidden_field", "calculator"].includes(b.type))
  if (!first) return `Submission ${submission.id.slice(0, 8)}`
  const answer = answers.find((a) => a.submission_id === submission.id && a.block_id === first.id)
  if (!answer) return `Submission ${submission.id.slice(0, 8)}`
  return formatAnswer(answer.value).slice(0, 80)
}

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
function SummaryTab({ data }: { data: FormDetailData }) {
  const { stats, submissions, blocks, answers } = data
  const completed = submissions.filter((s) => s.completed).slice(0, 5)

  return (
    <section className="flex flex-col gap-6">
      <SectionHeading title="Summary" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Submissions</CardDescription>
            <CardTitle className="text-3xl font-bold">{stats.completed}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Views</CardDescription>
            <CardTitle className="text-3xl font-bold">{stats.views}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Completion rate</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {stats.completion !== null ? `${stats.completion}%` : "—"}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent submissions</CardTitle>
          <CardDescription>Submissions to this form will appear here.</CardDescription>
        </CardHeader>
        <CardContent>
          {completed.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <InboxIcon />
                </EmptyMedia>
                <EmptyTitle>No submissions yet</EmptyTitle>
                <EmptyDescription>Share your form to start collecting responses.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ul className="flex flex-col divide-y">
              {completed.map((submission) => (
                <li
                  key={submission.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {previewSubmission(submission, blocks, answers)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {submission.submitted_at
                        ? formatDateTime(submission.submitted_at)
                        : formatDateTime(submission.created_at)}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {answers.filter((a) => a.submission_id === submission.id).length} answers
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  )
}

// ---------------------------------------------------------------------------
// Submissions
// ---------------------------------------------------------------------------
function SubmissionsTab({ data }: { data: FormDetailData }) {
  const { form, submissions, answers, blocks } = data
  const [selected, setSelected] = React.useState<SubmissionRow | null>(null)
  const [deleting, setDeleting] = React.useState<string | null>(null)
  const router = useRouter()

  const blockMap = new Map(blocks.map((b) => [b.id, b]))

  async function handleDelete(submission: SubmissionRow) {
    setDeleting(submission.id)
    const result = await deleteSubmissionAction({ id: submission.id, formId: form.id })
    setDeleting(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Submission deleted")
    setSelected(null)
    router.refresh()
  }

  if (submissions.length === 0) {
    return (
      <section className="flex flex-col gap-6">
        <SectionHeading title="Submissions" />
        <Empty className="border py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <InboxIcon />
            </EmptyMedia>
            <EmptyTitle>No submissions yet</EmptyTitle>
            <EmptyDescription>
              When someone submits your form, their response will show up here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/r/${form.share_slug}`} target="_blank" />}
            >
              Open form
            </Button>
          </EmptyContent>
        </Empty>
      </section>
    )
  }

  const selectedAnswers = selected
    ? answers.filter((a) => a.submission_id === selected.id)
    : []

  return (
    <section className="flex flex-col gap-6">
      <SectionHeading title="Submissions" />
      <Card className="overflow-hidden py-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-11 py-3 pl-4 font-normal text-muted-foreground">
                Submitted
              </TableHead>
              <TableHead className="h-11 py-3 font-normal text-muted-foreground">Preview</TableHead>
              <TableHead className="h-11 py-3 font-normal text-muted-foreground">Status</TableHead>
              <TableHead className="h-11 py-3 text-right font-normal text-muted-foreground">
                Answers
              </TableHead>
              <TableHead className="h-11 py-3 pr-4 text-right font-normal text-muted-foreground">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {submissions.map((submission) => {
              const isDeleting = deleting === submission.id
              return (
                <TableRow key={submission.id}>
                  <TableCell className="py-3 pl-4 text-muted-foreground">
                    {submission.submitted_at
                      ? formatDateTime(submission.submitted_at)
                      : `${formatRelative(submission.created_at)} (partial)`}
                  </TableCell>
                  <TableCell className="max-w-[280px] truncate py-3 font-medium">
                    {previewSubmission(submission, blocks, answers)}
                  </TableCell>
                  <TableCell className="py-3">
                    {submission.completed ? (
                      <Badge className="h-[22px] rounded-sm bg-tag-input-bg px-1.5 text-[13px] font-medium text-tag-input-fg">
                        Completed
                      </Badge>
                    ) : (
                      <Badge className="h-[22px] rounded-sm bg-tag-dashboard-bg px-1.5 text-[13px] font-medium text-tag-dashboard-fg">
                        Partial
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="py-3 text-right tabular-nums">
                    {answers.filter((a) => a.submission_id === submission.id).length}
                  </TableCell>
                  <TableCell className="py-3 pr-4">
                    <div className="flex justify-end gap-1">
                      <Button variant="outline" size="sm" onClick={() => setSelected(submission)}>
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Delete submission"
                        className="text-muted-foreground hover:text-destructive"
                        disabled={isDeleting}
                        onClick={() => void handleDelete(submission)}
                      >
                        {isDeleting ? <Loader2Icon className="animate-spin" /> : <Trash2Icon />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Submission details</DialogTitle>
            <DialogDescription>
              {selected?.submitted_at
                ? `Submitted ${formatDateTime(selected.submitted_at)}`
                : "Partial submission — not yet submitted."}
            </DialogDescription>
          </DialogHeader>
          <dl className="flex flex-col gap-4">
            {selectedAnswers.length === 0 && (
              <p className="text-sm text-muted-foreground">No answers were recorded.</p>
            )}
            {selectedAnswers.map((answer) => {
              const block = blockMap.get(answer.block_id)
              return (
                <div key={answer.id} className="flex flex-col gap-1 border-b pb-3 last:border-b-0">
                  <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {block?.title || "Untitled question"}
                  </dt>
                  <dd className="text-[15px] break-words whitespace-pre-wrap">
                    {formatAnswer(answer.value)}
                  </dd>
                </div>
              )
            })}
          </dl>
        </DialogContent>
      </Dialog>
    </section>
  )
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
function SettingsTab({ form, domains }: { form: FormRow; domains: FormDetailData["domains"] }) {
  const router = useRouter()
  const [name, setName] = React.useState(form.name)
  const [redirectEnabled, setRedirectEnabled] = React.useState(Boolean(form.redirect_url))
  const [redirectUrl, setRedirectUrl] = React.useState(form.redirect_url ?? "")
  const [notify, setNotify] = React.useState(form.notify_on_submission)
  const [domainId, setDomainId] = React.useState(form.custom_domain_id ?? "none")
  const [isClosed, setIsClosed] = React.useState(form.status === "closed")
  const [saving, startSaving] = React.useTransition()
  const [statusPending, startStatus] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)

  const domainItems: Record<string, string> = {
    none: "Default (tally.so style link)",
    ...Object.fromEntries(
      domains.map((domain) => [domain.id, `${domain.domain}${domain.status !== "active" ? " (pending)" : ""}`])
    ),
  }

  function save() {
    setError(null)
    startSaving(async () => {
      const result = await updateFormAction({
        id: form.id,
        name,
        redirectUrl: redirectEnabled ? redirectUrl : "",
        notifyOnSubmission: notify,
        customDomainId: domainId === "none" ? null : domainId,
      })
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      toast.success("Form settings saved")
      router.refresh()
    })
  }

  function toggleClosed(next: boolean) {
    if (form.status === "draft") return
    setIsClosed(next)
    startStatus(async () => {
      const result = await setFormStatusAction({
        id: form.id,
        status: next ? "closed" : "published",
      })
      if (!result.ok) {
        setIsClosed(!next)
        toast.error(result.error)
        return
      }
      toast.success(next ? "Form closed" : "Form reopened")
      router.refresh()
    })
  }

  async function moveToTrash() {
    setBusy(true)
    const result = await trashFormAction({ id: form.id })
    setBusy(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Form moved to trash")
    router.push("/trash")
    router.refresh()
  }

  return (
    <section className="flex max-w-[560px] flex-col gap-6">
      <SectionHeading title="Settings" />
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="form-name">Form name</FieldLabel>
          <Input id="form-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} />
          <FieldDescription>Shown in the browser tab, dashboard and embeds.</FieldDescription>
        </Field>

        <Separator />

        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="close-form">Close form</FieldLabel>
            <FieldDescription>
              {form.status === "draft"
                ? "Publish the form before closing it."
                : "Stop accepting new submissions."}
            </FieldDescription>
          </FieldContent>
          <Switch
            id="close-form"
            checked={isClosed}
            disabled={form.status === "draft" || statusPending}
            onCheckedChange={toggleClosed}
          />
        </Field>

        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="redirect">Redirect on completion</FieldLabel>
            <FieldDescription>Send respondents to a URL after they submit.</FieldDescription>
          </FieldContent>
          <Switch id="redirect" checked={redirectEnabled} onCheckedChange={setRedirectEnabled} />
        </Field>

        {redirectEnabled && (
          <Field>
            <FieldLabel htmlFor="redirect-url">Redirect URL</FieldLabel>
            <Input
              id="redirect-url"
              type="url"
              placeholder="https://example.com/thanks"
              value={redirectUrl}
              onChange={(e) => setRedirectUrl(e.target.value)}
            />
            <FieldDescription>
              Respondents are redirected here after submitting.
            </FieldDescription>
          </Field>
        )}

        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="notify">Email notifications</FieldLabel>
            <FieldDescription>Get an email for every new submission.</FieldDescription>
          </FieldContent>
          <Switch id="notify" checked={notify} onCheckedChange={setNotify} />
        </Field>

        <Separator />

        <Field>
          <FieldLabel htmlFor="custom-domain">Custom domain</FieldLabel>
          <Select
            items={domainItems}
            value={domainId}
            onValueChange={(value) => setDomainId(String(value ?? "none"))}
          >
            <SelectTrigger id="custom-domain" className="w-full max-w-[320px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="none">Default (tally.so style link)</SelectItem>
                {domains.map((domain) => (
                  <SelectItem key={domain.id} value={domain.id}>
                    {domain.domain}
                    {domain.status !== "active" ? " (pending)" : ""}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>
            Pick a verified domain from{" "}
            <Link href="/domains" className="underline underline-offset-2">
              Domains
            </Link>{" "}
            to serve this form on your own address.
          </FieldDescription>
        </Field>

        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button size="lg" onClick={save} disabled={saving}>
            {saving && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>

        <Separator />

        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel>Move to trash</FieldLabel>
            <FieldDescription>
              The form can be restored from Trash before it is permanently deleted.
            </FieldDescription>
          </FieldContent>
          <Button
            variant="outline"
            className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            disabled={busy}
            onClick={() => void moveToTrash()}
          >
            {busy ? <Loader2Icon className="animate-spin" /> : <Trash2Icon />}
            Move to trash
          </Button>
        </Field>
      </FieldGroup>
    </section>
  )
}
