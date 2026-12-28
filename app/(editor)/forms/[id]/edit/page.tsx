import { Suspense } from "react"
import { notFound } from "next/navigation"

import { FormEditor } from "@/components/form-editor"
import { PageLoading } from "@/components/page-loading"
import { getFormDetail } from "@/lib/queries"

async function EditorRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await getFormDetail(id)
  if (!data) notFound()

  return (
    <FormEditor
      data={{ form: data.form, blocks: data.blocks, submissions: data.submissions }}
    />
  )
}

export default function EditFormPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <EditorRoute params={params} />
    </Suspense>
  )
}
