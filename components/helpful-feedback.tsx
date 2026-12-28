"use client"

import * as React from "react"
import { ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

export function HelpfulFeedback({ articleTitle }: { articleTitle: string }) {
  const [voted, setVoted] = React.useState<"yes" | "no" | null>(null)

  function vote(value: "yes" | "no") {
    setVoted(value)
    toast.success(
      value === "yes"
        ? "Glad this article helped!"
        : "Thanks — we'll use your feedback to improve this guide."
    )
  }

  return (
    <div className="flex gap-2">
      <Button
        variant={voted === "yes" ? "default" : "outline"}
        size="sm"
        disabled={voted !== null}
        aria-label={`Mark “${articleTitle}” as helpful`}
        onClick={() => vote("yes")}
      >
        <ThumbsUpIcon data-icon="inline-start" />
        {voted === "yes" ? "Thanks!" : "Yes"}
      </Button>
      <Button
        variant={voted === "no" ? "default" : "outline"}
        size="sm"
        disabled={voted !== null}
        aria-label={`Mark “${articleTitle}” as not helpful`}
        onClick={() => vote("no")}
      >
        <ThumbsDownIcon data-icon="inline-start" />
        {voted === "no" ? "Thanks!" : "No"}
      </Button>
    </div>
  )
}
