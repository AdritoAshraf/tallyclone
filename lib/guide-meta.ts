import type { GuideRow, GuideSection } from "@/lib/queries"

export type GuideCategoryKey = GuideRow["category"]

export const guideCategoryLabels: Record<GuideCategoryKey, string> = {
  getting_started: "Getting started",
  form_builder: "Form builder",
  sharing_publishing: "Sharing & publishing",
  integrations: "Integrations",
}

export type HelpCategory = {
  key: GuideCategoryKey
  name: string
  description: string
  icon: "rocket" | "blocks" | "share" | "plug"
}

export const helpCategories: HelpCategory[] = [
  {
    key: "getting_started",
    name: "Getting started",
    description: "Create your first form and publish it in minutes.",
    icon: "rocket",
  },
  {
    key: "form_builder",
    name: "Form builder",
    description: "Blocks, logic, calculations and everything in between.",
    icon: "blocks",
  },
  {
    key: "sharing_publishing",
    name: "Sharing & publishing",
    description: "Share links, embeds and custom domains.",
    icon: "share",
  },
  {
    key: "integrations",
    name: "Integrations",
    description: "Connect Sheets, Notion, Slack, Zapier and more.",
    icon: "plug",
  },
]

function stringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined
  const strings = value.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
  return strings.length > 0 ? strings : undefined
}

export function parseGuideSections(value: unknown): GuideSection[] {
  if (!Array.isArray(value)) return []
  const sections: GuideSection[] = []
  for (const raw of value) {
    if (typeof raw !== "object" || raw === null) continue
    const item = raw as Record<string, unknown>
    if (typeof item.heading !== "string" || item.heading.trim().length === 0) continue
    sections.push({
      heading: item.heading,
      paragraphs: stringArray(item.paragraphs),
      steps: stringArray(item.steps),
      tip: typeof item.tip === "string" && item.tip.trim().length > 0 ? item.tip : undefined,
    })
  }
  return sections
}

export function relatedGuides(guide: GuideRow, all: GuideRow[]): GuideRow[] {
  const others = all.filter((item) => item.slug !== guide.slug)
  return [
    ...others.filter((item) => item.category === guide.category),
    ...others.filter((item) => item.category !== guide.category),
  ].slice(0, 2)
}
