import { cache } from "react"

import { requireSession, type SessionWorkspace } from "@/lib/auth"
import { initialsOf } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import type { Database } from "@/lib/supabase/database.types"

export type FormRow = Database["public"]["Tables"]["forms"]["Row"]
export type FormBlockRow = Database["public"]["Tables"]["form_blocks"]["Row"]
export type SubmissionRow = Database["public"]["Tables"]["submissions"]["Row"]
export type SubmissionAnswerRow = Database["public"]["Tables"]["submission_answers"]["Row"]
export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"]
export type MemberRow = Database["public"]["Tables"]["workspace_members"]["Row"]
export type InvitationRow = Database["public"]["Tables"]["workspace_invitations"]["Row"]
export type DomainRow = Database["public"]["Tables"]["domains"]["Row"]
export type TemplateRow = Database["public"]["Tables"]["templates"]["Row"]
export type ChangelogRow = Database["public"]["Tables"]["changelog_entries"]["Row"]
export type GuideRow = Database["public"]["Tables"]["help_guides"]["Row"]
export type FeatureRequestRow = Database["public"]["Tables"]["feature_requests"]["Row"]
export type FeatureCommentRow = Database["public"]["Tables"]["feature_request_comments"]["Row"]
export type { SessionWorkspace }

export type FormSummary = FormRow & {
  ownerName: string
  deletedByName: string | null
  submissions: number
  views: number
  completion: number | null
}

async function withStats(forms: FormRow[]): Promise<FormSummary[]> {
  if (forms.length === 0) return []
  const supabase = await createClient()
  const ids = forms.map((f) => f.id)

  const [{ data: submissions }, { data: views }, { data: profiles }] = await Promise.all([
    supabase.from("submissions").select("form_id, completed").in("form_id", ids),
    supabase.from("form_views").select("form_id").in("form_id", ids),
    supabase.from("profiles").select("id, full_name, email"),
  ])

  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p.full_name || p.email.split("@")[0]]))

  const stats = new Map<string, { completed: number; started: number; views: number }>()
  for (const id of ids) stats.set(id, { completed: 0, started: 0, views: 0 })
  for (const s of submissions ?? []) {
    const entry = stats.get(s.form_id)
    if (!entry) continue
    entry.started += 1
    if (s.completed) entry.completed += 1
  }
  for (const v of views ?? []) {
    const entry = stats.get(v.form_id)
    if (entry) entry.views += 1
  }

  return forms.map((form) => {
    const entry = stats.get(form.id)!
    return {
      ...form,
      ownerName: form.owner_id ? (profileMap.get(form.owner_id) ?? "Unknown") : "Unknown",
      deletedByName: form.deleted_by ? (profileMap.get(form.deleted_by) ?? null) : null,
      submissions: entry.completed,
      views: entry.views,
      completion: entry.started > 0 ? Math.round((entry.completed / entry.started) * 100) : null,
    }
  })
}

/** Active (non-trashed) forms in a workspace, newest first. */
export async function listWorkspaceForms(workspaceId: string): Promise<FormSummary[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("forms")
    .select("*")
    .eq("workspace_id", workspaceId)
    .is("deleted_at", null)
    .order("updated_at", { ascending: false })
  if (error) throw error
  return withStats(data ?? [])
}

/** Trashed forms in a workspace, most recently deleted first. */
export async function listTrashedForms(workspaceId: string): Promise<FormSummary[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("forms")
    .select("*")
    .eq("workspace_id", workspaceId)
    .not("deleted_at", "is", null)
    .order("deleted_at", { ascending: false })
  if (error) throw error
  return withStats(data ?? [])
}

export type FormDetailData = {
  form: FormRow
  ownerName: string
  blocks: FormBlockRow[]
  submissions: SubmissionRow[]
  answers: SubmissionAnswerRow[]
  stats: { completed: number; partial: number; views: number; completion: number | null }
  domains: DomainRow[]
}

export async function getFormDetail(formId: string): Promise<FormDetailData | null> {
  const supabase = await createClient()
  const { data: form } = await supabase.from("forms").select("*").eq("id", formId).maybeSingle()
  if (!form) return null

  const [{ data: blocks }, { data: submissions }, { data: views }, { data: domains }, owner] =
    await Promise.all([
      supabase.from("form_blocks").select("*").eq("form_id", formId).order("position", { ascending: true }),
      supabase
        .from("submissions")
        .select("*")
        .eq("form_id", formId)
        .order("created_at", { ascending: false }),
      supabase.from("form_views").select("id").eq("form_id", formId),
      supabase.from("domains").select("*").eq("workspace_id", form.workspace_id).order("added_at", { ascending: false }),
      form.owner_id
        ? supabase.from("profiles").select("full_name, email").eq("id", form.owner_id).maybeSingle()
        : Promise.resolve({ data: null }),
    ])

  const submissionIds = (submissions ?? []).map((s) => s.id)
  let answers: SubmissionAnswerRow[] = []
  if (submissionIds.length > 0) {
    const { data } = await supabase
      .from("submission_answers")
      .select("*")
      .in("submission_id", submissionIds)
    answers = data ?? []
  }

  const list = submissions ?? []
  const completed = list.filter((s) => s.completed).length
  const partial = list.length - completed
  const viewCount = (views ?? []).length

  return {
    form,
    ownerName: owner?.data ? owner.data.full_name || owner.data.email.split("@")[0] : "Unknown",
    blocks: blocks ?? [],
    submissions: list,
    answers,
    stats: {
      completed,
      partial,
      views: viewCount,
      completion: list.length > 0 ? Math.round((completed / list.length) * 100) : null,
    },
    domains: domains ?? [],
  }
}

export type PublicFormData = {
  form: FormRow
  blocks: FormBlockRow[]
  showBranding: boolean
}

/** Publicly readable published form + blocks by share slug (anon-safe). */
export async function getPublicForm(slug: string): Promise<PublicFormData | null> {
  const supabase = await createClient()
  const { data: form } = await supabase
    .from("forms")
    .select("*")
    .eq("share_slug", slug)
    .eq("status", "published")
    .is("deleted_at", null)
    .maybeSingle()
  if (!form) return null
  const { data: blocks } = await supabase
    .from("form_blocks")
    .select("*")
    .eq("form_id", form.id)
    .order("position", { ascending: true })
  return { form, blocks: blocks ?? [], showBranding: true }
}

export type MemberWithProfile = MemberRow & { profile: Pick<ProfileRow, "full_name" | "email" | "avatar_url"> | null }

export async function getMembersPageData(workspaceId: string) {
  const supabase = await createClient()
  const [{ data: members }, { data: invitations }, { data: profiles }] = await Promise.all([
    supabase.from("workspace_members").select("*").eq("workspace_id", workspaceId).order("joined_at", { ascending: true }),
    supabase
      .from("workspace_invitations")
      .select("*")
      .eq("workspace_id", workspaceId)
      .eq("status", "pending")
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("*"),
  ])
  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]))
  const merged: MemberWithProfile[] = (members ?? []).map((m) => {
    const p = profileMap.get(m.user_id)
    return {
      ...m,
      profile: p
        ? { full_name: p.full_name, email: p.email, avatar_url: p.avatar_url }
        : null,
    }
  })
  return { members: merged, invitations: invitations ?? [] }
}

export async function listDomains(workspaceId: string): Promise<DomainRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("domains")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("added_at", { ascending: false })
  return data ?? []
}

export type DomainWithCount = DomainRow & { linkedForms: number }

export async function listDomainsWithCounts(workspaceId: string): Promise<DomainWithCount[]> {
  const supabase = await createClient()
  const [{ data: domains }, { data: forms }] = await Promise.all([
    supabase.from("domains").select("*").eq("workspace_id", workspaceId).order("added_at", { ascending: false }),
    supabase
      .from("forms")
      .select("custom_domain_id")
      .eq("workspace_id", workspaceId)
      .is("deleted_at", null)
      .not("custom_domain_id", "is", null),
  ])
  const counts = new Map<string, number>()
  for (const form of forms ?? []) {
    if (form.custom_domain_id) counts.set(form.custom_domain_id, (counts.get(form.custom_domain_id) ?? 0) + 1)
  }
  return (domains ?? []).map((domain) => ({ ...domain, linkedForms: counts.get(domain.id) ?? 0 }))
}

export async function listTemplates(): Promise<TemplateRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("templates")
    .select("*")
    .eq("is_published", true)
    .order("uses_count", { ascending: false })
  return data ?? []
}

export async function listChangelog(): Promise<ChangelogRow[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("changelog_entries")
    .select("*")
    .eq("is_published", true)
    .order("published_at", { ascending: false })
  return data ?? []
}

export const getGuides = cache(async (): Promise<GuideRow[]> => {
  const supabase = await createClient()
  const { data } = await supabase
    .from("help_guides")
    .select("*")
    .eq("is_published", true)
    .order("title", { ascending: true })
  return data ?? []
})

export async function getGuide(slug: string): Promise<GuideRow | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("help_guides")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle()
  return data
}

export type GuideSection = {
  heading: string
  paragraphs?: string[]
  steps?: string[]
  tip?: string
}

export type FeatureRequestWithMeta = FeatureRequestRow & {
  votes: number
  comments: number
  votedByMe: boolean
  isMine: boolean
  authorName: string
  authorInitials: string
}

export type FeatureCommentWithAuthor = FeatureCommentRow & {
  authorName: string
  authorInitials: string
  isMine: boolean
}

export async function getFeatureRequestsData(userId: string) {
  const supabase = await createClient()
  const [{ data: requests }, { data: votes }, { data: comments }, { data: profiles }] = await Promise.all([
    supabase.from("feature_requests").select("*").order("created_at", { ascending: false }),
    supabase.from("feature_request_votes").select("request_id, user_id"),
    supabase.from("feature_request_comments").select("*").order("created_at", { ascending: true }),
    supabase.from("profiles").select("id, full_name, email"),
  ])
  const profileMap = new Map(
    (profiles ?? []).map((p) => [p.id, { name: p.full_name || p.email.split("@")[0], initials: initialsOf(p.full_name || p.email) }])
  )

  const voteCount = new Map<string, number>()
  const myVotes = new Set<string>()
  for (const v of votes ?? []) {
    voteCount.set(v.request_id, (voteCount.get(v.request_id) ?? 0) + 1)
    if (v.user_id === userId) myVotes.add(v.request_id)
  }
  const commentCount = new Map<string, number>()
  for (const c of comments ?? []) commentCount.set(c.request_id, (commentCount.get(c.request_id) ?? 0) + 1)

  const list: FeatureRequestWithMeta[] = (requests ?? []).map((r) => {
    const author = r.author_id ? profileMap.get(r.author_id) : undefined
    return {
      ...r,
      votes: voteCount.get(r.id) ?? 0,
      comments: commentCount.get(r.id) ?? 0,
      votedByMe: myVotes.has(r.id),
      isMine: r.author_id === userId,
      authorName: author?.name ?? "Former member",
      authorInitials: author?.initials ?? "?",
    }
  })

  const allComments: FeatureCommentWithAuthor[] = (comments ?? []).map((c) => {
    const author = c.author_id ? profileMap.get(c.author_id) : undefined
    return {
      ...c,
      authorName: author?.name ?? "Former member",
      authorInitials: author?.initials ?? "?",
      isMine: c.author_id === userId,
    }
  })

  return { requests: list, comments: allComments }
}

export async function getCurrentMonthSubmissionsCount(workspaceId: string) {
  const supabase = await createClient()
  const start = new Date()
  start.setUTCDate(1)
  start.setUTCHours(0, 0, 0, 0)
  const { data: forms } = await supabase.from("forms").select("id").eq("workspace_id", workspaceId)
  const ids = (forms ?? []).map((f) => f.id)
  if (ids.length === 0) return 0
  const { count } = await supabase
    .from("submissions")
    .select("id", { count: "exact", head: true })
    .in("form_id", ids)
    .eq("completed", true)
    .gte("submitted_at", start.toISOString())
  return count ?? 0
}

export async function getContactPageData() {
  const session = await requireSession()
  return {
    name: session.profile.full_name || session.email.split("@")[0],
    email: session.email,
  }
}
