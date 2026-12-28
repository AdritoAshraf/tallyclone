"use client"

import * as React from "react"
import { CheckIcon, SparklesIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { PlanButton } from "@/components/plan-actions"
import { cn } from "@/lib/utils"

const freeFeatures = [
  "Unlimited forms and submissions",
  "All question types and blocks",
  "Share links and embeds",
  "1 custom domain",
  "Basic integrations (Sheets, Slack, Webhooks)",
]

const proFeatures = [
  "Everything in Free",
  "Remove TallyClone branding",
  "Unlimited custom domains",
  "10 GB file upload storage",
  "Partial submissions with save & resume",
  "Custom report exports",
  "Team roles and permissions",
  "Priority email support",
]

export function PricingToggle({ plan }: { plan: "free" | "pro" }) {
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("monthly")
  const proPrice = billing === "monthly" ? 29 : 24

  return (
    <div className="flex flex-col items-center gap-8">
      <ToggleGroup
        value={[billing]}
        onValueChange={(value) => {
          const next = value[0]
          if (next === "monthly" || next === "yearly") setBilling(next)
        }}
        variant="outline"
        spacing={0}
      >
        <ToggleGroupItem value="monthly" className="px-4">
          Monthly
        </ToggleGroupItem>
        <ToggleGroupItem value="yearly" className="gap-2 px-4">
          Yearly
          <Badge className="h-4 bg-tag-input-bg px-1.5 text-[10px] text-tag-input-fg">
            Save 20%
          </Badge>
        </ToggleGroupItem>
      </ToggleGroup>

      <div className="grid w-full gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Free</CardTitle>
            <CardDescription>Everything you need to start collecting responses.</CardDescription>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-[40px] leading-none font-bold tracking-tight">$0</span>
              <span className="text-sm text-muted-foreground">forever</span>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <ul className="flex flex-col gap-3 text-sm">
              {freeFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  {feature}
                </li>
              ))}
            </ul>
            <PlanButton target="free" currentPlan={plan} className="w-full" />
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-primary/40 shadow-sm">
          <div className="absolute top-4 right-4">
            <Badge className="bg-primary/10 text-primary">
              <SparklesIcon />
              Most popular
            </Badge>
          </div>
          <CardHeader>
            <CardTitle className="text-lg">Pro</CardTitle>
            <CardDescription>For teams and businesses that need more power.</CardDescription>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-[40px] leading-none font-bold tracking-tight">
                ${proPrice}
              </span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </div>
            <p className={cn("text-xs text-muted-foreground", billing === "monthly" && "invisible")}>
              Billed yearly at ${proPrice * 12}. Save ${(29 - 24) * 12} per year.
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <ul className="flex flex-col gap-3 text-sm">
              {proFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
            <PlanButton target="pro" currentPlan={plan} className="w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
