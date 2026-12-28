"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { FolderPlusIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"

import { createWorkspaceAction } from "@/app/actions/workspaces"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function NewWorkspaceButton({
  variant = "outline",
  size = "lg",
  className,
  label = "New workspace",
}: {
  variant?: "outline" | "default" | "ghost"
  size?: "default" | "lg" | "sm"
  className?: string
  label?: string
}) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const [pending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    startTransition(async () => {
      const result = await createWorkspaceAction({ name })
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      toast.success("Workspace created")
      setOpen(false)
      setName("")
      router.push("/workspace")
      router.refresh()
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setError(null)
      }}
    >
      <DialogTrigger
        render={
          <Button variant={variant} size={size} className={className}>
            <FolderPlusIcon data-icon="inline-start" />
            {label}
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a new workspace</DialogTitle>
          <DialogDescription>
            Workspaces keep forms, members and domains separate. You can switch between them from
            the sidebar at any time.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="new-workspace-name">Workspace name</FieldLabel>
              <Input
                id="new-workspace-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Marketing team"
                maxLength={120}
                autoFocus
                disabled={pending}
              />
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-6">
            <Button type="submit" size="lg" disabled={pending || name.trim().length < 2}>
              {pending && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
              {pending ? "Creating..." : "Create workspace"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
