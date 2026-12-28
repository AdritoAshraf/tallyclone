"use server"

import { resolveCname } from "node:dns/promises"
import { revalidatePath } from "next/cache"
import { z } from "zod"

import { actionError, fail, ok, type ActionResult } from "@/lib/actions"
import { requireSession } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { domainSchema } from "@/lib/validation"
import type { Database } from "@/lib/supabase/database.types"

type DomainRow = Database["public"]["Tables"]["domains"]["Row"]

const idSchema = z.string().uuid("Invalid identifier")
const CNAME_TARGET = "cname.tally.so"

export async function addDomainAction(input: {
  domain: string
}): Promise<ActionResult<DomainRow>> {
  try {
    const session = await requireSession()
    const domain = domainSchema.parse(input.domain)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("domains")
      .insert({ workspace_id: session.workspace.id, domain })
      .select("*")
      .single()
    if (error) {
      if (error.code === "23505") return fail("That domain is already connected to a workspace.")
      return actionError(error)
    }
    revalidatePath("/domains")
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function removeDomainAction(input: {
  id: string
}): Promise<ActionResult<undefined>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const supabase = await createClient()
    const { data, error } = await supabase.from("domains").delete().eq("id", id).select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("Only workspace admins can remove domains.")
    revalidatePath("/domains")
    revalidatePath("/forms")
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function verifyDomainAction(input: {
  id: string
}): Promise<ActionResult<{ verified: boolean }>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const supabase = await createClient()
    const { data: domain, error: readError } = await supabase
      .from("domains")
      .select("*")
      .eq("id", id)
      .maybeSingle()
    if (readError) return actionError(readError)
    if (!domain) return fail("Domain not found or you don't have access to it.")
    if (domain.status === "active") return ok({ verified: true })

    let found = false
    try {
      const records = await resolveCname(domain.domain)
      found = records.some((record) => record.toLowerCase().replace(/\.$/, "") === CNAME_TARGET)
    } catch {
      found = false
    }

    if (!found) {
      return fail(
        `We couldn't find a CNAME record for ${domain.domain} pointing to ${CNAME_TARGET} yet. DNS changes can take a few minutes or up to 48 hours.`
      )
    }

    const { error } = await supabase
      .from("domains")
      .update({
        status: "active",
        ssl_status: "issued",
        verified_at: new Date().toISOString(),
      })
      .eq("id", id)
    if (error) return actionError(error)
    revalidatePath("/domains")
    return ok({ verified: true })
  } catch (error) {
    return actionError(error)
  }
}
