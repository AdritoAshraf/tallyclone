"use server"

import { actionError, ok, type ActionResult } from "@/lib/actions"
import { getSession } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { contactSchema } from "@/lib/validation"

export async function sendContactMessageAction(input: {
  name: string
  email: string
  topic: string
  message: string
}): Promise<ActionResult<undefined>> {
  try {
    const parsed = contactSchema.parse(input)
    const session = await getSession()
    const supabase = await createClient()
    const { error } = await supabase.from("contact_messages").insert({
      user_id: session?.userId ?? null,
      name: parsed.name,
      email: parsed.email,
      topic: parsed.topic,
      message: parsed.message,
    })
    if (error) return actionError(error)
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}
