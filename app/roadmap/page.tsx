import Link from "next/link"
import {
  ArrowRightIcon,
  CaseSensitiveIcon,
  CircleDotIcon,
  DownloadIcon,
  ListChecksIcon,
  PencilLineIcon,
  Rows3Icon,
  SparklesIcon,
  UserCogIcon,
  ZapIcon,
} from "lucide-react"

import { HelpButton } from "@/components/help-button"
import { TallyWordmark } from "@/components/tally-mark"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

type Category = "Form builder" | "Input type" | "Dashboard" | "Integrations"

const categoryStyles: Record<Category, string> = {
  "Form builder": "bg-tag-form-bg text-tag-form-fg",
  "Input type": "bg-tag-input-bg text-tag-input-fg",
  Dashboard: "bg-tag-dashboard-bg text-tag-dashboard-fg",
  Integrations: "bg-tag-integrations-bg text-tag-integrations-fg",
}

const roadmapItems: {
  feature: string
  icon: React.ComponentType<React.ComponentProps<typeof SparklesIcon>>
  category: Category
  eta: string
}[] = [
  { feature: "Improve naming questions & block groups", icon: SparklesIcon, category: "Form builder", eta: "Done (March 2024)" },
  { feature: "Improve builder performance for big forms", icon: ZapIcon, category: "Form builder", eta: "Done (March 2024)" },
  { feature: "\"Other\" option", icon: PencilLineIcon, category: "Input type", eta: "Done (April 2024)" },
  { feature: "Download file uploads", icon: DownloadIcon, category: "Dashboard", eta: "Done (April 2024)" },
  { feature: "Change organization owner", icon: UserCogIcon, category: "Dashboard", eta: "Done (April 2024)" },
  { feature: "Dropdown with many options", icon: ListChecksIcon, category: "Form builder", eta: "June 2024" },
  { feature: "Conditional logic for whole blocks", icon: SparklesIcon, category: "Form builder", eta: "July 2024" },
  { feature: "Date range picker", icon: PencilLineIcon, category: "Input type", eta: "July 2024" },
  { feature: "Zapier and Slack notifications", icon: ZapIcon, category: "Integrations", eta: "August 2024" },
  { feature: "Custom report exports", icon: DownloadIcon, category: "Dashboard", eta: "Q3 2024" },
]

export default function RoadmapPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-4 py-5 sm:px-7">
        <Link href="/" aria-label="Dashboard">
          <TallyWordmark />
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-[15px] font-medium hover:text-foreground/80">
            Dashboard
          </Link>
          <Avatar className="size-8">
            <AvatarFallback className="bg-avatar-bg text-sm font-medium text-avatar-foreground">
              C
            </AvatarFallback>
          </Avatar>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
        <h1 className="text-[34px] leading-tight font-bold tracking-tight sm:text-[44px]">Roadmap</h1>
        <p className="mt-5 max-w-[880px] text-[16px] leading-8 text-foreground/90 sm:text-[17px]">
          If there&apos;s a feature you&apos;d like us to prioritize, we&apos;d
          love to hear from you. We tally up all requests to create our roadmap
          and make sure we&apos;re building the right things. Make sure to take
          a look at our{" "}
          <Link
            href="/whats-new"
            className="font-medium text-pink-link underline underline-offset-2"
          >
            existing features
          </Link>{" "}
          or{" "}
          <Link
            href="/whats-new"
            className="font-medium text-pink-link underline underline-offset-2"
          >
            changelog
          </Link>{" "}
          before you submit a request.
        </p>

        <Link
          href="/feature-requests#submit-request"
          className="mt-8 flex w-full max-w-[380px] items-center gap-3 rounded-md border border-pink-link/20 bg-pink-soft px-5 py-5 text-[16px] font-semibold transition-colors hover:border-pink-link/40"
        >
          <ArrowRightIcon className="size-5 text-foreground/70" />
          Submit a request
        </Link>

        <section className="mt-16">
          <h2 className="text-[22px] font-semibold tracking-tight">Roadmap</h2>
          <Table className="mt-4">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 w-[54%] py-3 font-normal text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <CaseSensitiveIcon className="size-4" />
                    Feature
                  </span>
                </TableHead>
                <TableHead className="h-11 py-3 font-normal text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <CircleDotIcon className="size-4" />
                    Category
                  </span>
                </TableHead>
                <TableHead className="h-11 py-3 font-normal text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <Rows3Icon className="size-4" />
                    ETA
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roadmapItems.map((item) => {
                const Icon = item.icon
                return (
                  <TableRow key={item.feature} className="hover:bg-muted/40">
                    <TableCell className="py-3.5 text-[15px]">
                      <span className="flex items-center gap-3">
                        <Icon className="size-[18px] text-muted-foreground" strokeWidth={1.75} />
                        {item.feature}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <Badge
                        className={cn(
                          "h-[22px] rounded-sm px-1.5 text-[13px] font-medium",
                          categoryStyles[item.category]
                        )}
                      >
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 text-[15px]">
                      {item.eta}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </section>
      </main>
      <HelpButton />
    </div>
  )
}
