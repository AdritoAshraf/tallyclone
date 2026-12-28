import type { ReactNode } from "react"

import {
  COVER_HEIGHT_PX,
  designSurfaceStyle,
  parseFormDesign,
  type FormDesign,
} from "@/lib/form-design"
import type { FormRow } from "@/lib/queries"
import { cn } from "@/lib/utils"

/** Inner colored/white content column plus cover image, driven by the form's design. */
export function FormSurface({
  form,
  children,
  className,
}: {
  form: Pick<FormRow, "design" | "cover_url">
  children: ReactNode
  className?: string
}) {
  const design = parseFormDesign(form.design)
  const isCard = design.layout === "card"
  const centered = design.layout === "centered"
  const cover = form.cover_url || null
  const coverPx = COVER_HEIGHT_PX[design.coverHeight]

  return (
    <div
      className={cn(
        "mx-auto w-full",
        isCard ? "max-w-[760px]" : "max-w-[680px]",
        centered && "text-center",
        className
      )}
    >
      {isCard ? (
        <div
          style={designSurfaceStyle(design)}
          className="overflow-hidden rounded-2xl border border-black/5 bg-background text-foreground shadow-xl"
        >
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element -- user-uploaded storage asset
            <img
              src={cover}
              alt="Form cover"
              style={{ height: coverPx }}
              className="w-full object-cover"
            />
          )}
          <div className="px-6 py-8 sm:px-10 sm:py-10">{children}</div>
        </div>
      ) : (
        <>
          {cover && (
            <div className="mb-8 overflow-hidden rounded-xl border border-foreground/10 bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- user-uploaded storage asset */}
              <img
                src={cover}
                alt="Form cover"
                style={{ height: coverPx }}
                className="w-full object-cover"
              />
            </div>
          )}
          {children}
        </>
      )}
    </div>
  )
}

export function FormLogo({ url, className }: { url: string | null; className?: string }) {
  if (!url) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element -- user-uploaded storage asset
    <img
      src={url}
      alt="Form logo"
      className={cn("mb-5 inline-block h-14 w-auto max-w-[220px] rounded-md object-contain", className)}
    />
  )
}

/** Shared class list for the submit button, honoring the design's button style. */
export function submitButtonClass(design: FormDesign, className?: string) {
  return cn(
    "h-11 px-5 text-[16px] font-semibold",
    design.buttonStyle === "pill"
      ? "rounded-full"
      : design.buttonStyle === "square"
        ? "rounded-none"
        : "rounded-md",
    className
  )
}
