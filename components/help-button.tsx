import { CircleHelpIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

export function HelpButton() {
  return (
    <Button
      variant="outline"
      size="icon-lg"
      aria-label="Help"
      className="fixed right-5 bottom-5 rounded-full text-muted-foreground shadow-sm"
    >
      <CircleHelpIcon data-icon="inline-start" />
    </Button>
  )
}
