"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ChevronUpIcon,
  Loader2Icon,
  MessageSquareIcon,
  SendIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import {
  addCommentAction,
  deleteCommentAction,
  deleteFeatureRequestAction,
  toggleVoteAction,
} from "@/app/actions/feature-requests"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { formatRelative } from "@/lib/format"
import type {
  FeatureCommentWithAuthor,
  FeatureRequestRow,
  FeatureRequestWithMeta,
} from "@/lib/queries"
import { cn } from "@/lib/utils"

type FeatureStatus = FeatureRequestRow["status"]
type FeatureCategory = FeatureRequestRow["category"]

const statuses: (FeatureStatus | "All")[] = [
  "All",
  "in_progress",
  "planned",
  "under_review",
  "shipped",
]

const statusLabels: Record<FeatureStatus, string> = {
  shipped: "Shipped",
  in_progress: "In progress",
  planned: "Planned",
  under_review: "Under review",
}

const statusDot: Record<FeatureStatus, string> = {
  shipped: "bg-tag-input-fg",
  in_progress: "bg-brand",
  planned: "bg-dot",
  under_review: "bg-tag-dashboard-fg",
}

const categoryLabels: Record<FeatureCategory, string> = {
  form_builder: "Form builder",
  input_type: "Input type",
  dashboard: "Dashboard",
  integrations: "Integrations",
}

const categoryStyles: Record<FeatureCategory, string> = {
  form_builder: "bg-tag-form-bg text-tag-form-fg",
  input_type: "bg-tag-input-bg text-tag-input-fg",
  dashboard: "bg-tag-dashboard-bg text-tag-dashboard-fg",
  integrations: "bg-tag-integrations-bg text-tag-integrations-fg",
}

export function FeatureRequestList({
  requests,
  comments,
}: {
  requests: FeatureRequestWithMeta[]
  comments: FeatureCommentWithAuthor[]
}) {
  const router = useRouter()
  const [voteOverrides, setVoteOverrides] = React.useState<
    Record<string, { votes: number; votedByMe: boolean }>
  >({})
  const [status, setStatus] = React.useState<FeatureStatus | "All">("All")
  const [pendingVotes, setPendingVotes] = React.useState<Set<string>>(new Set())
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [commentText, setCommentText] = React.useState("")
  const [posting, setPosting] = React.useState(false)
  const [deletingComment, setDeletingComment] = React.useState<string | null>(null)
  const [confirmDeleteRequest, setConfirmDeleteRequest] =
    React.useState<FeatureRequestWithMeta | null>(null)
  const [deletingRequest, setDeletingRequest] = React.useState(false)

  // Merge optimistic vote changes on top of the latest server data.
  const items = requests.map((request) =>
    voteOverrides[request.id] ? { ...request, ...voteOverrides[request.id] } : request
  )

  const openRequest = openId ? (items.find((r) => r.id === openId) ?? null) : null
  const openComments = openId
    ? comments.filter((comment) => comment.request_id === openId)
    : []

  async function toggleVote(id: string) {
    if (pendingVotes.has(id)) return
    // Compare against the currently displayed state (server data + optimistic overrides)
    // so rapid vote/unvote toggles stay consistent with the server.
    const base = items.find((r) => r.id === id)
    if (!base) return
    setPendingVotes((prev) => new Set(prev).add(id))
    setVoteOverrides((prev) => ({
      ...prev,
      [id]: {
        votedByMe: !base.votedByMe,
        votes: base.votes + (base.votedByMe ? -1 : 1),
      },
    }))
    const result = await toggleVoteAction({ requestId: id })
    setPendingVotes((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    if (!result.ok) {
      setVoteOverrides((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
      toast.error(result.error)
      return
    }
    router.refresh()
  }

  async function postComment(event: React.FormEvent) {
    event.preventDefault()
    if (!openId) return
    if (commentText.trim().length === 0) {
      toast.error("Comment cannot be empty")
      return
    }
    setPosting(true)
    const result = await addCommentAction({ requestId: openId, body: commentText })
    setPosting(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    setCommentText("")
    toast.success("Comment posted")
    router.refresh()
  }

  async function removeComment(id: string) {
    setDeletingComment(id)
    const result = await deleteCommentAction({ id })
    setDeletingComment(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Comment deleted")
    router.refresh()
  }

  async function removeRequest(request: FeatureRequestWithMeta) {
    setDeletingRequest(true)
    const result = await deleteFeatureRequestAction({ id: request.id })
    setDeletingRequest(false)
    setConfirmDeleteRequest(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    if (openId === request.id) setOpenId(null)
    toast.success("Feature request deleted")
    router.refresh()
  }

  const visible =
    status === "All" ? items : items.filter((request) => request.status === status)

  return (
    <div className="flex flex-col gap-5">
      <Tabs value={status} onValueChange={(value) => setStatus(value as FeatureStatus | "All")}>
        <TabsList
          variant="line"
          className="no-scrollbar h-auto w-full justify-start gap-6 overflow-x-auto border-b border-border p-0"
        >
          {statuses.map((item) => (
            <TabsTrigger
              key={item}
              value={item}
              className="h-auto flex-none px-0 pb-3 text-[15px] font-medium text-foreground/60 data-active:text-foreground"
            >
              {item === "All" ? "All" : statusLabels[item]}
              <span className="text-xs font-normal text-muted-foreground">
                {item === "All"
                  ? items.length
                  : items.filter((request) => request.status === item).length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
          No feature requests here yet. Be the first to submit one above.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((request) => {
            const hasVoted = request.votedByMe
            const voting = pendingVotes.has(request.id)
            return (
              <li
                key={request.id}
                className="flex gap-3 rounded-xl border bg-card p-4 transition-shadow hover:shadow-sm sm:gap-5 sm:p-5"
              >
                <Button
                  variant="outline"
                  aria-pressed={hasVoted}
                  aria-label={`Upvote ${request.title}`}
                  disabled={voting}
                  onClick={() => void toggleVote(request.id)}
                  className={cn(
                    "h-auto min-w-[56px] shrink-0 flex-col gap-1 self-start px-2 py-2.5",
                    hasVoted &&
                      "border-primary bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary"
                  )}
                >
                  {voting ? (
                    <Loader2Icon className="size-4 animate-spin" />
                  ) : (
                    <ChevronUpIcon className="size-4" />
                  )}
                  <span className="text-sm font-semibold tabular-nums">{request.votes}</span>
                </Button>

                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[16px] leading-snug font-semibold">{request.title}</h3>
                    {request.isMine && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Delete feature request"
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                        onClick={() => setConfirmDeleteRequest(request)}
                      >
                        <Trash2Icon />
                      </Button>
                    )}
                  </div>
                  {request.description && (
                    <p className="text-sm leading-6 whitespace-pre-wrap text-muted-foreground">
                      {request.description}
                    </p>
                  )}
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
                    <Badge
                      className={cn(
                        "h-[22px] rounded-sm px-1.5 text-[13px] font-medium",
                        categoryStyles[request.category]
                      )}
                    >
                      {categoryLabels[request.category]}
                    </Badge>
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground/80">
                      <span className={cn("size-1.5 rounded-full", statusDot[request.status])} />
                      {statusLabels[request.status]}
                    </span>
                    <span>
                      {request.authorName} · {formatRelative(request.created_at)}
                    </span>
                  </div>
                </div>

                <div className="hidden shrink-0 items-start pt-0.5 sm:flex">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-sm font-normal text-muted-foreground"
                    aria-label={`Comments on ${request.title}`}
                    onClick={() => {
                      setCommentText("")
                      setOpenId(request.id)
                    }}
                  >
                    <MessageSquareIcon data-icon="inline-start" />
                    {request.comments}
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground sm:hidden"
                  aria-label={`Comments on ${request.title}`}
                  onClick={() => {
                    setCommentText("")
                    setOpenId(request.id)
                  }}
                >
                  <MessageSquareIcon />
                </Button>
              </li>
            )
          })}
        </ul>
      )}

      <Dialog open={openId !== null} onOpenChange={(open) => !open && setOpenId(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="pr-6 text-left">{openRequest?.title ?? "Comments"}</DialogTitle>
            <DialogDescription>
              {openRequest
                ? `${statusLabels[openRequest.status]} · ${openRequest.votes} ${openRequest.votes === 1 ? "vote" : "votes"}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            {openComments.length === 0 ? (
              <p className="rounded-lg border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
                No comments yet — start the conversation.
              </p>
            ) : (
              <ul className="flex flex-col gap-4">
                {openComments.map((comment) => (
                  <li key={comment.id} className="flex gap-3">
                    <Avatar className="size-8 shrink-0">
                      <AvatarFallback className="bg-avatar-bg text-xs font-medium text-avatar-foreground">
                        {comment.authorInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium">{comment.authorName}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatRelative(comment.created_at)}
                        </span>
                        {comment.isMine && (
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label="Delete comment"
                            className="ml-auto text-muted-foreground hover:text-destructive"
                            disabled={deletingComment === comment.id}
                            onClick={() => void removeComment(comment.id)}
                          >
                            {deletingComment === comment.id ? (
                              <Loader2Icon className="animate-spin" />
                            ) : (
                              <Trash2Icon />
                            )}
                          </Button>
                        )}
                      </div>
                      <p className="mt-1 text-sm leading-6 whitespace-pre-wrap text-foreground/85">
                        {comment.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={(e) => void postComment(e)} className="flex flex-col gap-2 border-t pt-4">
              <Textarea
                aria-label="Add a comment"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                rows={3}
                maxLength={4000}
                className="resize-none text-sm md:text-sm"
              />
              <div className="flex justify-end">
                <Button type="submit" size="sm" disabled={posting}>
                  {posting ? (
                    <Loader2Icon data-icon="inline-start" className="animate-spin" />
                  ) : (
                    <SendIcon data-icon="inline-start" />
                  )}
                  Post comment
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={confirmDeleteRequest !== null}
        onOpenChange={(open) => !open && setConfirmDeleteRequest(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this feature request?</AlertDialogTitle>
            <AlertDialogDescription>
              “{confirmDeleteRequest?.title}” and its votes and comments will be permanently
              removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deletingRequest}
              onClick={() => confirmDeleteRequest && void removeRequest(confirmDeleteRequest)}
            >
              Delete request
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
