"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowRightIcon,
  FolderPlusIcon,
  Loader2Icon,
  PlusIcon,
  SearchIcon,
} from "lucide-react"
import { toast } from "sonner"

import { createWorkspaceAction } from "@/app/actions/workspaces"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

function SearchCommandContent({
  onNavigate,
  onCreateWorkspace,
  creatingWorkspace,
}: {
  onNavigate: (href: string) => void
  onCreateWorkspace: () => void
  creatingWorkspace: boolean
}) {
  return (
    <Command>
      <CommandInput
        placeholder="Search for forms and help articles"
        autoFocus
      />
      <CommandList className="max-h-[420px] p-1">
        <CommandGroup heading="Actions">
          <CommandItem onSelect={() => onNavigate("/forms/new")}>
            <PlusIcon />
            New form
          </CommandItem>
          <CommandItem disabled={creatingWorkspace} onSelect={onCreateWorkspace}>
            {creatingWorkspace ? <Loader2Icon className="animate-spin" /> : <FolderPlusIcon />}
            New workspace
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => onNavigate("/")}>
            <ArrowRightIcon />
            Go to home
          </CommandItem>
          <CommandItem onSelect={() => onNavigate("/templates")}>
            <ArrowRightIcon />
            Go to templates
          </CommandItem>
          <CommandItem onSelect={() => onNavigate("/settings")}>
            <ArrowRightIcon />
            Go to settings
          </CommandItem>
          <CommandItem onSelect={() => onNavigate("/help")}>
            <ArrowRightIcon />
            Go to help center
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Search">
          <CommandItem onSelect={() => onNavigate("/search")}>
            <SearchIcon />
            Search all forms and articles
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

export function CommandSearch({ trigger }: { trigger: React.ReactElement }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [creatingWorkspace, setCreatingWorkspace] = React.useState(false)

  const handleNavigate = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  async function handleCreateWorkspace() {
    setCreatingWorkspace(true)
    const result = await createWorkspaceAction({ name: "New workspace" })
    setCreatingWorkspace(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    setOpen(false)
    toast.success("Workspace created")
    router.push("/workspace")
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent
        showCloseButton={false}
        className="top-[15%] max-w-[640px] translate-y-0 gap-0 overflow-hidden rounded-xl p-0"
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">
          Search for forms and help articles
        </DialogDescription>
        <SearchCommandContent
          onNavigate={handleNavigate}
          onCreateWorkspace={() => void handleCreateWorkspace()}
          creatingWorkspace={creatingWorkspace}
        />
      </DialogContent>
    </Dialog>
  )
}

export function TopBarSearch() {
  return (
    <CommandSearch
      trigger={
        <Button variant="ghost" size="lg" className="text-muted-foreground">
          <SearchIcon data-icon="inline-start" />
          Search
        </Button>
      }
    />
  )
}
