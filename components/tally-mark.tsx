import { AsteriskIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export function TallyMark({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn("inline-flex size-6 items-center justify-center text-muted-foreground", className)}
      aria-label="Tally"
      {...props}
    >
      <AsteriskIcon className="size-6" strokeWidth={2.5} />
    </span>
  )
}

export function TallyWordmark({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-serif text-[26px] leading-none font-black tracking-tight text-foreground",
        className
      )}
      {...props}
    >
      tally<span className="-ml-0.5 text-[30px] leading-none">*</span>
    </span>
  )
}
