"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2Icon, RotateCcwIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import {
  deleteFormForeverAction,
  emptyTrashAction,
  restoreFormAction,
} from "@/app/actions/forms"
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
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { formatDate, formatRelative } from "@/lib/format"
import type { FormSummary } from "@/lib/queries"
import { cn } from "@/lib/utils"

function daysUntilPurge(deletedAt: string | null): number {
  if (!deletedAt) return 30
  const expires = new Date(deletedAt).getTime() + 30 * 24 * 60 * 60 * 1000
  return Math.max(0, Math.ceil((expires - Date.now()) / (24 * 60 * 60 * 1000)))
}

export function TrashList({ items }: { items: FormSummary[] }) {
  const router = useRouter()
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = React.useState<FormSummary | null>(null)

  async function restore(item: FormSummary) {
    setBusyId(item.id)
    const result = await restoreFormAction({ id: item.id })
    setBusyId(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(`“${item.name}” restored to your workspace`)
    router.refresh()
  }

  async function deleteForever(item: FormSummary) {
    setBusyId(item.id)
    const result = await deleteFormForeverAction({ id: item.id })
    setBusyId(null)
    setConfirmDelete(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(`“${item.name}” was permanently deleted`)
    router.refresh()
  }

  if (items.length === 0) {
    return (
      <Empty className="border py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Trash2Icon />
          </EmptyMedia>
          <EmptyTitle>Trash is empty</EmptyTitle>
          <EmptyDescription>
            Forms you delete will appear here for 30 days before being removed permanently.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" nativeButton={false} render={<Link href="/workspace" />}>
            Back to workspace
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border bg-card">
        <ul className="divide-y">
          {items.map((item) => {
            const days = daysUntilPurge(item.deleted_at)
            const urgent = days <= 3
            const busy = busyId === item.id
            return (
              <li key={item.id} className="flex flex-wrap items-center gap-3 px-4 py-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Trash2Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium">{item.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Deleted{" "}
                    <span title={item.deleted_at ? formatDate(item.deleted_at) : undefined}>
                      {item.deleted_at ? formatRelative(item.deleted_at) : "recently"}
                    </span>{" "}
                    by {item.deletedByName ?? "Unknown"} · {item.submissions}{" "}
                    {item.submissions === 1 ? "submission" : "submissions"}
                  </p>
                </div>
                <span
                  className={cn(
                    "text-xs font-medium",
                    urgent ? "text-destructive" : "text-muted-foreground"
                  )}
                >
                  {days === 0
                    ? "Deleted today"
                    : days === 1
                      ? "Deleted in 1 day"
                      : `Deleted in ${days} days`}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button variant="outline" size="sm" disabled={busy} onClick={() => void restore(item)}>
                    {busy ? (
                      <Loader2Icon data-icon="inline-start" className="animate-spin" />
                    ) : (
                      <RotateCcwIcon data-icon="inline-start" />
                    )}
                    Restore
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busy}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setConfirmDelete(item)}
                  >
                    Delete forever
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      <AlertDialog open={confirmDelete !== null} onOpenChange={(open) => !open && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this form forever?</AlertDialogTitle>
            <AlertDialogDescription>
              “{confirmDelete?.name}” and all of its blocks, submissions and answers will be
              permanently deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => confirmDelete && void deleteForever(confirmDelete)}
            >
              Delete forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export function EmptyTrashButton({ count }: { count: number }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [pending, startTransition] = React.useTransition()

  function emptyTrash() {
    startTransition(async () => {
      const result = await emptyTrashAction()
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      setOpen(false)
      toast.success(
        result.data.deleted === 0
          ? "Trash is already empty"
          : `Permanently deleted ${result.data.deleted} ${result.data.deleted === 1 ? "form" : "forms"}`
      )
      router.refresh()
    })
  }

  return (
    <>
      <Button variant="outline" size="lg" disabled={count === 0 || pending} onClick={() => setOpen(true)}>
        {pending ? (
          <Loader2Icon data-icon="inline-start" className="animate-spin" />
        ) : (
          <Trash2Icon data-icon="inline-start" />
        )}
        Empty trash
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Empty trash?</AlertDialogTitle>
            <AlertDialogDescription>
              All {count} {count === 1 ? "form" : "forms"} in trash and their submissions will be
              permanently deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={pending} onClick={emptyTrash}>
              Empty trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
