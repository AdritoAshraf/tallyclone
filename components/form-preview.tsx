import { ArrowRightIcon } from "lucide-react"

import { FormLogo, FormSurface, submitButtonClass } from "@/components/form-theme"
import { FormBlocksPreview } from "@/components/public-form"
import { Button } from "@/components/ui/button"
import { designThemeStyle, parseFormDesign } from "@/lib/form-design"
import type { FormBlockRow, FormRow } from "@/lib/queries"

/** Read-only rendition of the public form, using the form's saved logo, cover and design. */
export function FormPreview({ form, blocks }: { form: FormRow; blocks: FormBlockRow[] }) {
  const design = parseFormDesign(form.design)
  return (
    <div
      style={designThemeStyle(design)}
      className="min-h-[540px] bg-background px-5 py-10 text-foreground sm:px-8 sm:py-14"
    >
      <FormSurface form={form}>
        <FormLogo url={form.logo_url} />
        <h1 className="text-[32px] leading-tight font-bold tracking-tight sm:text-[38px]">
          {form.name || "Untitled form"}
        </h1>
        {form.description && (
          <p className="mt-3 text-[17px] leading-7 whitespace-pre-wrap text-foreground/80">
            {form.description}
          </p>
        )}
        <FormBlocksPreview blocks={blocks} />
        {blocks.length > 0 && (
          <div inert className="mt-8">
            <Button type="button" size="lg" className={submitButtonClass(design)}>
              Submit
              <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
        )}
      </FormSurface>
    </div>
  )
}
