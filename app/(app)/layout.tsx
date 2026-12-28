import { Suspense } from "react"

import { AppSidebar, MobileNav, type SidebarSession } from "@/components/app-sidebar"
import { HelpButton } from "@/components/help-button"
import { PageLoading, SidebarSkeleton } from "@/components/page-loading"
import { requireSession } from "@/lib/auth"
import { initialsOf } from "@/lib/format"

async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await requireSession()
  const displayName = session.profile.full_name || session.email.split("@")[0]
  const sidebarSession: SidebarSession = {
    userId: session.userId,
    name: displayName,
    email: session.email,
    initials: initialsOf(displayName),
    workspaceId: session.workspace.id,
    workspaces: session.workspaces.map((ws) => ({ id: ws.id, name: ws.name, role: ws.role })),
  }

  return (
    <>
      <AppSidebar session={sidebarSession} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileNav session={sidebarSession} />
        <Suspense fallback={<PageLoading />}>{children}</Suspense>
        <HelpButton />
      </div>
    </>
  )
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      <Suspense
        fallback={
          <>
            <SidebarSkeleton />
            <div className="flex min-w-0 flex-1 flex-col">
              <PageLoading />
            </div>
          </>
        }
      >
        <AppShell>{children}</AppShell>
      </Suspense>
    </div>
  )
}
