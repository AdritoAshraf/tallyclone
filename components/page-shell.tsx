import * as React from "react"

import { TopBarSearch } from "@/components/command-menu"
import { TallyMark } from "@/components/tally-mark"
import { cn } from "@/lib/utils"

export function PageShell({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: string
  description?: React.ReactNode
  actions?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="hidden items-center justify-between px-6 py-3 lg:flex">
        <TallyMark />
        <TopBarSearch />
      </header>

      <main
        className={cn(
          "mx-auto w-full max-w-[1040px] flex-1 px-4 pt-6 pb-20 sm:px-8 lg:px-10 lg:pt-8",
          className
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[28px] leading-tight font-bold tracking-tight sm:text-[32px]">
              {title}
            </h1>
            {description && (
              <p className="mt-2 max-w-[640px] text-[15px] leading-7 text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
          )}
        </div>

        {children && <div className="mt-8 flex flex-col gap-8">{children}</div>}
      </main>
    </div>
  )
}

export function PageSection({
  title,
  description,
  action,
  children,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[19px] font-semibold tracking-tight">{title}</h2>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
