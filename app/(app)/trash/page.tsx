import { Suspense } from "react"
import { InfoIcon } from "lucide-react"

import { PageLoading } from "@/components/page-loading"
import { PageShell } from "@/components/page-shell"
import { EmptyTrashButton, TrashList } from "@/components/trash-list"
import { Card, CardContent } from "@/components/ui/card"
import { requireSession } from "@/lib/auth"
import { listTrashedForms } from "@/lib/queries"

async function TrashContent() {
  const session = await requireSession()
  const items = await listTrashedForms(session.workspace.id)

  return (
    <PageShell
      title="Trash"
      description="Forms in trash are kept for 30 days so you can restore them if you change your mind. After that they are permanently deleted."
      actions={<EmptyTrashButton count={items.length} />}
    >
      <Card className="border-dashed bg-muted/30 py-4">
        <CardContent className="flex items-start gap-3 px-4">
          <InfoIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <p className="text-sm leading-6 text-muted-foreground">
            Restoring a form brings back its blocks, settings and submissions. Shared links start
            working again as soon as it is restored.
          </p>
        </CardContent>
      </Card>

      <TrashList items={items} />
    </PageShell>
  )
}

export default function TrashPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <TrashContent />
    </Suspense>
  )
}
