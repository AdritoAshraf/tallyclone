import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"

import { TopBarSearch } from "@/components/command-menu"
import { TallyMark } from "@/components/tally-mark"

type Crumb = { label: string; href?: string }

export function WorkspaceTopBar({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <header className="hidden items-center justify-between gap-4 px-6 py-3 lg:flex">
      <nav className="flex min-w-0 items-center gap-2 text-[15px] text-muted-foreground">
        <Link href="/" aria-label="Home">
          <TallyMark />
        </Link>
        {crumbs.map((crumb, index) => (
          <span key={crumb.label} className="flex items-center gap-2">
            {(index > 0 || crumbs.length > 0) && (
              <ChevronRightIcon className="size-4 text-muted-foreground/70" />
            )}
            {crumb.href ? (
              <Link href={crumb.href} className="hover:text-foreground">
                {crumb.label}
              </Link>
            ) : (
              <span>{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>
      <TopBarSearch />
    </header>
  )
}
