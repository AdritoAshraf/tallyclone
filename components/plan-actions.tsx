"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2Icon, SparklesIcon } from "lucide-react"
import { toast } from "sonner"

import { setPlanAction } from "@/app/actions/workspaces"
import { Button } from "@/components/ui/button"

export function PlanButton({
  target,
  currentPlan,
  size = "lg",
  className,
  label,
  icon = false,
}: {
  target: "free" | "pro"
  currentPlan: "free" | "pro"
  size?: "default" | "sm" | "lg"
  className?: string
  label?: string
  icon?: boolean
}) {
  const router = useRouter()
  const [pending, startTransition] = React.useTransition()

  const isCurrent = currentPlan === target

  function change() {
    startTransition(async () => {
      const result = await setPlanAction({ plan: target })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(
        target === "pro"
          ? "Pro trial started — enjoy all Pro features!"
          : "You're now on the Free plan"
      )
      router.refresh()
    })
  }

  if (isCurrent) {
    return (
      <Button variant="outline" size={size} className={className} disabled>
        Current plan
      </Button>
    )
  }

  return (
    <Button size={size} className={className} disabled={pending} onClick={change}>
      {pending ? (
        <Loader2Icon data-icon="inline-start" className="animate-spin" />
      ) : icon && target === "pro" ? (
        <SparklesIcon data-icon="inline-start" />
      ) : null}
      {pending
        ? target === "pro"
          ? "Starting trial..."
          : "Switching..."
        : label ?? (target === "pro" ? "Start 14-day free trial" : "Switch to Free")}
    </Button>
  )
}
