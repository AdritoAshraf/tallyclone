import { Suspense } from "react"

import { InviteAccept, type InviteView } from "@/components/invite-accept"
import { PageLoading } from "@/components/page-loading"
import { createClient } from "@/lib/supabase/server"

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function InviteRoute({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const valid = UUID_RE.test(token)
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    const view: InviteView = { state: "signed-out", token, invalid: !valid }
    return <InviteAccept view={view} />
  }

  type InvitationInfo = Extract<InviteView, { state: "signed-in" }>["invitation"]
  let invitation: InvitationInfo = null

  if (valid) {
    const { data } = await supabase
      .from("workspace_invitations")
      .select("email, role, expires_at, created_at")
      .eq("token", token)
      .eq("status", "pending")
      .maybeSingle()
    invitation = data ?? null
  }

  const view: InviteView = {
    state: "signed-in",
    token,
    email: user.email ?? "",
    invitation,
  }
  return <InviteAccept view={view} />
}

export default function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <InviteRoute params={params} />
    </Suspense>
  )
}
