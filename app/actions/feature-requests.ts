"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { actionError, fail, ok, type ActionResult } from "@/lib/actions"
import { requireSession } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { commentSchema, featureRequestSchema } from "@/lib/validation"
import type { Database } from "@/lib/supabase/database.types"

type RequestRow = Database["public"]["Tables"]["feature_requests"]["Row"]
type CommentRow = Database["public"]["Tables"]["feature_request_comments"]["Row"]

const idSchema = z.string().uuid("Invalid identifier")

export async function createFeatureRequestAction(input: {
  title: string
  category: string
  description: string
}): Promise<ActionResult<RequestRow>> {
  try {
    const session = await requireSession()
    const parsed = featureRequestSchema.parse(input)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("feature_requests")
      .insert({
        author_id: session.userId,
        title: parsed.title,
        category: parsed.category,
        description: parsed.description,
      })
      .select("*")
      .single()
    if (error) return actionError(error)
    revalidatePath("/feature-requests")
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function toggleVoteAction(input: {
  requestId: string
}): Promise<ActionResult<{ voted: boolean }>> {
  try {
    const session = await requireSession()
    const requestId = idSchema.parse(input.requestId)
    const supabase = await createClient()

    const { data: existing, error: readError } = await supabase
      .from("feature_request_votes")
      .select("request_id")
      .eq("request_id", requestId)
      .eq("user_id", session.userId)
      .maybeSingle()
    if (readError) return actionError(readError)

    if (existing) {
      const { error } = await supabase
        .from("feature_request_votes")
        .delete()
        .eq("request_id", requestId)
        .eq("user_id", session.userId)
      if (error) return actionError(error)
      revalidatePath("/feature-requests")
      return ok({ voted: false })
    }

    const { error } = await supabase
      .from("feature_request_votes")
      .insert({ request_id: requestId, user_id: session.userId })
    if (error) return actionError(error)
    revalidatePath("/feature-requests")
    return ok({ voted: true })
  } catch (error) {
    return actionError(error)
  }
}

export async function addCommentAction(input: {
  requestId: string
  body: string
}): Promise<ActionResult<CommentRow>> {
  try {
    const session = await requireSession()
    const requestId = idSchema.parse(input.requestId)
    const body = commentSchema.parse(input.body)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("feature_request_comments")
      .insert({ request_id: requestId, author_id: session.userId, body })
      .select("*")
      .single()
    if (error) return actionError(error)
    revalidatePath("/feature-requests")
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function deleteCommentAction(input: {
  id: string
}): Promise<ActionResult<undefined>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("feature_request_comments")
      .delete()
      .eq("id", id)
      .select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("You can only delete your own comments.")
    revalidatePath("/feature-requests")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function deleteFeatureRequestAction(input: {
  id: string
}): Promise<ActionResult<undefined>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("feature_requests")
      .delete()
      .eq("id", id)
      .select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("You can only delete your own requests.")
    revalidatePath("/feature-requests")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}
