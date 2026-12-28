"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CopyIcon,
  EllipsisIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  SettingsIcon,
  Share2Icon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { duplicateFormAction, createFormAction, trashFormAction } from "@/app/actions/forms"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function NewFormButton({
  size = "lg",
  variant = "default",
  className,
  label = "New form",
}: {
  size?: "default" | "lg" | "sm"
  variant?: "default" | "outline" | "ghost"
  className?: string
  label?: string
}) {
  const router = useRouter()
  const [pending, startTransition] = React.useTransition()

  function create() {
    startTransition(async () => {
      const result = await createFormAction()
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success("Draft form created")
      router.push(`/forms/${result.data.id}/edit`)
      router.refresh()
    })
  }

  return (
    <Button size={size} variant={variant} className={className} disabled={pending} onClick={create}>
      {pending ? (
        <Loader2Icon data-icon="inline-start" className="animate-spin" />
      ) : (
        <PlusIcon data-icon="inline-start" />
      )}
      {pending ? "Creating..." : label}
    </Button>
  )
}

export function NewFormCard() {
  const router = useRouter()
  const [pending, startTransition] = React.useTransition()

  function create() {
    startTransition(async () => {
      const result = await createFormAction()
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      router.push(`/forms/${result.data.id}/edit`)
      router.refresh()
    })
  }

  return (
    <button
      type="button"
      onClick={create}
      disabled={pending}
      className="flex min-h-[112px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-primary disabled:opacity-60"
    >
      <span className="flex size-9 items-center justify-center rounded-full bg-muted">
        {pending ? <Loader2Icon className="size-4 animate-spin" /> : <PlusIcon className="size-4" />}
      </span>
      <span className="text-sm font-medium">{pending ? "Creating..." : "Create a new form"}</span>
    </button>
  )
}

export function FormRowActions({
  formId,
  formName,
}: {
  formId: string
  formName: string
}) {
  const router = useRouter()
  const [busy, setBusy] = React.useState<"duplicate" | "trash" | null>(null)

  async function handleDuplicate() {
    setBusy("duplicate")
    const result = await duplicateFormAction({ id: formId })
    setBusy(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(`Duplicated "${formName}"`)
    router.push(`/forms/${result.data.id}/edit`)
    router.refresh()
  }

  async function handleTrash() {
    setBusy("trash")
    const result = await trashFormAction({ id: formId })
    setBusy(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(`"${formName}" moved to trash`)
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${formName}`}
            className="relative z-10 text-muted-foreground"
            disabled={busy !== null}
          />
        }
      >
        {busy ? <Loader2Icon className="animate-spin" /> : <EllipsisIcon />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href={`/forms/${formId}/edit`} />}>
            <PencilIcon />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href={`/forms/${formId}`} />}>
            <Share2Icon />
            Share
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href={`/forms/${formId}`} />}>
            <SettingsIcon />
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={(event) => {
              event.preventDefault()
              void handleDuplicate()
            }}
          >
            <CopyIcon />
            Duplicate
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            onClick={(event) => {
              event.preventDefault()
              void handleTrash()
            }}
          >
            <Trash2Icon />
            Move to trash
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
