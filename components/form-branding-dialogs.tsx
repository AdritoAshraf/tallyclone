"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  HexagonIcon,
  Loader2Icon,
  PaletteIcon,
  PlusIcon,
  RectangleHorizontalIcon,
  RotateCcwIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"
import { toast } from "sonner"

import { removeFormAssetAction, updateFormDesignAction, uploadFormAssetAction } from "@/app/actions/design"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  ALLOWED_ASSET_TYPES,
  ASSET_LIMITS,
  DEFAULT_DESIGN,
  FONT_STACKS,
  accentPresets,
  backgroundPresets,
  buttonStyleLabels,
  contrastRatio,
  coverHeightLabels,
  formButtonStyles,
  formFonts,
  formLayouts,
  fontLabels,
  layoutLabels,
  parseFormDesign,
  readableOn,
  textPresets,
  validateAssetFile,
  type CoverHeight,
  type FormAssetKind,
  type FormButtonStyle,
  type FormDesign,
  type FormFont,
  type FormLayout,
} from "@/lib/form-design"
import type { FormRow } from "@/lib/queries"
import { cn } from "@/lib/utils"

// ---------------------------------------------------------------------------
// Logo / cover upload dialog
// ---------------------------------------------------------------------------
export function AssetDialog({
  form,
  kind,
  onOpenChange,
}: {
  form: FormRow
  kind: FormAssetKind
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const serverUrl = kind === "logo" ? form.logo_url : form.cover_url
  const [uploadedUrl, setUploadedUrl] = React.useState<string | null | undefined>(undefined)
  const currentUrl = uploadedUrl === undefined ? serverUrl : uploadedUrl
  const [error, setError] = React.useState<string | null>(null)
  const [pending, startTransition] = React.useTransition()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const isLogo = kind === "logo"
  const limit = ASSET_LIMITS[kind]

  function handleFile(file: File | undefined) {
    if (!file) return
    const validationError = validateAssetFile(kind, file)
    if (validationError) {
      setError(validationError)
      toast.error(validationError)
      return
    }
    setError(null)
    const formData = new FormData()
    formData.append("formId", form.id)
    formData.append("kind", kind)
    formData.append("file", file)
    startTransition(async () => {
      const result = await uploadFormAssetAction(formData)
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      setUploadedUrl(result.data.url)
      toast.success(isLogo ? "Logo updated" : "Cover image updated")
      router.refresh()
    })
  }

  function handleRemove() {
    setError(null)
    startTransition(async () => {
      const result = await removeFormAssetAction({ formId: form.id, kind })
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      setUploadedUrl(null)
      toast.success(isLogo ? "Logo removed" : "Cover image removed")
      router.refresh()
    })
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isLogo ? "Form logo" : "Cover image"}</DialogTitle>
          <DialogDescription>
            {isLogo
              ? "Upload a logo to show above your form title on the public form and preview."
              : "Upload a cover image to show at the top of your public form and preview."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div
            className={cn(
              "flex items-center justify-center overflow-hidden rounded-lg border border-dashed bg-muted/40",
              isLogo ? "h-36" : "aspect-[3/1]"
            )}
          >
            {currentUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- user-uploaded storage asset
              <img
                src={currentUrl}
                alt={isLogo ? "Form logo preview" : "Cover image preview"}
                className={cn(
                  isLogo ? "max-h-full max-w-full object-contain p-4" : "size-full object-cover"
                )}
              />
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                {isLogo ? (
                  <HexagonIcon className="size-7" strokeWidth={1.5} />
                ) : (
                  <RectangleHorizontalIcon className="size-7" strokeWidth={1.5} />
                )}
                <span className="text-xs">
                  {isLogo ? "No logo uploaded yet" : "No cover image uploaded yet"}
                </span>
              </div>
            )}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={Object.keys(ALLOWED_ASSET_TYPES).join(",")}
            className="hidden"
            aria-label={isLogo ? "Choose logo image" : "Choose cover image"}
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ""
              handleFile(file)
            }}
          />

          {error && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <p className="text-xs text-muted-foreground">
            PNG, JPG, WebP or GIF, up to {limit.maxLabel}.
            {!isLogo && " Landscape images around 1200 × 400 look best."}
          </p>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {currentUrl && (
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
                disabled={pending}
                onClick={handleRemove}
              >
                {pending ? (
                  <Loader2Icon data-icon="inline-start" className="animate-spin" />
                ) : (
                  <Trash2Icon data-icon="inline-start" />
                )}
                Remove
              </Button>
            )}
            <Button disabled={pending} onClick={() => inputRef.current?.click()}>
              {pending ? (
                <Loader2Icon data-icon="inline-start" className="animate-spin" />
              ) : (
                <UploadIcon data-icon="inline-start" />
              )}
              {pending ? "Uploading..." : currentUrl ? "Replace image" : "Upload image"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Design dialog
// ---------------------------------------------------------------------------
function ColorField({
  label,
  value,
  presets,
  onChange,
}: {
  label: string
  value: string
  presets: { name: string; value: string }[]
  onChange: (value: string) => void
}) {
  const current = value.toLowerCase()
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <div className="flex flex-wrap items-center gap-2">
        {presets.map((preset) => (
          <button
            key={preset.value}
            type="button"
            title={preset.name}
            aria-label={`${label}: ${preset.name}`}
            aria-pressed={current === preset.value}
            onClick={() => onChange(preset.value)}
            className={cn(
              "size-7 rounded-full border border-black/10 shadow-xs transition-transform hover:scale-105",
              current === preset.value && "ring-2 ring-ring ring-offset-2 ring-offset-popover"
            )}
            style={{ backgroundColor: preset.value }}
          />
        ))}
        <label
          className="relative inline-flex size-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-foreground/30 text-muted-foreground"
          title="Custom color"
        >
          <input
            type="color"
            value={value}
            aria-label={`Custom ${label.toLowerCase()}`}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
          <PlusIcon className="size-3.5" />
        </label>
        <span className="ml-1 font-mono text-xs text-muted-foreground uppercase">{value}</span>
      </div>
    </Field>
  )
}

export function DesignDialog({
  form,
  onOpenChange,
}: {
  form: FormRow
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [design, setDesign] = React.useState<FormDesign>(() => parseFormDesign(form.design))
  const [error, setError] = React.useState<string | null>(null)
  const [pending, startTransition] = React.useTransition()

  function update<K extends keyof FormDesign>(key: K, value: FormDesign[K]) {
    setDesign((prev) => ({ ...prev, [key]: value }))
  }

  function save() {
    setError(null)
    startTransition(async () => {
      const result = await updateFormDesignAction({ formId: form.id, design })
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      toast.success("Design saved")
      onOpenChange(false)
      router.refresh()
    })
  }

  const accentText = readableOn(design.backgroundColor)
  const buttonText = readableOn(design.accentColor)

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PaletteIcon className="size-4" />
            Design
          </DialogTitle>
          <DialogDescription>
            Customize colors, fonts, buttons and layout. Changes apply to the editor, preview and
            public form.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5">
          {/* Live sample */}
          <div
            className="flex flex-col gap-2 rounded-xl border p-4 transition-colors"
            style={{ backgroundColor: design.backgroundColor, color: design.textColor }}
          >
            <p
              className="text-[15px] font-semibold"
              style={{ fontFamily: FONT_STACKS[design.font] }}
            >
              Sample form title
            </p>
            <p className="text-xs opacity-70" style={{ fontFamily: FONT_STACKS[design.font] }}>
              This is how your design tokens look together.
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span
                className="inline-flex h-7 items-center px-3 text-xs font-semibold"
                style={{
                  backgroundColor: design.accentColor,
                  color: buttonText,
                  borderRadius:
                    design.buttonStyle === "pill" ? 9999 : design.buttonStyle === "square" ? 0 : 8,
                }}
              >
                Submit
              </span>
              <span
                className="text-xs opacity-70"
                style={{ fontFamily: FONT_STACKS[design.font], color: accentText }}
              >
                {fontLabels[design.font]} · {layoutLabels[design.layout]}
              </span>
            </div>
          </div>

          <FieldGroup className="gap-4">
            <ColorField
              label="Accent color"
              value={design.accentColor}
              presets={accentPresets}
              onChange={(value) => update("accentColor", value)}
            />
            <ColorField
              label="Background"
              value={design.backgroundColor}
              presets={backgroundPresets}
              onChange={(value) =>
                setDesign((prev) => {
                  const next = { ...prev, backgroundColor: value }
                  // Flip text to stay readable when the background changes drastically.
                  if (contrastRatio(prev.textColor, value) < 3) next.textColor = readableOn(value)
                  return next
                })
              }
            />
            <ColorField
              label="Text color"
              value={design.textColor}
              presets={textPresets}
              onChange={(value) => update("textColor", value)}
            />
          </FieldGroup>

          <Separator />

          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel>Font</FieldLabel>
              <ToggleGroup
                variant="outline"
                size="sm"
                value={[design.font]}
                onValueChange={(values) => {
                  const first = values[0] as FormFont | undefined
                  if (first) update("font", first)
                }}
                className="flex-wrap"
              >
                {formFonts.map((font) => (
                  <ToggleGroupItem key={font} value={font} aria-label={`Font: ${fontLabels[font]}`}>
                    <span style={{ fontFamily: FONT_STACKS[font] }}>{fontLabels[font]}</span>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Field>

            <Field>
              <FieldLabel>Button style</FieldLabel>
              <ToggleGroup
                variant="outline"
                size="sm"
                value={[design.buttonStyle]}
                onValueChange={(values) => {
                  const first = values[0] as FormButtonStyle | undefined
                  if (first) update("buttonStyle", first)
                }}
                className="flex-wrap"
              >
                {formButtonStyles.map((style) => (
                  <ToggleGroupItem
                    key={style}
                    value={style}
                    aria-label={`Button style: ${buttonStyleLabels[style]}`}
                  >
                    {buttonStyleLabels[style]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Field>

            <Field>
              <FieldLabel>Layout</FieldLabel>
              <ToggleGroup
                variant="outline"
                size="sm"
                value={[design.layout]}
                onValueChange={(values) => {
                  const first = values[0] as FormLayout | undefined
                  if (first) update("layout", first)
                }}
                className="flex-wrap"
              >
                {formLayouts.map((layout) => (
                  <ToggleGroupItem
                    key={layout}
                    value={layout}
                    aria-label={`Layout: ${layoutLabels[layout]}`}
                  >
                    {layoutLabels[layout]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Field>

            <Field>
              <FieldLabel>Cover image height</FieldLabel>
              <ToggleGroup
                variant="outline"
                size="sm"
                value={[design.coverHeight]}
                onValueChange={(values) => {
                  const first = values[0] as CoverHeight | undefined
                  if (first) update("coverHeight", first)
                }}
                className="flex-wrap"
              >
                {(["small", "medium", "large"] as const).map((height) => (
                  <ToggleGroupItem
                    key={height}
                    value={height}
                    aria-label={`Cover height: ${coverHeightLabels[height]}`}
                  >
                    {coverHeightLabels[height]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              {!form.cover_url && (
                <p className="text-xs text-muted-foreground">
                  Upload a cover image to see this setting in action.
                </p>
              )}
            </Field>
          </FieldGroup>

          {error && (
            <p
              role="alert"
              className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            className="sm:mr-auto"
            disabled={pending}
            onClick={() => setDesign({ ...DEFAULT_DESIGN })}
          >
            <RotateCcwIcon data-icon="inline-start" />
            Reset to defaults
          </Button>
          <Button variant="outline" disabled={pending} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={pending} onClick={save}>
            {pending && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
            {pending ? "Saving..." : "Save design"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
