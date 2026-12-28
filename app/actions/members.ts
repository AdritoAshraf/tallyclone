"use server"

import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { z } from "zod"

import { actionError, fail, ok, type ActionResult } from "@/lib/actions"
import { requireSession, WORKSPACE_COOKIE } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { inviteSchema, memberRoleSchema } from "@/lib/validation"
import type { Database } from "@/lib/supabase/database.types"

type InvitationRow = Database["public"]["Tables"]["workspace_invitations"]["Row"]
type MemberRow = Database["public"]["Tables"]["workspace_members"]["Row"]

const idSchema = z.string().uuid("Invalid identifier")

export async function inviteMemberAction(input: {
  email: string
  role: string
}): Promise<ActionResult<InvitationRow>> {
  try {
    const session = await requireSession()
    const parsed = inviteSchema.parse(input)
    if (parsed.email.toLowerCase() === session.email.toLowerCase()) {
      return fail("You can't invite yourself.")
    }
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("workspace_invitations")
      .insert({
        workspace_id: session.workspace.id,
        email: parsed.email.toLowerCase(),
        role: parsed.role,
        invited_by: session.userId,
      })
      .select("*")
      .single()
    if (error) {
      if (error.code === "23505") return fail("There is already a pending invitation for this email.")
      return actionError(error)
    }
    revalidatePath("/members")
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function revokeInvitationAction(input: {
  id: string
}): Promise<ActionResult<undefined>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("workspace_invitations")
      .delete()
      .eq("id", id)
      .select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("Only workspace admins can revoke invitations.")
    revalidatePath("/members")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function resendInvitationAction(input: {
  id: string
}): Promise<ActionResult<InvitationRow>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const supabase = await createClient()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    const { data, error } = await supabase
      .from("workspace_invitations")
      .update({ expires_at: expiresAt })
      .eq("id", id)
      .eq("status", "pending")
      .select("*")
      .single()
    if (error) {
      if (error.code === "PGRST116") return fail("Invitation not found, already handled, or you lack permission.")
      return actionError(error)
    }
    revalidatePath("/members")
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function updateMemberRoleAction(input: {
  memberId: string
  role: string
}): Promise<ActionResult<MemberRow>> {
  try {
    await requireSession()
    const memberId = idSchema.parse(input.memberId)
    const role = memberRoleSchema.parse(input.role)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("workspace_members")
      .update({ role })
      .eq("id", memberId)
      .select("*")
      .single()
    if (error) {
      if (error.code === "PGRST116") return fail("You can't change this member's role.")
      return actionError(error)
    }
    revalidatePath("/members")
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function removeMemberAction(input: {
  memberId: string
}): Promise<ActionResult<undefined>> {
  try {
    const session = await requireSession()
    const memberId = idSchema.parse(input.memberId)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("workspace_members")
      .delete()
      .eq("id", memberId)
      .select("id, user_id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("You don't have permission to remove this member.")
    if (data[0].user_id === session.userId) {
      const cookieStore = await cookies()
      cookieStore.delete(WORKSPACE_COOKIE)
    }
    revalidatePath("/members")
    revalidatePath("/", "layout")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function acceptInvitationAction(input: {
  token: string
}): Promise<ActionResult<{ workspaceId: string }>> {
  try {
    await requireSession()
    const token = idSchema.parse(input.token)
    const supabase = await createClient()
    const { data, error } = await supabase.rpc("accept_workspace_invitation", { p_token: token })
    if (error) return actionError(error)
    if (!data) return fail("Invitation could not be accepted.")

    const cookieStore = await cookies()
    cookieStore.set(WORKSPACE_COOKIE, data, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    })
    revalidatePath("/", "layout")
    return ok({ workspaceId: data })
  } catch (error) {
    return actionError(error)
  }
}
