import Link from "next/link"

import { TallyWordmark } from "@/components/tally-mark"

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between px-6 py-5">
        <Link href="/roadmap" aria-label="TallyClone">
          <TallyWordmark />
        </Link>
        <Link href="/roadmap" className="text-sm font-medium text-muted-foreground hover:text-foreground">
          Roadmap
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-24">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 text-center">
            <h1 className="text-[26px] font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-[15px] text-muted-foreground">{subtitle}</p>
          </div>
          <div className="rounded-2xl border bg-card p-6 shadow-xs sm:p-7">{children}</div>
        </div>
      </main>
    </div>
  )
}
