"use server"

import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"

import { actionError, fail, ok, type ActionResult } from "@/lib/actions"
import { createDefaultWorkspace, requireSession, WORKSPACE_COOKIE } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { workspaceNameSchema } from "@/lib/validation"

export async function createWorkspaceAction(input: {
  name: string
}): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await requireSession()
    const name = workspaceNameSchema.parse(input.name)
    const supabase = await createClient()
    const created = await createDefaultWorkspace(supabase, session.userId, name)
    if (!created) return fail("Could not create the workspace. Please try another name.")

    const cookieStore = await cookies()
    cookieStore.set(WORKSPACE_COOKIE, created.id, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    })
    revalidatePath("/", "layout")
    return ok({ id: created.id })
  } catch (error) {
    return actionError(error)
  }
}

export async function switchWorkspaceAction(input: {
  workspaceId: string
}): Promise<ActionResult<undefined>> {
  try {
    const session = await requireSession()
    const target = session.workspaces.find((ws) => ws.id === input.workspaceId)
    if (!target) return fail("You don't have access to that workspace.")

    const cookieStore = await cookies()
    cookieStore.set(WORKSPACE_COOKIE, target.id, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    })
    revalidatePath("/", "layout")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function updateWorkspaceAction(input: {
  name?: string
  showBranding?: boolean
}): Promise<ActionResult<undefined>> {
  try {
    const session = await requireSession()
    const supabase = await createClient()
    const patch: { name?: string; show_branding?: boolean } = {}
    if (input.name !== undefined) patch.name = workspaceNameSchema.parse(input.name)
    if (input.showBranding !== undefined) patch.show_branding = input.showBranding
    if (Object.keys(patch).length === 0) return ok(undefined)

    const { data, error } = await supabase
      .from("workspaces")
      .update(patch)
      .eq("id", session.workspace.id)
      .select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("You don't have permission to update this workspace.")

    revalidatePath("/", "layout")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function setPlanAction(input: {
  plan: "free" | "pro"
}): Promise<ActionResult<undefined>> {
  try {
    const session = await requireSession()
    if (input.plan !== "free" && input.plan !== "pro") return fail("Invalid plan.")
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("workspaces")
      .update({ plan: input.plan })
      .eq("id", session.workspace.id)
      .select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("Only workspace admins can change the plan.")
    revalidatePath("/", "layout")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}
