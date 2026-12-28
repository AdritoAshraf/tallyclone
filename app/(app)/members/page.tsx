import { Suspense } from "react"

import { MembersManager } from "@/components/members-manager"
import { PageLoading } from "@/components/page-loading"
import { requireSession } from "@/lib/auth"
import { getMembersPageData } from "@/lib/queries"

async function MembersContent() {
  const session = await requireSession()
  const { members, invitations } = await getMembersPageData(session.workspace.id)

  return (
    <MembersManager
      members={members}
      invitations={invitations}
      workspaceName={session.workspace.name}
      currentUserId={session.userId}
      currentRole={session.workspace.role}
    />
  )
}

export default function MembersPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <MembersContent />
    </Suspense>
  )
}
