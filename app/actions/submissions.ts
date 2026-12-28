"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { actionError, ok, type ActionResult } from "@/lib/actions"
import { requireSession } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

const idSchema = z.string().uuid("Invalid identifier")

export async function deleteSubmissionAction(input: {
  id: string
  formId: string
}): Promise<ActionResult<undefined>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const formId = idSchema.parse(input.formId)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("submissions")
      .delete()
      .eq("id", id)
      .eq("form_id", formId)
      .select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) {
      return { ok: false, error: "Submission not found or you don't have permission to delete it." }
    }
    revalidatePath(`/forms/${formId}`)
    revalidatePath("/workspace")
    revalidatePath("/")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}
