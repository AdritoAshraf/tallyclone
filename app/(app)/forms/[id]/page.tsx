import { Suspense } from "react"
import { notFound } from "next/navigation"

import { FormDetail } from "@/components/form-detail"
import { PageLoading } from "@/components/page-loading"
import { getFormDetail } from "@/lib/queries"

async function FormDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = await getFormDetail(id)
  if (!data) notFound()

  return <FormDetail data={data} />
}

export default function FormPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <FormDetailRoute params={params} />
    </Suspense>
  )
}
