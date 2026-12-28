import { Suspense } from "react"

import { PageLoading } from "@/components/page-loading"
import { PageShell } from "@/components/page-shell"
import { SearchResults, type SearchResult } from "@/components/search-results"
import { requireSession } from "@/lib/auth"
import { formatRelative, titleCase } from "@/lib/format"
import {
  getFeatureRequestsData,
  getGuides,
  listTemplates,
  listWorkspaceForms,
  type GuideRow,
} from "@/lib/queries"

const guideCategoryLabels: Record<GuideRow["category"], string> = {
  getting_started: "Getting started",
  form_builder: "Form builder",
  sharing_publishing: "Sharing & publishing",
  integrations: "Integrations",
}

const requestStatusLabels: Record<string, string> = {
  shipped: "Shipped",
  in_progress: "In progress",
  planned: "Planned",
  under_review: "Under review",
}

async function SearchContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const session = await requireSession()
  const { q } = await searchParams
  const [forms, templates, guides, requestsData] = await Promise.all([
    listWorkspaceForms(session.workspace.id),
    listTemplates(),
    getGuides(),
    getFeatureRequestsData(session.userId),
  ])

  const results: SearchResult[] = [
    ...forms.map((form) => ({
      id: `form-${form.id}`,
      kind: "Forms" as const,
      title: form.name,
      description: `${titleCase(form.status)} form with ${form.submissions.toLocaleString()} submissions and ${form.views.toLocaleString()} views.`,
      meta: `Edited ${formatRelative(form.updated_at)}`,
      href: `/forms/${form.id}`,
    })),
    ...templates.map((template) => ({
      id: `template-${template.slug}`,
      kind: "Templates" as const,
      title: `${template.title} template`,
      description: template.description,
      meta: `${titleCase(template.category)} · ${template.fields_count} blocks`,
      href: "/templates",
    })),
    ...guides.map((guide) => ({
      id: `guide-${guide.slug}`,
      kind: "Help" as const,
      title: guide.title,
      description: guide.excerpt,
      meta: `${guideCategoryLabels[guide.category]} · ${guide.read_time}`,
      href: `/help/how-to-guides/${guide.slug}`,
    })),
    ...requestsData.requests.map((request) => ({
      id: `request-${request.id}`,
      kind: "Requests" as const,
      title: request.title,
      description: request.description,
      meta: `${requestStatusLabels[request.status] ?? titleCase(request.status)} · ${request.votes} ${request.votes === 1 ? "vote" : "votes"}`,
      href: "/feature-requests",
    })),
  ]

  return (
    <PageShell
      title="Search"
      description="Find forms, templates, help articles and feature requests across your workspace in one place."
    >
      <SearchResults allResults={results} initialQuery={q ?? ""} />
    </PageShell>
  )
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <SearchContent searchParams={searchParams} />
    </Suspense>
  )
}
