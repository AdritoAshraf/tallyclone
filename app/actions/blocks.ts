"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { actionError, fail, ok, type ActionResult } from "@/lib/actions"
import { requireSession } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { blockTypeSchema } from "@/lib/validation"
import type { Database } from "@/lib/supabase/database.types"

type BlockRow = Database["public"]["Tables"]["form_blocks"]["Row"]
type BlockUpdate = Database["public"]["Tables"]["form_blocks"]["Update"]
type BlockType = Database["public"]["Enums"]["block_type"]

const idSchema = z.string().uuid("Invalid identifier")

const defaultTitles: Record<BlockType, string> = {
  short_answer: "Short answer",
  long_text: "Long text",
  email: "Email",
  number: "Number",
  phone: "Phone",
  url: "Website",
  date: "Date",
  date_range: "Date range",
  multiple_choice: "Multiple choice",
  checkboxes: "Checkboxes",
  dropdown: "Dropdown",
  rating: "Rating",
  file_upload: "File upload",
  hidden_field: "Hidden field",
  calculator: "Calculator",
  statement: "Statement",
}

const optionSchema = z.array(
  z.object({
    id: z.string().min(1).max(60),
    label: z.string().trim().max(200),
  })
)

const updateBlockSchema = z.object({
  id: idSchema,
  formId: idSchema,
  title: z.string().trim().max(300, "Title is too long (max 300 characters)").optional(),
  description: z.string().max(5000).nullable().optional(),
  placeholder: z.string().max(300).nullable().optional(),
  required: z.boolean().optional(),
  type: blockTypeSchema.optional(),
  options: optionSchema.optional(),
  config: z.record(z.string(), z.unknown()).optional(),
})

function revalidateForm(id: string) {
  revalidatePath(`/forms/${id}`)
  revalidatePath("/workspace")
  revalidatePath("/")
}

export async function createBlockAction(input: {
  formId: string
  type: BlockType
  title?: string
  position?: number
}): Promise<ActionResult<BlockRow>> {
  try {
    await requireSession()
    const formId = idSchema.parse(input.formId)
    const type = blockTypeSchema.parse(input.type)
    const supabase = await createClient()

    let position = input.position
    if (position === undefined) {
      const { data: last, error: lastError } = await supabase
        .from("form_blocks")
        .select("position")
        .eq("form_id", formId)
        .order("position", { ascending: false })
        .limit(1)
        .maybeSingle()
      if (lastError) return actionError(lastError)
      position = last ? last.position + 1 : 0
    }

    const title = (input.title ?? defaultTitles[type]).slice(0, 300)
    const defaultOptions = ["multiple_choice", "checkboxes", "dropdown"].includes(type)
      ? [
          { id: "opt-1", label: "Option 1" },
          { id: "opt-2", label: "Option 2" },
        ]
      : []
    const { data, error } = await supabase
      .from("form_blocks")
      .insert({ form_id: formId, type, title, position, options: defaultOptions })
      .select("*")
      .single()
    if (error) return actionError(error)
    revalidateForm(formId)
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function updateBlockAction(input: {
  id: string
  formId: string
  title?: string
  description?: string | null
  placeholder?: string | null
  required?: boolean
  type?: BlockType
  options?: { id: string; label: string }[]
  config?: Record<string, unknown>
}): Promise<ActionResult<BlockRow>> {
  try {
    await requireSession()
    const parsed = updateBlockSchema.parse(input)
    const patch: BlockUpdate = {}
    if (parsed.title !== undefined) patch.title = parsed.title
    if (parsed.description !== undefined)
      patch.description = parsed.description === null ? null : parsed.description
    if (parsed.placeholder !== undefined) patch.placeholder = parsed.placeholder
    if (parsed.required !== undefined) patch.required = parsed.required
    if (parsed.type !== undefined) patch.type = parsed.type
    if (parsed.options !== undefined) patch.options = parsed.options
    if (parsed.config !== undefined) patch.config = parsed.config as BlockUpdate["config"]
    if (Object.keys(patch).length === 0) return fail("Nothing to update.")

    const supabase = await createClient()
    const { data, error } = await supabase
      .from("form_blocks")
      .update(patch)
      .eq("id", parsed.id)
      .eq("form_id", parsed.formId)
      .select("*")
      .single()
    if (error) {
      if (error.code === "PGRST116") return fail("Block not found or you don't have permission to edit it.")
      return actionError(error)
    }
    revalidateForm(parsed.formId)
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function deleteBlockAction(input: {
  id: string
  formId: string
}): Promise<ActionResult<undefined>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const formId = idSchema.parse(input.formId)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("form_blocks")
      .delete()
      .eq("id", id)
      .eq("form_id", formId)
      .select("id")
    if (error) return actionError(error)
    if (!data || data.length === 0) return fail("Block not found or you don't have permission to delete it.")
    revalidateForm(formId)
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}

export async function duplicateBlockAction(input: {
  id: string
  formId: string
}): Promise<ActionResult<BlockRow>> {
  try {
    await requireSession()
    const id = idSchema.parse(input.id)
    const formId = idSchema.parse(input.formId)
    const supabase = await createClient()
    const { data: original, error: readError } = await supabase
      .from("form_blocks")
      .select("*")
      .eq("id", id)
      .eq("form_id", formId)
      .maybeSingle()
    if (readError) return actionError(readError)
    if (!original) return fail("Block not found or you don't have permission to read it.")

    const { data: last } = await supabase
      .from("form_blocks")
      .select("position")
      .eq("form_id", formId)
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle()

    const { data, error } = await supabase
      .from("form_blocks")
      .insert({
        form_id: formId,
        type: original.type,
        title: original.title,
        description: original.description,
        placeholder: original.placeholder,
        required: original.required,
        position: last ? last.position + 1 : 0,
        options: original.options,
        config: original.config,
      })
      .select("*")
      .single()
    if (error) return actionError(error)
    revalidateForm(formId)
    return ok(data)
  } catch (error) {
    return actionError(error)
  }
}

export async function reorderBlocksAction(input: {
  formId: string
  orderedIds: string[]
}): Promise<ActionResult<undefined>> {
  try {
    await requireSession()
    const formId = idSchema.parse(input.formId)
    const orderedIds = z.array(idSchema).min(1).parse(input.orderedIds)
    const supabase = await createClient()

    for (let index = 0; index < orderedIds.length; index++) {
      const { error } = await supabase
        .from("form_blocks")
        .update({ position: index })
        .eq("id", orderedIds[index])
        .eq("form_id", formId)
      if (error) return actionError(error)
    }
    revalidateForm(formId)
    return ok(undefined)
  } catch (error) {
    return actionError(error)
  }
}
