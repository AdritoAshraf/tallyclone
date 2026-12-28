import { cache } from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { slugify } from "@/lib/format"
import type { Database } from "@/lib/supabase/database.types"

export const WORKSPACE_COOKIE = "tc_workspace"

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"]
export type WorkspaceRow = Database["public"]["Tables"]["workspaces"]["Row"]
export type WorkspaceRole = Database["public"]["Enums"]["workspace_role"]

export type SessionWorkspace = WorkspaceRow & { role: WorkspaceRole }

export type AppSession = {
  userId: string
  email: string
  profile: ProfileRow
  workspaces: SessionWorkspace[]
  workspace: SessionWorkspace
}

/** Creates a personal workspace for a brand-new user (trigger adds owner membership). */
export async function createDefaultWorkspace(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  name = "My workspace"
): Promise<WorkspaceRow | null> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const suffix = crypto.randomUUID().slice(0, 6)
    const slug = `${slugify(name)}-${suffix}`
    // Insert without RETURNING: the SELECT policy needs the owner membership row,
    // which is created by the AFTER INSERT trigger after RETURNING is evaluated.
    const { error } = await supabase.from("workspaces").insert({ name, slug, owner_id: userId })
    if (!error) {
      const { data } = await supabase.from("workspaces").select("*").eq("slug", slug).maybeSingle()
      if (data) return data
      return null
    }
    if (error.code !== "23505") {
      console.error("Failed to create default workspace", error)
      return null
    }
  }
  return null
}

/**
 * Returns the signed-in user's profile, all of their workspaces and the active
 * workspace (cookie-selected, falling back to the first one). Returns null when
 * there is no authenticated user. Cached per request.
 */
export const getSession = cache(async (): Promise<AppSession | null> => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const email = user.email ?? ""

  // Profile is normally created by the on_auth_user_created trigger; heal if missing.
  let { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle()

  if (!profile) {
    const fallbackName =
      (user.user_metadata?.full_name as string | undefined) ??
      (user.user_metadata?.name as string | undefined) ??
      email.split("@")[0] ??
      ""
    const { data: created } = await supabase
      .from("profiles")
      .insert({ id: user.id, email: email || `${user.id}@users.invalid`, full_name: fallbackName })
      .select("*")
      .single()
    profile = created
  }
  if (!profile) return null

  let { data: memberships } = await supabase
    .from("workspace_members")
    .select("workspace_id, role")
    .eq("user_id", user.id)
    .eq("status", "active")

  if (!memberships || memberships.length === 0) {
    const created = await createDefaultWorkspace(supabase, user.id)
    if (created) memberships = [{ workspace_id: created.id, role: "owner" }]
  }
  if (!memberships || memberships.length === 0) return null

  const ids = memberships.map((m) => m.workspace_id)
  const { data: wsRows } = await supabase
    .from("workspaces")
    .select("*")
    .in("id", ids)
    .order("created_at", { ascending: true })

  const roleById = new Map(memberships.map((m) => [m.workspace_id, m.role]))
  const workspaces: SessionWorkspace[] = (wsRows ?? [])
    .map((ws) => ({ ...ws, role: roleById.get(ws.id) ?? ("viewer" as WorkspaceRole) }))
    .sort((a, b) => (a.created_at < b.created_at ? -1 : 1))

  if (workspaces.length === 0) return null

  const cookieStore = await cookies()
  const selectedId = cookieStore.get(WORKSPACE_COOKIE)?.value
  const workspace = workspaces.find((ws) => ws.id === selectedId) ?? workspaces[0]

  return { userId: user.id, email, profile, workspaces, workspace }
})

/** Same as getSession but redirects to /login when unauthenticated. */
export async function requireSession(): Promise<AppSession> {
  const session = await getSession()
  if (!session) redirect("/login")
  return session
}
