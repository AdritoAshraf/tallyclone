"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  CircleCheckIcon,
  Loader2Icon,
  StarIcon,
  UploadIcon,
} from "lucide-react"

import { FormLogo, FormSurface, submitButtonClass } from "@/components/form-theme"
import { TallyMark } from "@/components/tally-mark"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { designThemeStyle, parseFormDesign } from "@/lib/form-design"
import { createClient } from "@/lib/supabase/client"
import { type Json } from "@/lib/supabase/database.types"
import type { FormBlockRow, FormRow, PublicFormData } from "@/lib/queries"
import type { BlockType } from "@/lib/template-blocks"
import { cn } from "@/lib/utils"

const nonAnswerTypes: BlockType[] = ["statement", "calculator", "hidden_field"]

function isAnswerable(type: BlockType) {
  return !nonAnswerTypes.includes(type)
}

function parseOptions(value: FormBlockRow["options"]): { id: string; label: string }[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (item): item is { id: string; label: string } =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as Record<string, unknown>).id === "string" &&
      typeof (item as Record<string, unknown>).label === "string"
  )
}

function isEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null) return true
  if (typeof value === "string") return value.trim() === ""
  if (Array.isArray(value)) return value.length === 0 || value.every((v) => isEmptyValue(v))
  return false
}

function initialAnswers(blocks: FormBlockRow[]): Record<string, unknown> {
  const initial: Record<string, unknown> = {}
  for (const block of blocks) {
    if (block.type === "checkboxes") initial[block.id] = []
  }
  return initial
}

export function PublicForm({ data }: { data: PublicFormData }) {
  const { form, blocks, showBranding } = data
  const design = parseFormDesign(form.design)
  const supabase = React.useMemo(() => createClient(), [])
  const [answers, setAnswers] = React.useState<Record<string, unknown>>(() => initialAnswers(blocks))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const [submitted, setSubmitted] = React.useState(false)
  const tracked = React.useRef(false)

  // Record a view once per browser session.
  React.useEffect(() => {
    if (tracked.current) return
    tracked.current = true
    const key = `tc_view_${form.id}`
    try {
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, "1")
    } catch {
      // sessionStorage unavailable — still record the view.
    }
    void supabase
      .from("form_views")
      .insert({ form_id: form.id, referrer: document.referrer || null })
  }, [form.id, supabase])

  function setValue(blockId: string, value: unknown) {
    setAnswers((prev) => ({ ...prev, [blockId]: value }))
    setErrors((prev) => {
      if (!prev[blockId]) return prev
      const next = { ...prev }
      delete next[blockId]
      return next
    })
  }

  function validate(): boolean {
    const nextErrors: Record<string, string> = {}
    for (const block of blocks) {
      if (!isAnswerable(block.type)) continue
      if (!block.required) continue
      const value = answers[block.id]
      if (isEmptyValue(value)) {
        nextErrors[block.id] =
          block.type === "checkboxes" || block.type === "multiple_choice" || block.type === "dropdown"
            ? "Please choose an option"
            : block.type === "rating"
              ? "Please pick a rating"
              : "This question is required"
      }
    }
    setErrors(nextErrors)
    const firstId = Object.keys(nextErrors)[0]
    if (firstId) {
      document.getElementById(`block-${firstId}`)?.scrollIntoView({ behavior: "smooth", block: "center" })
      return false
    }
    return true
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSubmitError(null)
    if (!validate()) return

    const payload = blocks
      .filter((block) => isAnswerable(block.type))
      .map((block) => ({ block_id: block.id, value: answers[block.id] ?? null }))
      .filter((entry) => !isEmptyValue(entry.value))

    setSubmitting(true)
    const { error } = await supabase.rpc("submit_form", {
      p_form_id: form.id,
      p_answers: payload as Json,
    })
    setSubmitting(false)

    if (error) {
      const message =
        error.message.includes("not accepting submissions")
          ? "This form is no longer accepting submissions."
          : "We couldn't submit your response. Please try again."
      setSubmitError(message)
      return
    }

    const redirect = form.redirect_url?.trim() ?? ""
    if (/^https?:\/\//i.test(redirect)) {
      window.location.assign(redirect)
      return
    }
    setSubmitted(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  if (submitted) {
    return (
      <PublicShell form={form} showBranding={showBranding}>
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <CheckCircle2Icon className="size-12 text-primary" strokeWidth={1.5} />
          <h1 className="text-[30px] font-bold tracking-tight">Thank you!</h1>
          <p className="max-w-[420px] text-[15px] text-muted-foreground">
            Your response to “{form.name}” has been submitted.
          </p>
          <Button
            variant="outline"
            size="lg"
            className="mt-4"
            onClick={() => {
              setAnswers(initialAnswers(blocks))
              setErrors({})
              setSubmitted(false)
            }}
          >
            Submit another response
          </Button>
        </div>
      </PublicShell>
    )
  }

  return (
    <PublicShell form={form} showBranding={showBranding}>
      <form onSubmit={(e) => void handleSubmit(e)} noValidate>
        <FormLogo url={form.logo_url} />
        <h1 className="text-[32px] leading-tight font-bold tracking-tight sm:text-[38px]">
          {form.name}
        </h1>
        {form.description && (
          <p className="mt-3 text-[17px] leading-7 whitespace-pre-wrap text-foreground/80">
            {form.description}
          </p>
        )}

        <div className="mt-10 flex flex-col gap-9">
          {blocks.length === 0 && (
            <p className="text-[15px] text-muted-foreground">
              This form doesn&apos;t have any questions yet.
            </p>
          )}
          {blocks.map((block) => (
            <PublicBlock
              key={block.id}
              block={block}
              value={answers[block.id]}
              error={errors[block.id]}
              onChange={(value) => setValue(block.id, value)}
            />
          ))}
        </div>

        {submitError && (
          <p
            role="alert"
            className="mt-6 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          >
            {submitError}
          </p>
        )}

        {blocks.length > 0 && (
          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className={submitButtonClass(design, "mt-8")}
          >
            {submitting ? (
              <Loader2Icon data-icon="inline-start" className="animate-spin" />
            ) : null}
            {submitting ? "Submitting..." : "Submit"}
            {!submitting && <ArrowRightIcon data-icon="inline-end" />}
          </Button>
        )}
      </form>
    </PublicShell>
  )
}

function PublicShell({
  form,
  showBranding,
  children,
}: {
  form: FormRow
  showBranding: boolean
  children: React.ReactNode
}) {
  const design = parseFormDesign(form.design)
  const isCard = design.layout === "card"
  return (
    <div
      style={designThemeStyle(design)}
      className="flex min-h-screen flex-col bg-background text-foreground"
    >
      <main
        className={cn(
          "mx-auto w-full flex-1 px-5 pb-20 sm:px-8",
          isCard ? "pt-10 sm:pt-16" : "pt-12 sm:pt-20"
        )}
      >
        <FormSurface form={form}>{children}</FormSurface>
      </main>
      {showBranding && (
        <footer className="flex items-center justify-center gap-2 px-4 pb-8 text-sm text-muted-foreground">
          <TallyMark className="size-4" />
          Powered by TallyClone
        </footer>
      )}
    </div>
  )
}

export function PublicFormUnavailable() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="mx-auto w-full max-w-[680px] flex-1 px-5 pt-12 pb-20 sm:px-8 sm:pt-20">
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <TallyMark className="size-8" />
          <h1 className="text-[26px] font-bold tracking-tight">This form isn&apos;t available</h1>
          <p className="max-w-[420px] text-[15px] text-muted-foreground">
            The form you&apos;re looking for doesn&apos;t exist, has been closed by its owner, or
            hasn&apos;t been published yet.
          </p>
        </div>
      </main>
      <footer className="flex items-center justify-center gap-2 px-4 pb-8 text-sm text-muted-foreground">
        <TallyMark className="size-4" />
        Powered by TallyClone
      </footer>
    </div>
  )
}

/** Read-only, non-interactive render of form blocks for the editor's preview dialog. */
export function FormBlocksPreview({ blocks }: { blocks: FormBlockRow[] }) {
  if (blocks.length === 0) {
    return (
      <p className="mt-10 text-[15px] text-muted-foreground">
        This form doesn&apos;t have any questions yet.
      </p>
    )
  }
  return (
    <div inert className="mt-10 flex flex-col gap-9">
      {blocks.map((block) => (
        <PublicBlock
          key={block.id}
          block={block}
          value={block.type === "checkboxes" ? [] : undefined}
          onChange={() => {}}
        />
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Block renderer
// ---------------------------------------------------------------------------
function PublicBlock({
  block,
  value,
  error,
  onChange,
}: {
  block: FormBlockRow
  value: unknown
  error?: string
  onChange: (value: unknown) => void
}) {
  const wrapperId = `block-${block.id}`
  const id = `input-${block.id}`
  const options = parseOptions(block.options)

  if (block.type === "statement") {
    return (
      <div id={wrapperId} className="flex flex-col gap-2">
        <h2 className="text-[20px] leading-snug font-semibold">{block.title}</h2>
        {block.description && (
          <p className="text-[16px] leading-7 whitespace-pre-wrap text-foreground/80">
            {block.description}
          </p>
        )}
      </div>
    )
  }

  if (block.type === "calculator" || block.type === "hidden_field") {
    return null
  }

  const label = (
    <label htmlFor={id} className="text-[16px] font-medium leading-snug">
      {block.title}
      {block.required && <span className="ml-1 text-destructive">*</span>}
    </label>
  )

  const header = (
    <div className="flex flex-col gap-1.5">
      {block.type === "rating" ? (
        <span className="text-[16px] leading-snug font-medium">
          {block.title}
          {block.required && <span className="ml-1 text-destructive">*</span>}
        </span>
      ) : (
        label
      )}
      {block.description && (
        <p className="text-[15px] leading-6 whitespace-pre-wrap text-foreground/70">
          {block.description}
        </p>
      )}
    </div>
  )

  const invalidClass = error ? "border-destructive ring-3 ring-destructive/20" : ""

  let control: React.ReactNode

  switch (block.type) {
    case "long_text":
      control = (
        <Textarea
          id={id}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={block.placeholder ?? ""}
          aria-invalid={Boolean(error)}
          rows={5}
          className={cn("min-h-[120px] rounded-md text-[16px] md:text-[16px]", invalidClass)}
        />
      )
      break

    case "multiple_choice":
      control = (
        <div role="radiogroup" aria-label={block.title} className="flex flex-col gap-2.5">
          {options.map((option) => {
            const selected = value === option.label
            return (
              <button
                type="button"
                key={option.id}
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(option.label)}
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-3.5 py-3 text-left text-[15px] transition-colors hover:bg-accent/50",
                  selected && "border-foreground/60 bg-accent/40"
                )}
              >
                <span
                  className={cn(
                    "flex size-4.5 shrink-0 items-center justify-center rounded-full border",
                    selected ? "border-primary" : "border-foreground/40"
                  )}
                >
                  {selected && <span className="size-2.5 rounded-full bg-primary" />}
                </span>
                {option.label || "Option"}
              </button>
            )
          })}
        </div>
      )
      break

    case "checkboxes": {
      const selectedValues = Array.isArray(value) ? (value as string[]) : []
      control = (
        <div role="group" aria-label={block.title} className="flex flex-col gap-2.5">
          {options.map((option) => {
            const checked = selectedValues.includes(option.label)
            return (
              <button
                type="button"
                key={option.id}
                role="checkbox"
                aria-checked={checked}
                onClick={() =>
                  onChange(
                    checked
                      ? selectedValues.filter((v) => v !== option.label)
                      : [...selectedValues, option.label]
                  )
                }
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-3.5 py-3 text-left text-[15px] transition-colors hover:bg-accent/50",
                  checked && "border-foreground/60 bg-accent/40"
                )}
              >
                <span
                  className={cn(
                    "flex size-4.5 shrink-0 items-center justify-center rounded-sm border",
                    checked ? "border-primary bg-primary text-primary-foreground" : "border-foreground/40"
                  )}
                >
                  {checked && <CircleCheckIcon className="size-3.5" />}
                </span>
                {option.label || "Option"}
              </button>
            )
          })}
        </div>
      )
      break
    }

    case "dropdown":
      control = (
        <Select value={typeof value === "string" ? value : ""} onValueChange={(v) => onChange(String(v ?? ""))}>
          <SelectTrigger
            id={id}
            aria-invalid={Boolean(error)}
            className={cn("h-11 w-full rounded-md text-[16px] data-[size=default]:h-11 md:text-[16px]", invalidClass)}
          >
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {options.map((option) => (
                <SelectItem key={option.id} value={option.label}>
                  {option.label || "Option"}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )
      break

    case "rating": {
      const rating = typeof value === "number" ? value : 0
      control = (
        <div role="radiogroup" aria-label={block.title} className="flex gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              type="button"
              key={star}
              role="radio"
              aria-checked={rating === star}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              onClick={() => onChange(star)}
              className="rounded-md p-1 text-foreground/35 transition-colors hover:text-foreground"
            >
              <StarIcon
                className={cn("size-8", star <= rating && "fill-foreground text-foreground")}
                strokeWidth={1.5}
              />
            </button>
          ))}
        </div>
      )
      break
    }

    case "date_range":
      control = (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="date"
            aria-label="Start date"
            value={Array.isArray(value) ? String((value as string[])[0] ?? "") : ""}
            onChange={(e) => {
              const end = Array.isArray(value) ? String((value as string[])[1] ?? "") : ""
              onChange([e.target.value, end].filter(Boolean).length ? [e.target.value, end] : [])
            }}
            aria-invalid={Boolean(error)}
            className={cn("h-11 w-[180px] rounded-md text-[16px] md:text-[16px]", invalidClass)}
          />
          <span className="text-sm text-muted-foreground">to</span>
          <Input
            type="date"
            aria-label="End date"
            value={Array.isArray(value) ? String((value as string[])[1] ?? "") : ""}
            onChange={(e) => {
              const start = Array.isArray(value) ? String((value as string[])[0] ?? "") : ""
              onChange([start, e.target.value].filter(Boolean).length ? [start, e.target.value] : [])
            }}
            aria-invalid={Boolean(error)}
            className={cn("h-11 w-[180px] rounded-md text-[16px] md:text-[16px]", invalidClass)}
          />
        </div>
      )
      break

    case "file_upload": {
      const fileName = typeof value === "string" ? value : ""
      control = (
        <label
          htmlFor={id}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground transition-colors hover:bg-accent/40",
            error && "border-destructive"
          )}
        >
          <UploadIcon className="size-5" />
          <span>{fileName || "Click to choose a file"}</span>
          <span className="text-xs">The file name is recorded with your response.</span>
          <input
            id={id}
            type="file"
            className="sr-only"
            onChange={(e) => onChange(e.target.files?.[0]?.name ?? "")}
          />
        </label>
      )
      break
    }

    case "number":
      control = (
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          value={typeof value === "string" || typeof value === "number" ? String(value) : ""}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
          placeholder={block.placeholder ?? ""}
          aria-invalid={Boolean(error)}
          className={cn("h-11 max-w-[280px] rounded-md text-[16px] md:text-[16px]", invalidClass)}
        />
      )
      break

    default: {
      const inputType =
        block.type === "email"
          ? "email"
          : block.type === "phone"
            ? "tel"
            : block.type === "url"
              ? "url"
              : block.type === "date"
                ? "date"
                : "text"
      control = (
        <Input
          id={id}
          type={inputType}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={block.placeholder ?? ""}
          aria-invalid={Boolean(error)}
          className={cn(
            "h-11 rounded-md text-[16px] md:text-[16px]",
            block.type === "date" && "w-[200px]",
            invalidClass
          )}
        />
      )
    }
  }

  return (
    <div id={wrapperId} className="flex flex-col gap-3">
      {header}
      {control}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
