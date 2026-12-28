"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AtSignIcon,
  CalculatorIcon,
  ChevronRightIcon,
  CircleHelpIcon,
  EyeOffIcon,
  FileTextIcon,
  GitBranchIcon,
  LayoutTemplateIcon,
  Loader2Icon,
  PanelsTopLeftIcon,
  SendIcon,
} from "lucide-react"
import { toast } from "sonner"

import { createFormAction } from "@/app/actions/forms"
import { TallyMark } from "@/components/tally-mark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const getStartedLinks = [
  { label: "Create your first form", icon: SendIcon, href: "/help/how-to-guides/create-your-first-form" },
  { label: "Get started with templates", icon: LayoutTemplateIcon, href: "/templates" },
  { label: "Embed your form", icon: PanelsTopLeftIcon, href: "/help/how-to-guides/embed-forms" },
  { label: "Help center", icon: CircleHelpIcon, href: "/help" },
]

const howToLinks = [
  { label: "Conditional logic", icon: GitBranchIcon, href: "/help/how-to-guides/conditional-logic" },
  { label: "Calculator", icon: CalculatorIcon, href: "/help/how-to-guides/calculator" },
  { label: "Hidden fields", icon: EyeOffIcon, href: "/help/how-to-guides/hidden-fields" },
  { label: "Mentions", icon: AtSignIcon, href: "/help/how-to-guides/mentions" },
]

export function NewFormStarter() {
  const router = useRouter()
  const [name, setName] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function createForm() {
    if (pending) return
    setPending(true)
    const result = await createFormAction({ name: name.trim() || undefined })
    if (!result.ok) {
      setPending(false)
      toast.error(result.error)
      return
    }
    toast.success("Draft form created")
    router.push(`/forms/${result.data.id}/edit`)
    router.refresh()
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex flex-wrap items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:justify-between">
        <nav className="hidden min-w-0 items-center gap-2 text-[15px] text-muted-foreground lg:flex">
          <Link href="/" aria-label="Home">
            <TallyMark />
          </Link>
          <ChevronRightIcon className="size-4 text-muted-foreground/70" />
          <Link href="/" className="hover:text-foreground">
            My workspace
          </Link>
          <ChevronRightIcon className="size-4 text-muted-foreground/70" />
          <span className="truncate">{name.trim() || "Untitled"}</span>
        </nav>
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="mr-1 h-6 rounded-sm px-2 text-[13px] font-medium text-muted-foreground"
          >
            Draft
          </Badge>
          <Button
            variant="ghost"
            size="lg"
            className="font-medium text-muted-foreground"
            disabled
            title="Create the form to preview it"
          >
            Preview
          </Button>
          <Button size="lg" disabled className="px-4 font-medium">
            Publish
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[700px] flex-1 px-4 pt-12 pb-24 sm:px-8 sm:pt-20">
        <input
          ref={inputRef}
          aria-label="Form title"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault()
              void createForm()
            }
          }}
          maxLength={200}
          placeholder="Form title"
          disabled={pending}
          className="w-full bg-transparent text-[36px] leading-tight font-bold tracking-tight text-foreground outline-none placeholder:text-foreground/25 disabled:opacity-60 sm:text-[44px]"
        />

        <div className="mt-9 flex flex-col gap-4 text-[16px] font-medium text-muted-foreground">
          <button
            type="button"
            onClick={() => void createForm()}
            disabled={pending}
            className="flex w-fit items-center gap-3 hover:text-foreground disabled:opacity-60"
          >
            {pending ? (
              <Loader2Icon className="size-[18px] animate-spin" strokeWidth={1.75} />
            ) : (
              <FileTextIcon className="size-[18px]" strokeWidth={1.75} />
            )}
            {pending ? "Creating your form..." : "Press Enter to start from scratch"}
          </button>
          <Link href="/templates" className="flex w-fit items-center gap-3 hover:text-foreground">
            <LayoutTemplateIcon className="size-[18px]" strokeWidth={1.75} />
            Use a template
          </Link>
        </div>

        <p className="mt-9 text-[17px] leading-8 text-foreground">
          Tally is a form builder that{" "}
          <span className="rounded-sm bg-highlight px-1 font-medium text-highlight-foreground">
            works like a doc
          </span>{" "}
          .
          <br />
          Just type a title above and press Enter to start building your form.
        </p>

        <div className="mt-14 grid gap-10 sm:grid-cols-2">
          <LinkColumn title="Get started" links={getStartedLinks} />
          <LinkColumn title="How-to guides" links={howToLinks} />
        </div>
      </main>
    </div>
  )
}

function LinkColumn({
  title,
  links,
}: {
  title: string
  links: { label: string; icon: React.ComponentType<React.ComponentProps<typeof SendIcon>>; href: string }[]
}) {
  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      <ul className="flex flex-col gap-4 text-[15px] text-muted-foreground">
        {links.map((link) => {
          const Icon = link.icon
          return (
            <li key={link.label}>
              <Link href={link.href} className="flex items-center gap-2.5 hover:text-foreground">
                <Icon className="size-[17px]" strokeWidth={1.75} />
                {link.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
