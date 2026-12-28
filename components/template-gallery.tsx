"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowUpRightIcon, LayersIcon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"

import { createFormFromTemplateAction } from "@/app/actions/forms"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { titleCase } from "@/lib/format"
import type { TemplateRow } from "@/lib/queries"
import { blockTypeLabels, starterBlocksForTemplate } from "@/lib/template-blocks"
import { cn } from "@/lib/utils"

const accentClasses: Record<TemplateRow["accent"], string> = {
  violet: "bg-dot/20",
  blue: "bg-brand/15",
  pink: "bg-highlight",
  amber: "bg-tag-dashboard-bg",
  emerald: "bg-tag-input-bg",
  slate: "bg-muted",
}

export function TemplateGallery({ templates }: { templates: TemplateRow[] }) {
  const router = useRouter()
  const [category, setCategory] = React.useState("All")
  const [creating, setCreating] = React.useState<string | null>(null)
  const [preview, setPreview] = React.useState<TemplateRow | null>(null)

  const categories = ["All", ...Array.from(new Set(templates.map((t) => t.category)))]
  const visible =
    category === "All" ? templates : templates.filter((template) => template.category === category)

  async function applyTemplate(template: TemplateRow) {
    if (creating) return
    setCreating(template.slug)
    const result = await createFormFromTemplateAction({ slug: template.slug })
    if (!result.ok) {
      setCreating(null)
      toast.error(result.error)
      return
    }
    toast.success(`Created “${result.data.name}” from template`)
    router.push(`/forms/${result.data.id}/edit`)
    router.refresh()
  }

  const previewBlocks = preview
    ? starterBlocksForTemplate({ slug: preview.slug, category: preview.category })
    : []

  return (
    <div className="flex flex-col gap-6">
      <ToggleGroup
        value={[category]}
        onValueChange={(value) => {
          if (value[0]) setCategory(value[0])
        }}
        variant="outline"
        spacing={0}
        className="max-w-full flex-wrap"
      >
        {categories.map((item) => (
          <ToggleGroupItem key={item} value={item} className="px-3.5">
            {item === "All" ? "All" : titleCase(item)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {visible.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No templates in this category yet.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((template) => (
            <TemplateCard
              key={template.slug}
              template={template}
              pending={creating === template.slug}
              disabled={creating !== null}
              onUse={() => void applyTemplate(template)}
              onPreview={() => setPreview(template)}
            />
          ))}
        </div>
      )}

      <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{preview?.title}</DialogTitle>
            <DialogDescription>{preview?.description}</DialogDescription>
          </DialogHeader>
          {preview && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary" className="font-normal">
                  {titleCase(preview.category)}
                </Badge>
                <span>{preview.fields_count} blocks</span>
                <span>·</span>
                <span>
                  {preview.uses_count.toLocaleString()} {preview.uses_count === 1 ? "use" : "uses"}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">Blocks included</p>
                {previewBlocks.length === 0 ? (
                  <p className="text-sm text-muted-foreground">This template starts with a blank form.</p>
                ) : (
                  <ol className="flex flex-col gap-2">
                    {previewBlocks.map((block, index) => (
                      <li
                        key={`${block.title}-${index}`}
                        className="flex items-start gap-3 rounded-lg border px-3 py-2.5"
                      >
                        <span className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">
                            {block.title}
                            {block.required && <span className="ml-0.5 text-destructive">*</span>}
                          </p>
                          <p className="text-xs text-muted-foreground">{blockTypeLabels[block.type]}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
              <Button
                size="lg"
                disabled={creating !== null}
                onClick={() => {
                  const template = preview
                  setPreview(null)
                  if (template) void applyTemplate(template)
                }}
              >
                {creating === preview.slug && (
                  <Loader2Icon data-icon="inline-start" className="animate-spin" />
                )}
                Use template
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function TemplateCard({
  template,
  pending,
  disabled,
  onUse,
  onPreview,
}: {
  template: TemplateRow
  pending: boolean
  disabled: boolean
  onUse: () => void
  onPreview: () => void
}) {
  return (
    <Card className="gap-0 overflow-hidden pt-0 transition-shadow hover:shadow-md">
      <TemplatePreview template={template} />
      <CardHeader className="pt-5">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold">{template.title}</CardTitle>
          <Badge variant="secondary" className="font-normal text-muted-foreground">
            {titleCase(template.category)}
          </Badge>
        </div>
        <CardDescription className="leading-6">{template.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>{template.fields_count} blocks</span>
        <span>
          {template.uses_count.toLocaleString()} {template.uses_count === 1 ? "use" : "uses"}
        </span>
      </CardContent>
      <CardFooter className="mt-4 gap-2 border-t pt-4">
        <Button size="sm" className="flex-1" disabled={disabled} onClick={onUse}>
          {pending && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
          {pending ? "Creating..." : "Use template"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          aria-label={`Preview ${template.title}`}
          onClick={onPreview}
        >
          <ArrowUpRightIcon data-icon="inline-end" />
          Preview
        </Button>
      </CardFooter>
    </Card>
  )
}

function TemplatePreview({ template }: { template: TemplateRow }) {
  return (
    <div className={cn("flex h-[168px] flex-col justify-center px-6", accentClasses[template.accent])}>
      <div className="flex w-full flex-col gap-2.5 rounded-lg border bg-background p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-md",
              accentClasses[template.accent]
            )}
          >
            <LayersIcon className="size-3 text-foreground/60" />
          </span>
          <div className="h-2 w-24 rounded-xs bg-foreground/25" />
        </div>
        <div className="h-1.5 w-11/12 rounded-xs bg-muted" />
        <div className="h-6 w-full rounded-sm border bg-muted/40" />
        <div className="flex items-center gap-2">
          <div className="h-5 w-16 rounded-sm bg-foreground" />
          <div className="h-1.5 w-14 rounded-xs bg-muted" />
        </div>
      </div>
    </div>
  )
}
