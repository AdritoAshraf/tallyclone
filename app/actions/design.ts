"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { actionError, fail, ok, type ActionResult } from "@/lib/actions"
import { requireSession } from "@/lib/auth"
import {
  ALLOWED_ASSET_TYPES,
  FORM_ASSET_BUCKET,
  assetPathFromUrl,
  formDesignInputSchema,
  validateAssetFile,
  type FormAssetKind,
} from "@/lib/form-design"
import { createClient } from "@/lib/supabase/server"
import type { Json } from "@/lib/supabase/database.types"

function revalidateDesignPaths(formId: string) {
  revalidatePath("/")
  revalidatePath("/workspace")
  revalidatePath(`/forms/${formId}`)
  revalidatePath(`/forms/${formId}/edit`)
}

const idSchema = z.string().uuid("Invalid identifier")
const assetKindSchema = z.enum(["logo", "cover"])

export async function updateFormDesignAction(input: {
  formId: string
  design: unknown
}): Promise<ActionResult<{ formId: string }>> {
  try {
    await requireSession()
    const formId = idSchema.parse(input?.formId)
    const design = formDesignInputSchema.parse(input?.design)
    const supabase = await createClient()
    const { data, error } = await supabase
      .from("forms")
      .update({ design: design as NonNullable<Json> })
      .eq("id", formId)
      .select("id")
      .maybeSingle()
    if (error) return actionError(error)
    if (!data) return fail("You don't have permission to edit this form.")
    revalidateDesignPaths(formId)
    return ok({ formId })
  } catch (error) {
    return actionError(error)
  }
}

export async function uploadFormAssetAction(
  formData: FormData
): Promise<ActionResult<{ url: string }>> {
  try {
    await requireSession()
    const formId = idSchema.parse(formData.get("formId"))
    const kind = assetKindSchema.parse(formData.get("kind")) as FormAssetKind
    const file = formData.get("file")
    if (!(file instanceof File)) return fail("Please choose an image to upload.")

    const validationError = validateAssetFile(kind, { type: file.type, size: file.size })
    if (validationError) return fail(validationError)

    const supabase = await createClient()
    const { data: form, error: formError } = await supabase
      .from("forms")
      .select("id, workspace_id, logo_url, cover_url")
      .eq("id", formId)
      .maybeSingle()
    if (formError) return actionError(formError)
    if (!form) return fail("Form not found or you don't have permission to edit it.")

    const extension = ALLOWED_ASSET_TYPES[file.type]
    const path = `${form.workspace_id}/${form.id}/${kind}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${extension}`
    const bytes = new Uint8Array(await file.arrayBuffer())
    const { error: uploadError } = await supabase.storage
      .from(FORM_ASSET_BUCKET)
      .upload(path, bytes, { contentType: file.type, upsert: false })
    if (uploadError) {
      return fail("Could not upload the image. Please try again.")
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(FORM_ASSET_BUCKET).getPublicUrl(path)

    const previousUrl = kind === "logo" ? form.logo_url : form.cover_url
    const { data: updated, error: updateError } = await supabase
      .from("forms")
      .update(kind === "logo" ? { logo_url: publicUrl } : { cover_url: publicUrl })
      .eq("id", formId)
      .select("id")
      .maybeSingle()
    if (updateError || !updated) {
      await supabase.storage.from(FORM_ASSET_BUCKET).remove([path])
      return actionError(updateError, "Could not save the image to your form.")
    }

    const previousPath = assetPathFromUrl(previousUrl)
    if (previousPath && previousPath !== path) {
      await supabase.storage.from(FORM_ASSET_BUCKET).remove([previousPath])
    }

    revalidateDesignPaths(formId)
    return ok({ url: publicUrl })
  } catch (error) {
    return actionError(error)
  }
}

export async function removeFormAssetAction(input: {
  formId: string
  kind: FormAssetKind
}): Promise<ActionResult<{ formId: string }>> {
  try {
    await requireSession()
    const formId = idSchema.parse(input?.formId)
    const kind = assetKindSchema.parse(input?.kind)
    const supabase = await createClient()
    const { data: form, error: formError } = await supabase
      .from("forms")
      .select("id, logo_url, cover_url")
      .eq("id", formId)
      .maybeSingle()
    if (formError) return actionError(formError)
    if (!form) return fail("Form not found or you don't have permission to edit it.")

    const previousUrl = kind === "logo" ? form.logo_url : form.cover_url
    const { data: updated, error: updateError } = await supabase
      .from("forms")
      .update(kind === "logo" ? { logo_url: null } : { cover_url: null })
      .eq("id", formId)
      .select("id")
      .maybeSingle()
    if (updateError) return actionError(updateError)
    if (!updated) return fail("You don't have permission to edit this form.")

    const previousPath = assetPathFromUrl(previousUrl)
    if (previousPath) {
      await supabase.storage.from(FORM_ASSET_BUCKET).remove([previousPath])
    }

    revalidateDesignPaths(formId)
    return ok({ formId })
  } catch (error) {
    return actionError(error)
  }
}
