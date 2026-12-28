import { Suspense } from "react"
import { notFound } from "next/navigation"

import { GuideArticle } from "@/components/guide-article"
import { PageLoading } from "@/components/page-loading"
import { getGuide, getGuides } from "@/lib/queries"

async function GuideRoute({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [guide, allGuides] = await Promise.all([getGuide(slug), getGuides()])
  if (!guide) notFound()

  return <GuideArticle guide={guide} allGuides={allGuides} />
}

export default function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense fallback={<PageLoading />}>
      <GuideRoute params={params} />
    </Suspense>
  )
}
