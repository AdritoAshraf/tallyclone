import { Suspense } from "react"

import { DomainsManager } from "@/components/domains-manager"
import { PageLoading } from "@/components/page-loading"
import { requireSession } from "@/lib/auth"
import { listDomainsWithCounts } from "@/lib/queries"

async function DomainsContent() {
  const session = await requireSession()
  const domains = await listDomainsWithCounts(session.workspace.id)

  return <DomainsManager domains={domains} workspaceName={session.workspace.name} />
}

export default function DomainsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <DomainsContent />
    </Suspense>
  )
}
