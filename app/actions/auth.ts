"use server"

import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

import { actionError, fail, ok, type ActionResult } from "@/lib/actions"
import { createClient } from "@/lib/supabase/server"
import { signInSchema, signUpSchema } from "@/lib/validation"

async function siteOrigin() {
  const h = await headers()
  const origin = h.get("origin")
  if (origin) return origin
  const host = h.get("host")
  return host ? `http://${host}` : "http://localhost:3000"
}

export async function signInAction(input: {
  email: string
  password: string
}): Promise<ActionResult<undefined>> {
  try {
    const parsed = signInSchema.parse(input)
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword(parsed)
    if (error) {
      return fail(
        error.message === "Invalid login credentials"
          ? "Invalid email or password."
          : error.message === "Email not confirmed"
            ? "Please confirm your email address first. Check your inbox for the confirmation link."
            : error.message
      )
    }
    revalidatePath("/", "layout")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function signUpAction(input: {
  fullName: string
  email: string
  password: string
}): Promise<ActionResult<{ needsConfirmation: boolean }>> {
  try {
    const parsed = signUpSchema.parse(input)
    const supabase = await createClient()
    const origin = await siteOrigin()
    const { data, error } = await supabase.auth.signUp({
      email: parsed.email,
      password: parsed.password,
      options: {
        data: { full_name: parsed.fullName },
        emailRedirectTo: `${origin}/auth/callback`,
      },
    })
    if (error) return fail(error.message)
    const needsConfirmation = !data.session
    if (!needsConfirmation) revalidatePath("/", "layout")
    return ok({ needsConfirmation })
  } catch (error) {
    return actionError(error)
  }
}

export async function signOutAction(): Promise<ActionResult<undefined>> {
  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signOut()
    if (error) return fail(error.message)
    revalidatePath("/", "layout")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}
