import { Suspense } from "react"

import { PageLoading } from "@/components/page-loading"
import { SettingsManager } from "@/components/settings-manager"
import { requireSession } from "@/lib/auth"
import { getCurrentMonthSubmissionsCount, type ProfileRow } from "@/lib/queries"

async function SettingsContent() {
  const session = await requireSession()
  const submissionsThisMonth = await getCurrentMonthSubmissionsCount(session.workspace.id)
  const profile: ProfileRow = session.profile

  return (
    <SettingsManager
      key={`${profile.updated_at}-${session.workspace.updated_at}`}
      profile={profile}
      workspace={session.workspace}
      submissionsThisMonth={submissionsThisMonth}
    />
  )
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <SettingsContent />
    </Suspense>
  )
}
