import { Suspense } from "react"
import Link from "next/link"
import { ArrowRightIcon, LightbulbIcon } from "lucide-react"

import { FeatureRequestForm } from "@/components/feature-request-form"
import { FeatureRequestList } from "@/components/feature-request-list"
import { PageLoading } from "@/components/page-loading"
import { PageSection, PageShell } from "@/components/page-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { requireSession } from "@/lib/auth"
import { getFeatureRequestsData, type FeatureRequestRow } from "@/lib/queries"

const statusSummary: {
  status: FeatureRequestRow["status"]
  label: string
  hint: string
}[] = [
  { status: "in_progress", label: "In progress", hint: "Actively being built" },
  { status: "planned", label: "Planned", hint: "Coming in a future release" },
  { status: "under_review", label: "Under review", hint: "Being evaluated by the team" },
  { status: "shipped", label: "Shipped", hint: "Live for everyone" },
]

async function FeatureRequestsContent() {
  const session = await requireSession()
  const { requests, comments } = await getFeatureRequestsData(session.userId)

  return (
    <PageShell
      title="Feature requests"
      description="Vote on ideas you want to see or submit your own. We tally up all requests to decide what to build next on the roadmap."
      actions={
        <Button size="lg" nativeButton={false} render={<Link href="#submit-request" />}>
          Submit a request
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {statusSummary.map((item) => (
          <Card key={item.status}>
            <CardHeader className="gap-1">
              <span className="text-sm text-muted-foreground">{item.label}</span>
              <CardTitle className="text-[28px] font-bold">
                {requests.filter((request) => request.status === item.status).length}
              </CardTitle>
              <CardDescription className="text-xs">{item.hint}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid scroll-mt-24 gap-6 lg:grid-cols-[1fr_320px]" id="submit-request">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Submit a request</CardTitle>
            <CardDescription>
              Describe the problem you want solved and how it would help you. The more specific,
              the easier it is to prioritize.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FeatureRequestForm />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="border-pink-link/20 bg-pink-soft">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <LightbulbIcon className="size-4 text-pink-link" />
                Tips for a great request
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex list-disc flex-col gap-2 pl-4 text-sm leading-6 text-foreground/80">
                <li>Explain the outcome you want, not only the feature.</li>
                <li>One idea per request so votes stay meaningful.</li>
                <li>Check the roadmap first to see what is already planned.</li>
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">See what is coming</CardTitle>
              <CardDescription>
                Every request with a status of Planned or In progress is on the public roadmap.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full"
                nativeButton={false}
                render={<Link href="/roadmap" />}
              >
                Open roadmap
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <PageSection
        title="Community requests"
        description="Vote for the ideas you want to see next. Votes update live."
      >
        <FeatureRequestList requests={requests} comments={comments} />
      </PageSection>
    </PageShell>
  )
}

export default function FeatureRequestsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <FeatureRequestsContent />
    </Suspense>
  )
}
