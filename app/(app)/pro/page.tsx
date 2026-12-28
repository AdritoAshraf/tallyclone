import { Suspense } from "react"
import Link from "next/link"
import {
  CalculatorIcon,
  CloudUploadIcon,
  GlobeIcon,
  HeadsetIcon,
  LayersIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react"

import { PageLoading } from "@/components/page-loading"
import { PageShell } from "@/components/page-shell"
import { PlanButton } from "@/components/plan-actions"
import { PricingToggle } from "@/components/pricing-toggle"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { requireSession } from "@/lib/auth"

const proFeatures = [
  {
    icon: SparklesIcon,
    title: "No TallyClone branding",
    description: "Every form, embed and ending page carries your brand only.",
  },
  {
    icon: GlobeIcon,
    title: "Unlimited custom domains",
    description: "Host forms on as many of your own domains as you like.",
  },
  {
    icon: CloudUploadIcon,
    title: "10 GB file upload storage",
    description: "Collect resumes, screenshots and attachments with room to spare.",
  },
  {
    icon: CalculatorIcon,
    title: "Advanced logic & calculations",
    description: "Conditional logic across whole blocks, calculators and score variables.",
  },
  {
    icon: UsersIcon,
    title: "Team roles & permissions",
    description: "Give teammates exactly the access they need in each workspace.",
  },
  {
    icon: HeadsetIcon,
    title: "Priority support",
    description: "Skip the queue and hear back from our team within a few hours.",
  },
]

const faqs = [
  {
    question: "How does the 14-day free trial work?",
    answer:
      "You get full access to every Pro feature for 14 days. There is no charge up front and you can cancel any time before the trial ends without being billed.",
  },
  {
    question: "Can I switch between monthly and yearly billing?",
    answer:
      "Yes. You can switch at any time. When you change plans, we prorate the difference on your next invoice so you never pay twice for the same period.",
  },
  {
    question: "What happens to my forms if I downgrade?",
    answer:
      "Your forms and submissions are always kept. Features that are not part of the Free plan, such as custom branding and extra domains, are paused until you upgrade again.",
  },
  {
    question: "Do you offer discounts for students or non-profits?",
    answer:
      "We do. Registered non-profits and students can get 50% off Pro. Reach out through the contact support page and we will set it up for you.",
  },
]

async function ProContent() {
  const session = await requireSession()
  const plan = session.workspace.plan

  return (
    <PageShell
      title="Discover Pro"
      description="Unlock advanced features, remove branding and scale your forms with your team."
      actions={
        <Button variant="outline" size="lg" nativeButton={false} render={<Link href="/help/contact" />}>
          Talk to us
        </Button>
      }
    >
      <Card className="overflow-hidden border-pink-link/20 bg-pink-soft">
        <CardContent className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-[620px]">
            <Badge className="mb-3 bg-highlight text-highlight-foreground">
              <SparklesIcon />
              14-day free trial
            </Badge>
            <h2 className="text-[24px] leading-tight font-bold tracking-tight">
              Forms that look and feel like your business
            </h2>
            <p className="mt-2 text-[15px] leading-7 text-foreground/80">
              Join thousands of teams using TallyClone Pro to collect more
              responses with custom domains, smarter logic and deeper integrations.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <PlanButton target="pro" currentPlan={plan} label="Start free trial" />
            <Button variant="ghost" size="lg" nativeButton={false} render={<Link href="/templates" />}>
              <LayersIcon data-icon="inline-start" />
              Browse templates
            </Button>
          </div>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-4">
        <h2 className="text-[19px] font-semibold tracking-tight">Everything in Pro</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {proFeatures.map((feature) => {
            const Icon = feature.icon
            return (
              <Card key={feature.title}>
                <CardHeader>
                  <span className="mb-1 flex size-9 items-center justify-center rounded-lg bg-highlight text-highlight-foreground">
                    <Icon className="size-[18px]" />
                  </span>
                  <CardTitle className="text-base">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <div className="text-center">
          <h2 className="text-[22px] font-semibold tracking-tight">Simple pricing</h2>
          <p className="mt-1 text-[15px] text-muted-foreground">
            Start free, upgrade when you are ready. Cancel any time.
          </p>
        </div>
        <PricingToggle plan={plan} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="flex flex-col gap-4">
          <h2 className="text-[19px] font-semibold tracking-tight">Frequently asked questions</h2>
          <Accordion className="rounded-xl border px-4">
            {faqs.map((faq) => (
              <AccordionItem key={faq.question} value={faq.question}>
                <AccordionTrigger className="py-4 text-[15px]">{faq.question}</AccordionTrigger>
                <AccordionContent className="pb-4 text-[15px] leading-7 text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <Card className="h-fit">
          <CardHeader>
            <span className="mb-1 flex size-9 items-center justify-center rounded-lg bg-muted text-foreground/70">
              <ShieldCheckIcon className="size-[18px]" />
            </span>
            <CardTitle className="text-base">24,000+ teams on Pro</CardTitle>
            <CardDescription>
              From solo consultants to product teams at growing companies,
              people trust TallyClone to collect the responses that matter.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
            <p>“We switched our whole feedback program to Pro in an afternoon.”</p>
            <p className="font-medium text-foreground">— Maya R., Head of Product</p>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  )
}

export default function ProPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ProContent />
    </Suspense>
  )
}
