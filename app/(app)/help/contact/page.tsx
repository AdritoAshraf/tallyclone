import { Suspense } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  BookOpenIcon,
  ClockIcon,
  MailIcon,
  MessageCircleIcon,
} from "lucide-react"

import { ContactForm } from "@/components/contact-form"
import { PageLoading } from "@/components/page-loading"
import { PageShell } from "@/components/page-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getContactPageData } from "@/lib/queries"

async function ContactContent() {
  const { name, email } = await getContactPageData()

  return (
    <PageShell
      title="Contact support"
      description="Questions about a form, billing or your account? Send us a message and we will get back to you by email."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Send us a message</CardTitle>
            <CardDescription>
              Tell us what is going on and include your form link if it helps.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ContactForm defaultName={name} defaultEmail={email} />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Other ways to reach us</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-highlight text-highlight-foreground">
                  <MessageCircleIcon className="size-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">Live chat</p>
                  <p className="text-sm text-muted-foreground">
                    Mon–Fri, 9am–6pm CET. Average wait under 2 minutes.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/70">
                  <MailIcon className="size-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm break-all text-muted-foreground">
                    support@tallyclone.app
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/70">
                  <BookOpenIcon className="size-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">Help center</p>
                  <Link
                    href="/help"
                    className="text-sm text-primary underline-offset-2 hover:underline"
                  >
                    Browse guides and popular articles
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ClockIcon className="size-4 text-muted-foreground" />
                Response times
              </CardTitle>
              <CardDescription>
                Free plan: within 1–2 business days. Pro plan: within 3 hours with priority support.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full"
                nativeButton={false}
                render={<Link href="/pro" />}
              >
                Discover Pro
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  )
}

export default function ContactSupportPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ContactContent />
    </Suspense>
  )
}
