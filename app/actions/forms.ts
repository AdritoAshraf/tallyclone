"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { actionError, fail, ok, type ActionResult } from "@/lib/actions"
import { requireSession } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { starterBlocksForTemplate } from "@/lib/template-blocks"
import type { Database } from "@/lib/supabase/database.types"
import { formDescriptionSchema, formNameSchema, redirectUrlSchema } from "@/lib/validation"

type FormRow = Database["public"]["Tables"]["forms"]["Row"]
type FormUpdate = Database["public"]["Tables"]["forms"]["Update"]
type BlockInsert = Database["public"]["Tables"]["form_blocks"]["Insert"]

function revalidateFormPaths(id?: string) {
  revalidatePath("/")
  revalidatePath("/workspace")
  revalidatePath("/trash")
  revalidatePath("/search")
  if (id) revalidatePath(`/forms/${id}`)
}

const idSchema = z.string().uuid("Invalid identifier")

export async function createFormAction(input?: {
  name?: string
}): Promise<ActionResult<FormRow>> {
  try {
    const session = await requireSession()
    const name = formNameSchema.parse(input?.name?.trim() || "Untitled")
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("forms")
      .insert({
        workspace_id: session.workspace.id,
        owner_id: session.userId,
        name,
      })
      .select("*")
      .single()
    if (error) return actionError(error)
    revalidateFormPaths(data.id)
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function createFormFromTemplateAction(input: {
  slug: string
}): Promise<ActionResult<FormRow>> {
  try {
    const session = await requireSession()
    const slug = z.string().trim().min(1).parse(input.slug)
    const supabase = await createClient()
    const { data: template, error: tplError } = await supabase
      .from("templates")
      .select("*")
      .eq("slug", slug)
      .maybeSingle()
    if (tplError) return actionError(tplError)
    if (!template) return fail("Template not found.")

    const { data: form, error: formError } = await supabase
      .from("forms")
      .insert({
        workspace_id: session.workspace.id,
        owner_id: session.userId,
        name: template.title,
        description: template.description || null,
        status: "draft",
      })
      .select("*")
      .single()
    if (formError) return actionError(formError)

    const drafts = starterBlocksForTemplate({ slug: template.slug, category: template.category })
    const rows: BlockInsert[] = drafts.map((draft, index) => ({
      form_id: form.id,
      type: draft.type,
      title: draft.title,
      description: draft.description ?? null,
      placeholder: draft.placeholder ?? null,
      required: draft.required ?? false,
      position: index,
      options: draft.options ?? [],
      config: (draft.config ?? {}) as BlockInsert["config"],
    }))
    if (rows.length > 0) {
      const { error: blocksError } = await supabase.from("form_blocks").insert(rows)
      if (blocksError) return actionError(blocksError)
    }

    // Best-effort usage counter bump.
    await supabase
      .from("templates")
      .update({ uses_count: template.uses_count + 1 })
      .eq("id", template.id)

    revalidateFormPaths(form.id)
    return ok(form)
  } catch (error) {
    return actionError(error)
  }
}

export async function updateFormAction(input: {
  id: string
  name?: string
  description?: string | null
  redirectUrl?: string | null
  notifyOnSubmission?: boolean
  customDomainId?: string | null
}): Promise<ActionResult<FormRow>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const patch: FormUpdate = {}
    if (input.name !== undefined) patch.name = formNameSchema.parse(input.name)
    if (input.description !== undefined)
      patch.description = formDescriptionSchema.parse(input.description ?? "")
    if (input.redirectUrl !== undefined)
      patch.redirect_url = redirectUrlSchema.parse(input.redirectUrl ?? "")
    if (input.notifyOnSubmission !== undefined)
      patch.notify_on_submission = Boolean(input.notifyOnSubmission)
    if (input.customDomainId !== undefined) {
      patch.custom_domain_id = input.customDomainId ? idSchema.parse(input.customDomainId) : null
    }
    if (Object.keys(patch).length === 0) return fail("Nothing to update.")

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("forms")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single()
    if (error) return actionError(error)
    revalidateFormPaths(id)
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function setFormStatusAction(input: {
  id: string
  status: "draft" | "published" | "closed"
}): Promise<ActionResult<FormRow>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const status = z.enum(["draft", "published", "closed"]).parse(input.status)
    const supabase = await createClient()

    const { data: existing, error: readError } = await supabase
      .from("forms")
      .select("id, published_at, deleted_at")
      .eq("id", id)
      .maybeSingle()
    if (readError) return actionError(readError)
    if (!existing) return fail("Form not found or you don't have access to it.")
    if (existing.deleted_at) return fail("Restore this form from Trash before publishing it.")

    const patch: FormUpdate = { status }
    if (status === "published" && !existing.published_at) patch.published_at = new Date().toISOString()

    const { data, error } = await supabase
      .from("forms")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single()
    if (error) return actionError(error)
    revalidateFormPaths(id)
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function duplicateFormAction(input: {
  id: string
}): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await requireSession()
    const id = idSchema.parse(input.id)
    const supabase = await createClient()

    const { data: original, error: readError } = await supabase
      .from("forms")
      .select("*")
      .eq("id", id)
      .maybeSingle()
    if (readError) return actionError(readError)
    if (!original) return fail("Form not found or you don't have access to it.")

    const copyName = `${original.name} (copy)`.slice(0, 200)
    const { data: copy, error: insertError } = await supabase
      .from("forms")
      .insert({
        workspace_id: original.workspace_id,
        owner_id: session.userId,
        name: copyName,
        description: original.description,
        status: "draft",
        redirect_url: original.redirect_url,
        notify_on_submission: original.notify_on_submission,
      })
      .select("*")
      .single()
    if (insertError) return actionError(insertError)

    const { data: blocks } = await supabase
      .from("form_blocks")
      .select("*")
      .eq("form_id", id)
      .order("position", { ascending: true })

    if (blocks && blocks.length > 0) {
      const rows: BlockInsert[] = blocks.map((block) => ({
        form_id: copy.id,
        type: block.type,
        title: block.title,
        description: block.description,
        placeholder: block.placeholder,
        required: block.required,
        position: block.position,
        options: block.options,
        config: block.config,
      }))
      const { error: blocksError } = await supabase.from("form_blocks").insert(rows)
      if (blocksError) return actionError(blocksError)
    }

    revalidateFormPaths(copy.id)
    return ok({ id: copy.id })
  } catch (error) {
    return actionError(error)
  }
}

export async function trashFormAction(input: {
  id: string
}): Promise<ActionResult<undefined>> {
  try {
    const session = await requireSession()
    const id = idSchema.parse(input.id)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("forms")
      .update({ deleted_at: new Date().toISOString(), deleted_by: session.userId })
      .eq("id", id)
      .is("deleted_at", null)
      .select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("Form not found, already in trash, or you don't have permission.")
    revalidateFormPaths(id)
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function restoreFormAction(input: {
  id: string
}): Promise<ActionResult<undefined>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("forms")
      .update({ deleted_at: null, deleted_by: null })
      .eq("id", id)
      .not("deleted_at", "is", null)
      .select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("Form not found or you don't have permission.")
    revalidateFormPaths(id)
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function deleteFormForeverAction(input: {
  id: string
}): Promise<ActionResult<undefined>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const supabase = await createClient()
    const { data, error } = await supabase.from("forms").delete().eq("id", id).select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("Only workspace admins can permanently delete forms.")
    revalidateFormPaths(id)
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function emptyTrashAction(): Promise<ActionResult<{ deleted: number }>> {
  try {
    const session = await requireSession()
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("forms")
      .delete()
      .eq("workspace_id", session.workspace.id)
      .not("deleted_at", "is", null)
      .select("id")
    if (error) return actionError(error)
    const deleted = data?.length ?? 0
    revalidateFormPaths()
    return ok({ deleted })
  } catch (error) {
    return actionError(error)
  }
}
