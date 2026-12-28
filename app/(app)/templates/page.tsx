import { Suspense } from "react"
import Link from "next/link"
import { PlusIcon } from "lucide-react"

import { PageLoading } from "@/components/page-loading"
import { PageShell } from "@/components/page-shell"
import { TemplateGallery } from "@/components/template-gallery"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { listTemplates } from "@/lib/queries"

async function TemplatesContent() {
  const templates = await listTemplates()

  return (
    <PageShell
      title="Templates"
      description="Start from a template built by our team and make it yours in minutes. Every template is fully editable."
      actions={
        <Button variant="outline" size="lg" nativeButton={false} render={<Link href="/forms/new" />}>
          <PlusIcon data-icon="inline-start" />
          Start from scratch
        </Button>
      }
    >
      <Card className="border-dashed bg-muted/30">
        <CardHeader className="gap-1">
          <CardTitle className="text-base">Need something unique?</CardTitle>
          <CardDescription>
            Start with a blank form and add blocks as you type. Or browse the{" "}
            <Link href="/help/how-to-guides" className="font-medium text-primary hover:underline">
              how-to guides
            </Link>{" "}
            to get the most out of every block.
          </CardDescription>
        </CardHeader>
      </Card>

      <TemplateGallery templates={templates} />
    </PageShell>
  )
}

export default function TemplatesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <TemplatesContent />
    </Suspense>
  )
}
