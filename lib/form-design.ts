import type { CSSProperties } from "react"
import { z } from "zod"

export const formFonts = ["default", "serif", "mono", "rounded"] as const
export const formButtonStyles = ["rounded", "pill", "square"] as const
export const formLayouts = ["left", "centered", "card"] as const
export const coverHeights = ["small", "medium", "large"] as const

export type FormFont = (typeof formFonts)[number]
export type FormButtonStyle = (typeof formButtonStyles)[number]
export type FormLayout = (typeof formLayouts)[number]
export type CoverHeight = (typeof coverHeights)[number]

export type FormDesign = {
  accentColor: string
  backgroundColor: string
  textColor: string
  font: FormFont
  buttonStyle: FormButtonStyle
  layout: FormLayout
  coverHeight: CoverHeight
}

export const DEFAULT_DESIGN: FormDesign = {
  accentColor: "#1a6fe0",
  backgroundColor: "#ffffff",
  textColor: "#1f1f1f",
  font: "default",
  buttonStyle: "rounded",
  layout: "left",
  coverHeight: "medium",
}

const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Colors must be 6-digit hex values")

export const formDesignInputSchema = z.object({
  accentColor: hexColorSchema,
  backgroundColor: hexColorSchema,
  textColor: hexColorSchema,
  font: z.enum(formFonts),
  buttonStyle: z.enum(formButtonStyles),
  layout: z.enum(formLayouts),
  coverHeight: z.enum(coverHeights),
})

/** Turns the stored jsonb into a complete, valid design (falls back per-field). */
export function parseFormDesign(value: unknown): FormDesign {
  const parsed = formDesignInputSchema.safeParse(value)
  if (parsed.success) return parsed.data
  const partial = formDesignInputSchema.partial().safeParse(value)
  if (!partial.success) return { ...DEFAULT_DESIGN }
  return { ...DEFAULT_DESIGN, ...partial.data }
}

export const FONT_STACKS: Record<FormFont, string> = {
  default: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  serif: 'ui-serif, Georgia, Cambria, "Times New Roman", serif',
  mono: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace",
  rounded: '"SF Pro Rounded", ui-rounded, "Segoe UI", system-ui, sans-serif',
}

export const COVER_HEIGHT_PX: Record<CoverHeight, number> = {
  small: 150,
  medium: 230,
  large: 320,
}

export const BUTTON_RADIUS_PX: Record<FormButtonStyle, number> = {
  rounded: 8,
  pill: 9999,
  square: 0,
}

export const fontLabels: Record<FormFont, string> = {
  default: "Sans",
  serif: "Serif",
  mono: "Mono",
  rounded: "Rounded",
}

export const buttonStyleLabels: Record<FormButtonStyle, string> = {
  rounded: "Rounded",
  pill: "Pill",
  square: "Square",
}

export const layoutLabels: Record<FormLayout, string> = {
  left: "Left aligned",
  centered: "Centered",
  card: "Card",
}

export const coverHeightLabels: Record<CoverHeight, string> = {
  small: "Small",
  medium: "Medium",
  large: "Large",
}

export const accentPresets = [
  { name: "Tally Blue", value: "#1a6fe0" },
  { name: "Violet", value: "#7c5cfc" },
  { name: "Magenta", value: "#d6409f" },
  { name: "Emerald", value: "#0f9f6e" },
  { name: "Amber", value: "#d97706" },
  { name: "Crimson", value: "#dc2626" },
  { name: "Slate", value: "#334155" },
]

export const backgroundPresets = [
  { name: "White", value: "#ffffff" },
  { name: "Snow", value: "#f8fafc" },
  { name: "Cream", value: "#faf5ec" },
  { name: "Mint", value: "#f0fdf4" },
  { name: "Blush", value: "#fdf2f8" },
  { name: "Sky", value: "#eff6ff" },
  { name: "Ink", value: "#0f172a" },
  { name: "Graphite", value: "#1e293b" },
]

export const textPresets = [
  { name: "Charcoal", value: "#1f1f1f" },
  { name: "Slate", value: "#334155" },
  { name: "White", value: "#ffffff" },
]

// ---------------------------------------------------------------------------
// Color utilities
// ---------------------------------------------------------------------------
function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "")
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ]
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0")
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

/** Mixes `amount` (0..1) of `color` into `base`. */
export function mixHex(base: string, color: string, amount: number): string {
  const [br, bg, bb] = hexToRgb(base)
  const [cr, cg, cb] = hexToRgb(color)
  return rgbToHex(
    br + (cr - br) * amount,
    bg + (cg - bg) * amount,
    bb + (cb - bb) * amount
  )
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const s = channel / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Returns a readable foreground color (#ffffff or #111111) for the given background. */
export function readableOn(background: string): string {
  return contrastRatio("#ffffff", background) >= contrastRatio("#111111", background)
    ? "#ffffff"
    : "#111111"
}

// ---------------------------------------------------------------------------
// Theme tokens -> CSS variables used by Tailwind utilities
// ---------------------------------------------------------------------------
function tokens(base: string, text: string, accent: string): CSSProperties {
  return {
    "--background": base,
    "--foreground": text,
    "--card": base,
    "--card-foreground": text,
    "--popover": base,
    "--popover-foreground": text,
    "--primary": accent,
    "--primary-foreground": readableOn(accent),
    "--ring": accent,
    "--secondary": mixHex(base, text, 0.06),
    "--secondary-foreground": text,
    "--muted": mixHex(base, text, 0.07),
    "--muted-foreground": mixHex(base, text, 0.62),
    "--accent": mixHex(base, text, 0.07),
    "--accent-foreground": text,
    "--border": mixHex(base, text, 0.16),
    "--input": mixHex(base, text, 0.22),
  } as CSSProperties
}

/** CSS variable overrides for the form page (background + text + accent). */
export function designPageStyle(design: FormDesign): CSSProperties {
  return tokens(design.backgroundColor, design.textColor, design.accentColor)
}

/** CSS variable overrides for the white card surface in the "card" layout. */
export function designSurfaceStyle(design: FormDesign): CSSProperties {
  return tokens("#ffffff", "#1f1f1f", design.accentColor)
}

export function designFontStyle(design: FormDesign): CSSProperties {
  return { fontFamily: FONT_STACKS[design.font] }
}

/** The complete set of inline styles that themes a form page. */
export function designThemeStyle(design: FormDesign): CSSProperties {
  return { ...designPageStyle(design), ...designFontStyle(design) }
}

export function buttonRadiusStyle(design: FormDesign): CSSProperties {
  return { borderRadius: BUTTON_RADIUS_PX[design.buttonStyle] }
}

// ---------------------------------------------------------------------------
// Asset rules (shared by the client dialogs and the server actions)
// ---------------------------------------------------------------------------
export const FORM_ASSET_BUCKET = "form-assets"

export const ALLOWED_ASSET_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
}

export const ASSET_LIMITS = {
  logo: { maxBytes: 2 * 1024 * 1024, maxLabel: "2 MB" },
  cover: { maxBytes: 5 * 1024 * 1024, maxLabel: "5 MB" },
} as const

export type FormAssetKind = keyof typeof ASSET_LIMITS

export function validateAssetFile(kind: FormAssetKind, file: { type: string; size: number }): string | null {
  if (!ALLOWED_ASSET_TYPES[file.type]) {
    return "Please choose a PNG, JPG, WebP or GIF image."
  }
  const limit = ASSET_LIMITS[kind]
  if (file.size <= 0) return "That file looks empty. Please choose another image."
  if (file.size > limit.maxBytes) {
    return `Image must be ${limit.maxLabel} or smaller.`
  }
  return null
}

/** Extracts the object path inside the form-assets bucket from a public URL. */
export function assetPathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null
  const marker = `/storage/v1/object/public/${FORM_ASSET_BUCKET}/`
  const index = url.indexOf(marker)
  if (index === -1) return null
  try {
    return decodeURIComponent(url.slice(index + marker.length).split("?")[0])
  } catch {
    return null
  }
}
