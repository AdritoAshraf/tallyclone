"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { actionError, fail, ok, type ActionResult } from "@/lib/actions"
import { requireSession } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import type { Database } from "@/lib/supabase/database.types"

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"]

const profileSettingsSchema = z.object({
  fullName: z.string().trim().min(1, "Name is required").max(120, "Name is too long"),
  language: z.string().trim().min(2).max(40),
  notificationNewSubmissions: z.boolean(),
  notificationMentions: z.boolean(),
  notificationWeeklyDigest: z.boolean(),
  notificationProductUpdates: z.boolean(),
})

export async function updateProfileAction(input: {
  fullName: string
  language: string
  notificationNewSubmissions: boolean
  notificationMentions: boolean
  notificationWeeklyDigest: boolean
  notificationProductUpdates: boolean
}): Promise<ActionResult<ProfileRow>> {
  try {
    const session = await requireSession()
    const parsed = profileSettingsSchema.parse(input)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.fullName,
        language: parsed.language,
        notification_new_submissions: parsed.notificationNewSubmissions,
        notification_mentions: parsed.notificationMentions,
        notification_weekly_digest: parsed.notificationWeeklyDigest,
        notification_product_updates: parsed.notificationProductUpdates,
      })
      .eq("id", session.userId)
      .select("*")
      .single()
    if (error) return actionError(error)
    revalidatePath("/", "layout")
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function deleteAccountAction(): Promise<ActionResult<undefined>> {
  try {
    const session = await requireSession()
    const admin = createAdminClient()
    const { error } = await admin.auth.admin.deleteUser(session.userId)
    if (error) return fail(error.message)

    const supabase = await createClient()
    await supabase.auth.signOut()
    revalidatePath("/", "layout")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}
