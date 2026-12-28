import { Suspense } from "react"

import { PageLoading } from "@/components/page-loading"
import { PublicForm, PublicFormUnavailable } from "@/components/public-form"
import { getPublicForm } from "@/lib/queries"

async function PublicFormRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const data = await getPublicForm(slug)
  if (!data) return <PublicFormUnavailable />

  return <PublicForm data={data} />
}

export default function PublicFormPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <PublicFormRoute params={params} />
    </Suspense>
  )
}
