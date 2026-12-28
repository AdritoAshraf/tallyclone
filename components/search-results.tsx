"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  FileTextIcon,
  LayoutTemplateIcon,
  MessageSquarePlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export type ResultKind = "Forms" | "Templates" | "Help" | "Requests"

export type SearchResult = {
  id: string
  kind: ResultKind
  title: string
  description: string
  meta: string
  href: string
}

const kinds: (ResultKind | "All")[] = ["All", "Forms", "Templates", "Help", "Requests"]

const kindIcons: Record<ResultKind, React.ComponentType<{ className?: string }>> = {
  Forms: FileTextIcon,
  Templates: LayoutTemplateIcon,
  Help: BookOpenIcon,
  Requests: MessageSquarePlusIcon,
}

const kindLabels: Record<ResultKind, string> = {
  Forms: "Form",
  Templates: "Template",
  Help: "Help article",
  Requests: "Feature request",
}

export function SearchResults({
  allResults,
  initialQuery = "",
}: {
  allResults: SearchResult[]
  initialQuery?: string
}) {
  const [query, setQuery] = React.useState(initialQuery)
  const [kind, setKind] = React.useState<ResultKind | "All">("All")

  const normalized = query.trim().toLowerCase()
  const matches = allResults.filter((result) => {
    const inKind = kind === "All" || result.kind === kind
    const inQuery =
      !normalized ||
      result.title.toLowerCase().includes(normalized) ||
      result.description.toLowerCase().includes(normalized) ||
      result.meta.toLowerCase().includes(normalized)
    return inKind && inQuery
  })

  const countFor = (item: ResultKind | "All") => {
    if (item === "All") return allResults.length
    return allResults.filter((result) => result.kind === item).length
  }

  return (
    <div className="flex flex-col gap-6">
      <InputGroup className="h-11 max-w-[640px] rounded-lg">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search"
          placeholder="Search for forms, templates, help articles and requests"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="text-[15px] md:text-[15px]"
        />
        {query && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => setQuery("")}>
              <XIcon />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>

      <Tabs value={kind} onValueChange={(value) => setKind(value as ResultKind | "All")}>
        <TabsList
          variant="line"
          className="no-scrollbar h-auto w-full justify-start gap-6 overflow-x-auto border-b border-border p-0"
        >
          {kinds.map((item) => (
            <TabsTrigger
              key={item}
              value={item}
              className="h-auto flex-none px-0 pb-3 text-[15px] font-medium text-foreground/60 data-active:text-foreground"
            >
              {item}
              <span className="text-xs font-normal text-muted-foreground">{countFor(item)}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {matches.length} {matches.length === 1 ? "result" : "results"}
        {normalized ? (
          <>
            {" "}for <span className="font-medium text-foreground">“{query.trim()}”</span>
          </>
        ) : null}
      </p>

      {matches.length === 0 ? (
        <Empty className="border py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>No results found</EmptyTitle>
            <EmptyDescription>
              We couldn&apos;t find anything matching your search. Try a different
              keyword or browse all categories.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              onClick={() => {
                setQuery("")
                setKind("All")
              }}
            >
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {matches.map((result) => {
            const Icon = kindIcons[result.kind]
            return (
              <li key={result.id}>
                <Link
                  href={result.href}
                  className="group flex items-start gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.02]"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/70">
                    <Icon className="size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-semibold">{result.title}</span>
                      <Badge variant="secondary" className="font-normal text-muted-foreground">
                        {kindLabels[result.kind]}
                      </Badge>
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                      {result.description}
                    </span>
                    <span className="mt-1.5 block text-xs text-muted-foreground">{result.meta}</span>
                  </span>
                  <ArrowUpRightIcon className="mt-1 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
