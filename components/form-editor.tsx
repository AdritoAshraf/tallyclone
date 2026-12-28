"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlignJustifyIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronRightIcon,
  CircleDotIcon,
  CopyIcon,
  EyeIcon,
  GripVerticalIcon,
  HexagonIcon,
  Loader2Icon,
  PaletteIcon,
  PlusIcon,
  RectangleHorizontalIcon,
  SettingsIcon,
  StarIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"

import {
  createBlockAction,
  deleteBlockAction,
  duplicateBlockAction,
  reorderBlocksAction,
  updateBlockAction,
} from "@/app/actions/blocks"
import { setFormStatusAction, updateFormAction } from "@/app/actions/forms"
import { AssetDialog, DesignDialog } from "@/components/form-branding-dialogs"
import { FormPreview } from "@/components/form-preview"
import { FormLogo, FormSurface } from "@/components/form-theme"
import { TallyMark } from "@/components/tally-mark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  designThemeStyle,
  parseFormDesign,
  type FormAssetKind,
} from "@/lib/form-design"
import type { FormRow, SubmissionRow } from "@/lib/queries"
import { blockTypeLabels, choiceBlockTypes, type BlockType } from "@/lib/template-blocks"
import type { Database } from "@/lib/supabase/database.types"
import { cn } from "@/lib/utils"

export type EditorBlock = Database["public"]["Tables"]["form_blocks"]["Row"]

export type EditorData = {
  form: FormRow
  blocks: EditorBlock[]
  submissions: SubmissionRow[]
}

const blockTypes = Object.keys(blockTypeLabels) as BlockType[]

const placeholderTypes: BlockType[] = [
  "short_answer",
  "long_text",
  "email",
  "number",
  "phone",
  "url",
]

const descriptionTypes: BlockType[] = [
  "short_answer",
  "long_text",
  "email",
  "number",
  "phone",
  "url",
  "date",
  "date_range",
  "multiple_choice",
  "checkboxes",
  "dropdown",
  "rating",
  "file_upload",
  "statement",
]

type SaveState = "idle" | "saving" | "saved" | "error"

function parseOptions(value: EditorBlock["options"]): { id: string; label: string }[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (item): item is { id: string; label: string } =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as Record<string, unknown>).id === "string" &&
      typeof (item as Record<string, unknown>).label === "string"
  )
}

export function FormEditor({ data }: { data: EditorData }) {
  const { form, blocks, submissions } = data
  const router = useRouter()
  const [title, setTitle] = React.useState(form.name)
  const [description, setDescription] = React.useState(form.description ?? "")
  const [saveState, setSaveState] = React.useState<SaveState>("idle")
  const [publishing, startPublishing] = React.useTransition()
  const [adding, setAdding] = React.useState<BlockType | null>(null)
  const [assetDialog, setAssetDialog] = React.useState<FormAssetKind | null>(null)
  const [designOpen, setDesignOpen] = React.useState(false)
  const [previewOpen, setPreviewOpen] = React.useState(false)
  const design = parseFormDesign(form.design)
  const centered = design.layout === "centered"

  const titleRef = React.useRef(title)
  const descriptionRef = React.useRef(description)
  const lastSavedTitle = React.useRef(form.name)
  const lastSavedDescription = React.useRef(form.description ?? "")
  const [titleError, setTitleError] = React.useState<string | null>(null)

  // Keep local title/description in sync when server data changes (e.g. after publish refresh).
  React.useEffect(() => {
    lastSavedTitle.current = form.name
    lastSavedDescription.current = form.description ?? ""
  }, [form.name, form.description])

  const saveFormFields = React.useCallback(async () => {
    const nextTitle = titleRef.current.trim()
    const nextDescription = descriptionRef.current.trim()
    if (nextTitle.length === 0) {
      setTitleError("Form title can't be empty")
      return
    }
    setTitleError(null)
    if (nextTitle === lastSavedTitle.current && nextDescription === lastSavedDescription.current) {
      return
    }
    setSaveState("saving")
    const result = await updateFormAction({
      id: form.id,
      name: nextTitle,
      description: nextDescription,
    })
    if (!result.ok) {
      setSaveState("error")
      toast.error(result.error)
      return
    }
    lastSavedTitle.current = nextTitle
    lastSavedDescription.current = nextDescription
    setSaveState("saved")
    router.refresh()
  }, [form.id, router, setTitleError])

  // Debounced autosave for the title and description.
  React.useEffect(() => {
    titleRef.current = title
    descriptionRef.current = description
    if (title.trim() === lastSavedTitle.current && description.trim() === lastSavedDescription.current) {
      return
    }
    const timer = setTimeout(() => {
      void saveFormFields()
    }, 900)
    return () => clearTimeout(timer)
  }, [title, description, saveFormFields])

  function handleTitleBlur() {
    if (title.trim() === "") {
      setTitleError("Form title can't be empty")
      setTitle(form.name)
      titleRef.current = form.name
      return
    }
    titleRef.current = title
    descriptionRef.current = description
    void saveFormFields()
  }

  async function handleAddBlock(type: BlockType) {
    setAdding(type)
    const result = await createBlockAction({ formId: form.id, type })
    setAdding(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    router.refresh()
  }

  async function handleReorder(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= blocks.length) return
    const ordered = blocks.map((b) => b.id)
    ;[ordered[index], ordered[target]] = [ordered[target], ordered[index]]
    const result = await reorderBlocksAction({ formId: form.id, orderedIds: ordered })
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    router.refresh()
  }

  async function handleDeleteBlock(block: EditorBlock) {
    const result = await deleteBlockAction({ id: block.id, formId: form.id })
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Block deleted")
    router.refresh()
  }

  async function handleDuplicateBlock(block: EditorBlock) {
    const result = await duplicateBlockAction({ id: block.id, formId: form.id })
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    router.refresh()
  }

  function publish() {
    startPublishing(async () => {
      // Persist any pending edits first.
      titleRef.current = title
      descriptionRef.current = description
      await saveFormFields()
      const result = await setFormStatusAction({ id: form.id, status: "published" })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success("Form published! Your share link is now live.")
      router.refresh()
    })
  }

  const isPublished = form.status === "published"
  const isClosed = form.status === "closed"
  const shareUrl = `/r/${form.share_slug}`

  const savedAnswered = new Set(
    submissions.filter((s) => s.completed).map((s) => s.id)
  ).size

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-transparent bg-background/90 px-4 py-2.5 backdrop-blur sm:px-6">
        <div className="flex min-w-0 items-center gap-1.5 text-[15px] text-foreground/80">
          <Link href="/" aria-label="Back to dashboard">
            <TallyMark className="size-6" />
          </Link>
          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate font-medium">{title.trim() || "Untitled"}</span>
          <span
            className="ml-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground"
            aria-live="polite"
          >
            {saveState === "saving" && (
              <>
                <Loader2Icon className="size-3 animate-spin" /> Saving...
              </>
            )}
            {saveState === "saved" && (
              <>
                <CheckIcon className="size-3" /> Saved
              </>
            )}
            {saveState === "error" && <span className="text-destructive">Couldn&apos;t save</span>}
          </span>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Form settings"
            className="text-muted-foreground"
            nativeButton={false}
            render={<Link href={`/forms/${form.id}`} />}
          >
            <SettingsIcon />
          </Button>
          <Button
            variant="ghost"
            size="lg"
            className="font-medium"
            onClick={() => setPreviewOpen(true)}
          >
            <EyeIcon data-icon="inline-start" />
            Preview
          </Button>
          {isPublished || isClosed ? (
            <Button
              size="lg"
              className="px-4 font-medium"
              nativeButton={false}
              render={<Link href={`/forms/${form.id}`} />}
            >
              Share
            </Button>
          ) : (
            <Button size="lg" className="px-4 font-medium" disabled={publishing} onClick={publish}>
              {publishing && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
              {publishing ? "Publishing..." : "Publish"}
            </Button>
          )}
        </div>
      </header>

      <div
        style={designThemeStyle(design)}
        className="flex flex-1 flex-col bg-background text-foreground"
      >
        <main className="mx-auto w-full max-w-[716px] flex-1 px-4 pt-10 pb-24 sm:px-6 sm:pt-16">
          <FormSurface form={form}>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] font-medium text-muted-foreground">
              <button
                type="button"
                className="flex items-center gap-2 hover:text-foreground"
                aria-haspopup="dialog"
                onClick={() => setAssetDialog("logo")}
              >
                <HexagonIcon className="size-[18px]" strokeWidth={1.75} />
                {form.logo_url ? "Change logo" : "Add logo"}
              </button>
              <button
                type="button"
                className="flex items-center gap-2 hover:text-foreground"
                aria-haspopup="dialog"
                onClick={() => setAssetDialog("cover")}
              >
                <RectangleHorizontalIcon className="size-[18px]" strokeWidth={1.75} />
                {form.cover_url ? "Change cover" : "Add cover"}
              </button>
              <button
                type="button"
                className="flex items-center gap-2 hover:text-foreground"
                aria-haspopup="dialog"
                onClick={() => setDesignOpen(true)}
              >
                <PaletteIcon className="size-[18px]" strokeWidth={1.75} />
                Design
              </button>
            </div>

            <FormLogo url={form.logo_url} className="mt-6" />

            <div className="mt-3">
              <input
                aria-label="Form title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (titleError) setTitleError(null)
                }}
                onBlur={handleTitleBlur}
                maxLength={200}
                placeholder="Form title"
                className={cn(
                  "w-full bg-transparent text-[34px] leading-tight font-bold tracking-tight text-foreground outline-none placeholder:text-foreground/25 sm:text-[42px]",
                  centered && "text-center"
                )}
              />
              {titleError && <p className="mt-1 text-sm text-destructive">{titleError}</p>}
              <Textarea
                aria-label="Form description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
                placeholder="Add a description (optional)"
                rows={2}
                className={cn(
                  "mt-3 min-h-16 resize-none border-transparent px-0 text-[17px] text-foreground/80 shadow-none placeholder:text-foreground/35 focus-visible:border-transparent focus-visible:ring-0 md:text-[17px]",
                  centered && "text-center"
                )}
              />
            </div>

        {blocks.length === 0 && (
          <div className="mt-10 rounded-xl border border-dashed px-6 py-10 text-center">
            <p className="text-[15px] font-medium">This form has no questions yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add your first block below to start building your form.
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-col gap-8">
          {blocks.map((block, index) => (
            <BlockCard
              key={block.id}
              block={block}
              formId={form.id}
              index={index}
              total={blocks.length}
              onMoveUp={() => void handleReorder(index, -1)}
              onMoveDown={() => void handleReorder(index, 1)}
              onDuplicate={() => void handleDuplicateBlock(block)}
              onDelete={() => handleDeleteBlock(block)}
              onSaveState={setSaveState}
            />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button size="lg" className="px-4 font-medium" disabled={adding !== null} />}
            >
              {adding ? (
                <Loader2Icon data-icon="inline-start" className="animate-spin" />
              ) : (
                <PlusIcon data-icon="inline-start" />
              )}
              Add block
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-h-[420px] w-56 overflow-y-auto">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Question types</DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {blockTypes.map((type) => (
                  <DropdownMenuItem key={type} onClick={() => void handleAddBlock(type)}>
                    {blockTypeLabels[type]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          {isPublished && (
            <Button
              variant="outline"
              size="lg"
              nativeButton={false}
              render={<Link href={`/forms/${form.id}`} />}
            >
              <EyeIcon data-icon="inline-start" />
              View submissions ({savedAnswered})
            </Button>
          )}
        </div>

            <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-[15px] text-muted-foreground">
              <div className="flex items-center gap-2">
                <TallyMark className="size-5" />
                <span>Powered by TallyClone</span>
              </div>
              <Badge variant="secondary" className="rounded-sm">
                {isPublished ? "Published" : isClosed ? "Closed" : "Draft"}
              </Badge>
            </footer>
          </FormSurface>
        </main>
      </div>

      {assetDialog && (
        <AssetDialog
          key={assetDialog}
          form={form}
          kind={assetDialog}
          onOpenChange={(open) => {
            if (!open) setAssetDialog(null)
          }}
        />
      )}
      {designOpen && (
        <DesignDialog
          form={form}
          onOpenChange={(open) => {
            if (!open) setDesignOpen(false)
          }}
        />
      )}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-h-[92vh] gap-0 overflow-hidden p-0 sm:max-w-[960px]">
          <DialogHeader className="sr-only">
            <DialogTitle>Form preview</DialogTitle>
            <DialogDescription>
              See how your form looks with its current logo, cover image and design.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[84vh] overflow-y-auto">
            <FormPreview form={form} blocks={blocks} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-background px-4 py-2.5 text-sm">
            <span className="text-muted-foreground">
              {isPublished
                ? "This is a preview of your live form."
                : "This is a preview. Publish your form to share it."}
            </span>
            <div className="flex items-center gap-2">
              {isPublished && (
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link href={shareUrl} target="_blank" />}
                >
                  <EyeIcon data-icon="inline-start" />
                  Open live form
                </Button>
              )}
              <Button size="sm" onClick={() => setPreviewOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Block editor card
// ---------------------------------------------------------------------------
function BlockCard({
  block,
  formId,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  onSaveState,
}: {
  block: EditorBlock
  formId: string
  index: number
  total: number
  onMoveUp: () => void
  onMoveDown: () => void
  onDuplicate: () => void
  onDelete: () => Promise<void>
  onSaveState: (state: SaveState) => void
}) {
  const [type, setType] = React.useState<BlockType>(block.type)
  const [title, setTitle] = React.useState(block.title)
  const [description, setDescription] = React.useState(block.description ?? "")
  const [placeholder, setPlaceholder] = React.useState(block.placeholder ?? "")
  const [required, setRequired] = React.useState(block.required)
  const [options, setOptions] = React.useState(() => parseOptions(block.options))
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const lastSaved = React.useRef({
    title: block.title,
    description: block.description ?? "",
    placeholder: block.placeholder ?? "",
    required: block.required,
    options: parseOptions(block.options),
    type: block.type,
  })

  // Sync when the server block changes (e.g. after a refresh from another tab).
  React.useEffect(() => {
    lastSaved.current = {
      title: block.title,
      description: block.description ?? "",
      placeholder: block.placeholder ?? "",
      required: block.required,
      options: parseOptions(block.options),
      type: block.type,
    }
  }, [block])

  const isChoice = choiceBlockTypes.includes(type)
  const showPlaceholder = placeholderTypes.includes(type)
  const showDescription = descriptionTypes.includes(type)

  const save = React.useCallback(
    async (patch: {
      title?: string
      description?: string | null
      placeholder?: string | null
      required?: boolean
      type?: BlockType
      options?: { id: string; label: string }[]
    }) => {
      setError(null)
      onSaveState("saving")
      const result = await updateBlockAction({ id: block.id, formId, ...patch })
      if (!result.ok) {
        setError(result.error)
        onSaveState("error")
        return false
      }
      onSaveState("saved")
      return true
    },
    [block.id, formId, onSaveState]
  )

  // Debounced autosave for block text fields.
  React.useEffect(() => {
    const saved = lastSaved.current
    const opts = isChoice ? options : saved.options
    const pending =
      title.trim() !== saved.title ||
      description.trim() !== saved.description ||
      (showPlaceholder && placeholder.trim() !== saved.placeholder) ||
      required !== saved.required ||
      type !== saved.type ||
      JSON.stringify(opts) !== JSON.stringify(saved.options)
    if (!pending) return
    const timer = setTimeout(async () => {
      const patch: Parameters<typeof save>[0] = {}
      if (title.trim() !== saved.title) patch.title = title.trim()
      if (description.trim() !== saved.description) patch.description = description.trim() || null
      if (showPlaceholder && placeholder.trim() !== saved.placeholder)
        patch.placeholder = placeholder.trim() || null
      if (required !== saved.required) patch.required = required
      if (type !== saved.type) patch.type = type
      if (isChoice && JSON.stringify(opts) !== JSON.stringify(saved.options)) patch.options = opts
      if (Object.keys(patch).length === 0) return
      const snapshot = {
        title: title.trim(),
        description: description.trim(),
        placeholder: placeholder.trim(),
        required,
        options: opts,
        type,
      }
      const succeeded = await save(patch)
      if (succeeded) lastSaved.current = snapshot
    }, 700)
    return () => clearTimeout(timer)
  }, [title, description, placeholder, required, options, type, isChoice, showPlaceholder, save])

  function changeType(next: BlockType) {
    setType(next)
    if (choiceBlockTypes.includes(next) && options.length === 0) {
      setOptions([
        { id: `opt-${Date.now().toString(36)}-1`, label: "Option 1" },
        { id: `opt-${Date.now().toString(36)}-2`, label: "Option 2" },
      ])
    }
  }

  function updateOption(id: string, label: string) {
    setOptions((prev) => prev.map((o) => (o.id === id ? { ...o, label } : o)))
  }

  function addOption() {
    setOptions((prev) => [
      ...prev,
      { id: `opt-${Date.now().toString(36)}-${prev.length + 1}`, label: `Option ${prev.length + 1}` },
    ])
  }

  function removeOption(id: string) {
    setOptions((prev) => (prev.length <= 1 ? prev : prev.filter((o) => o.id !== id)))
  }

  async function deleteBlock() {
    setBusy(true)
    await onDelete()
    setBusy(false)
  }

  return (
    <div className="group flex gap-2 sm:gap-3">
      {/* Left toolbar */}
      <div className="flex w-7 shrink-0 flex-col items-center gap-1 pt-1 text-muted-foreground">
        <GripVerticalIcon className="mb-1 size-[17px]" strokeWidth={1.75} />
        <div className="flex flex-col gap-0.5">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Move block up"
            disabled={index === 0}
            onClick={onMoveUp}
          >
            <ArrowUpIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Move block down"
            disabled={index === total - 1}
            onClick={onMoveDown}
          >
            <ArrowDownIcon />
          </Button>
          <Button variant="ghost" size="icon-xs" aria-label="Duplicate block" onClick={onDuplicate}>
            <CopyIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Delete block"
            className="hover:text-destructive"
            disabled={busy}
            onClick={() => void deleteBlock()}
          >
            <Trash2Icon />
          </Button>
        </div>
      </div>

      {/* Block content */}
      <div className="min-w-0 flex-1 rounded-lg border border-transparent px-2 py-1 transition-colors hover:border-border focus-within:border-border">
        <div className="flex flex-wrap items-center gap-2">
          <Select
            items={blockTypeLabels}
            value={type}
            onValueChange={(value) => changeType(String(value) as BlockType)}
          >
            <SelectTrigger
              size="sm"
              aria-label="Block type"
              className="h-7 w-auto gap-1.5 rounded-md border-none bg-secondary px-2 text-xs font-medium text-secondary-foreground shadow-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {blockTypes.map((t) => (
                  <SelectItem key={t} value={t}>
                    {blockTypeLabels[t]}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            Required
            <Switch checked={required} onCheckedChange={setRequired} aria-label="Required" />
          </label>
        </div>

        <div className="relative mt-3">
          {type === "statement" ? (
            <InputGroup className="h-11 rounded-md border-[1.5px] border-foreground/25 bg-transparent">
              <InputGroupAddon align="inline-start" className="pl-3 text-foreground/60">
                <AlignJustifyIcon className="size-4" />
              </InputGroupAddon>
              <InputGroupInput
                aria-label="Statement title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={300}
                placeholder="Write a statement to display"
                className="h-11 px-3 text-[16px] md:text-[16px]"
              />
            </InputGroup>
          ) : isChoice ? (
            <Input
              aria-label="Block title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={300}
              placeholder="Type a question"
              className="h-11 rounded-md border-[1.5px] border-foreground/25 bg-transparent text-[16px] md:text-[16px]"
            />
          ) : (
            <div className="relative">
              <InputGroup className="h-11 rounded-md border-[1.5px] border-foreground/25 bg-transparent">
                <InputGroupInput
                  aria-label="Block title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={300}
                  placeholder={
                    type === "rating"
                      ? "How would you rate..."
                      : type === "file_upload"
                        ? "Upload your file"
                        : "Type a question"
                  }
                  className="h-11 px-3 text-[16px] md:text-[16px]"
                />
                <InputGroupAddon align="inline-end" className="gap-2.5 pr-3 text-foreground/70">
                  <span className="size-2.5 rounded-full bg-dot" />
                  <AlignJustifyIcon className="size-4" />
                </InputGroupAddon>
              </InputGroup>
              {required && (
                <span className="absolute -top-2 -right-1.5 text-[15px] leading-none text-foreground/70">
                  *
                </span>
              )}
            </div>
          )}
        </div>

        {showDescription && (
          <div className="relative mt-3">
            <Textarea
              aria-label="Block description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              placeholder="Add a description (optional)"
              rows={2}
              className="min-h-[64px] resize-none rounded-md border-[1.5px] border-foreground/25 bg-transparent text-[15px] placeholder:text-foreground/40"
            />
            {required && (
              <span className="absolute top-2 left-1.5 text-[15px] leading-none text-foreground/70">
                *
              </span>
            )}
          </div>
        )}

        {isChoice && (
          <div className="mt-3 flex flex-col gap-2">
            {options.map((option, optionIndex) => (
              <div key={option.id} className="flex items-center gap-2">
                {type === "checkboxes" ? (
                  <span className="size-4 shrink-0 rounded-sm border border-foreground/40" />
                ) : (
                  <CircleDotIcon className="size-4 shrink-0 text-foreground/60" strokeWidth={1.75} />
                )}
                <Input
                  aria-label={`Option ${optionIndex + 1}`}
                  value={option.label}
                  onChange={(e) => updateOption(option.id, e.target.value)}
                  maxLength={200}
                  placeholder={`Option ${optionIndex + 1}`}
                  className="h-9 rounded-md text-[15px] md:text-[15px]"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove option ${optionIndex + 1}`}
                  className="text-muted-foreground hover:text-destructive"
                  disabled={options.length <= 1}
                  onClick={() => removeOption(option.id)}
                >
                  <XIcon />
                </Button>
              </div>
            ))}
            <div>
              <Button variant="ghost" size="sm" className="px-2 text-muted-foreground" onClick={addOption}>
                <PlusIcon data-icon="inline-start" />
                Add option
              </Button>
            </div>
          </div>
        )}

        {showPlaceholder && (
          <div className="mt-3">
            <Input
              aria-label="Placeholder text"
              value={placeholder}
              onChange={(e) => setPlaceholder(e.target.value)}
              maxLength={300}
              placeholder="Placeholder text (optional)"
              className="h-9 rounded-md text-sm text-muted-foreground md:text-sm"
            />
          </div>
        )}

        {type === "rating" && (
          <div className="mt-3 flex gap-1.5 text-foreground/45">
            {[1, 2, 3, 4, 5].map((star) => (
              <StarIcon key={star} className="size-6" strokeWidth={1.5} />
            ))}
          </div>
        )}

        {(type === "date" || type === "date_range") && (
          <Input
            type="date"
            disabled
            aria-label="Date preview"
            className="mt-3 h-10 w-[200px] rounded-md text-[15px] opacity-70 md:text-[15px]"
          />
        )}

        {type === "file_upload" && (
          <div className="mt-3 rounded-md border border-dashed px-4 py-5 text-center text-sm text-muted-foreground">
            Drag and drop files here, or click to browse
          </div>
        )}

        {error && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
