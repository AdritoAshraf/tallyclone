"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CheckCircle2Icon,
  ClockIcon,
  CopyIcon,
  EllipsisIcon,
  GlobeIcon,
  Loader2Icon,
  LockIcon,
  RefreshCwIcon,
  SparklesIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import {
  addDomainAction,
  removeDomainAction,
  verifyDomainAction,
} from "@/app/actions/domains"
import { PageSection, PageShell } from "@/components/page-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate } from "@/lib/format"
import type { DomainRow, DomainWithCount } from "@/lib/queries"
import { cn } from "@/lib/utils"

const CNAME_TARGET = "cname.tally.so"

const statusStyles: Record<DomainRow["status"], string> = {
  active: "bg-tag-input-bg text-tag-input-fg",
  pending_dns: "bg-tag-dashboard-bg text-tag-dashboard-fg",
  action_required: "bg-destructive/10 text-destructive",
}

const statusLabels: Record<DomainRow["status"], string> = {
  active: "Active",
  pending_dns: "Pending DNS",
  action_required: "Action required",
}

async function copyText(text: string, message: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(message)
  } catch {
    toast.error("Could not copy to clipboard.")
  }
}

export function DomainsManager({
  domains,
  workspaceName,
}: {
  domains: DomainWithCount[]
  workspaceName: string
}) {
  const router = useRouter()
  const [domainInput, setDomainInput] = React.useState("")
  const [adding, startAdding] = React.useTransition()
  const [addError, setAddError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)

  function addDomain(event: React.FormEvent) {
    event.preventDefault()
    setAddError(null)
    startAdding(async () => {
      const result = await addDomainAction({ domain: domainInput })
      if (!result.ok) {
        setAddError(result.error)
        toast.error(result.error)
        return
      }
      setDomainInput("")
      toast.success(`${result.data.domain} added`, {
        description: "Now add the CNAME record shown below in your DNS provider.",
      })
      router.refresh()
    })
  }

  async function verify(domain: DomainWithCount) {
    setBusy(`verify-${domain.id}`)
    const result = await verifyDomainAction({ id: domain.id })
    setBusy(null)
    if (!result.ok) {
      toast.error(result.error, { duration: 7000 })
      return
    }
    toast.success(
      domain.status === "active"
        ? "Domain is already verified"
        : `${domain.domain} verified! SSL certificate issued.`
    )
    router.refresh()
  }

  async function remove(domain: DomainWithCount) {
    setBusy(`remove-${domain.id}`)
    const result = await removeDomainAction({ id: domain.id })
    setBusy(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(`${domain.domain} removed`)
    router.refresh()
  }

  function dnsRecordText(domain: DomainWithCount) {
    return `CNAME ${domain.domain.split(".")[0]} ${CNAME_TARGET}`
  }

  return (
    <PageShell
      title="Domains"
      description="Connect custom domains so your forms open on your own web address. SSL certificates are issued and renewed automatically."
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Connect a domain</CardTitle>
          <CardDescription>
            Enter a subdomain you control, then add the DNS record we give you.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <form onSubmit={addDomain} className="flex flex-col gap-3 sm:flex-row" noValidate>
            <InputGroup className="h-9 flex-1">
              <InputGroupAddon>
                <GlobeIcon />
              </InputGroupAddon>
              <InputGroupInput
                aria-label="Domain name"
                placeholder="forms.yourcompany.com"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                aria-invalid={Boolean(addError)}
                disabled={adding}
              />
            </InputGroup>
            <Button type="submit" size="lg" className="sm:w-auto" disabled={adding}>
              {adding && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
              {adding ? "Adding..." : "Add domain"}
            </Button>
          </form>
          {addError && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {addError}
            </p>
          )}
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <LockIcon className="size-3.5" />
            Custom domains are available on Pro plans.{" "}
            <Link href="/pro" className="font-medium text-primary hover:underline">
              Upgrade to unlock
            </Link>
          </p>
        </CardContent>
      </Card>

      <PageSection
        title="Your domains"
        description={`${domains.length} ${domains.length === 1 ? "domain" : "domains"} connected to ${workspaceName}.`}
      >
        {domains.length === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
            No custom domains yet. Add one above to serve your forms on your own address.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {domains.map((domain) => {
              const verifying = busy === `verify-${domain.id}`
              const removing = busy === `remove-${domain.id}`
              const pending = domain.status !== "active"
              return (
                <Card key={domain.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-foreground/70">
                          <GlobeIcon className="size-5" />
                        </span>
                        <div>
                          <CardTitle className="text-base font-semibold">{domain.domain}</CardTitle>
                          <CardDescription className="mt-0.5">
                            Added {formatDate(domain.added_at)} · {domain.linkedForms} linked{" "}
                            {domain.linkedForms === 1 ? "form" : "forms"}
                            {domain.status === "active" && domain.ssl_status === "issued"
                              ? " · SSL active"
                              : ""}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          className={cn(
                            "h-[22px] rounded-sm px-1.5 text-[13px] font-medium",
                            statusStyles[domain.status]
                          )}
                        >
                          {domain.status === "active" ? (
                            <CheckCircle2Icon className="size-3" />
                          ) : (
                            <ClockIcon className="size-3" />
                          )}
                          {statusLabels[domain.status]}
                        </Badge>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Actions for ${domain.domain}`}
                                className="text-muted-foreground"
                                disabled={verifying || removing}
                              />
                            }
                          >
                            {verifying || removing ? (
                              <Loader2Icon className="animate-spin" />
                            ) : (
                              <EllipsisIcon />
                            )}
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuGroup>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.preventDefault()
                                  void verify(domain)
                                }}
                              >
                                <RefreshCwIcon />
                                Recheck verification
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.preventDefault()
                                  void copyText(dnsRecordText(domain), "DNS record copied")
                                }}
                              >
                                <CopyIcon />
                                Copy DNS record
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={(e) => {
                                  e.preventDefault()
                                  void remove(domain)
                                }}
                              >
                                <Trash2Icon />
                                Remove domain
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardHeader>

                  {pending && (
                    <CardContent className="flex flex-col gap-4">
                      <div className="rounded-lg border bg-muted/40 p-4">
                        <p className="mb-3 text-sm font-medium">DNS record to add</p>
                        <Table>
                          <TableHeader>
                            <TableRow className="hover:bg-transparent">
                              <TableHead className="h-8 px-0 font-normal text-muted-foreground">Type</TableHead>
                              <TableHead className="h-8 font-normal text-muted-foreground">Name</TableHead>
                              <TableHead className="h-8 font-normal text-muted-foreground">Value</TableHead>
                              <TableHead className="h-8 pr-0 text-right font-normal text-muted-foreground">
                                Status
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            <TableRow className="hover:bg-transparent">
                              <TableCell className="px-0 font-mono text-[13px]">CNAME</TableCell>
                              <TableCell className="font-mono text-[13px]">
                                {domain.domain.split(".")[0]}
                              </TableCell>
                              <TableCell className="font-mono text-[13px]">{CNAME_TARGET}</TableCell>
                              <TableCell className="pr-0 text-right">
                                <Badge variant="outline" className="font-normal text-muted-foreground">
                                  Waiting
                                </Badge>
                              </TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button size="sm" disabled={verifying} onClick={() => void verify(domain)}>
                          {verifying ? (
                            <Loader2Icon data-icon="inline-start" className="animate-spin" />
                          ) : (
                            <RefreshCwIcon data-icon="inline-start" />
                          )}
                          {verifying ? "Checking DNS..." : "Check again"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void copyText(dnsRecordText(domain), "DNS record copied")}
                        >
                          <CopyIcon data-icon="inline-start" />
                          Copy record
                        </Button>
                        <span className="text-xs text-muted-foreground">
                          Verification usually takes a few minutes and up to 48 hours.
                        </span>
                      </div>
                    </CardContent>
                  )}
                </Card>
              )
            })}
          </div>
        )}
      </PageSection>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">How it works</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-4">
              {[
                ["Add your domain", "Enter a subdomain such as forms.yourcompany.com above."],
                ["Update DNS", "Create the CNAME record we show in your DNS provider."],
                ["Wait for verification", "Click Check again and we verify DNS and issue an SSL certificate."],
              ].map(([title, description], index) => (
                <li key={title} className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-highlight text-xs font-semibold text-highlight-foreground">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-sm text-muted-foreground">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link
              href="/help/how-to-guides/custom-domains"
              className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
            >
              Read the custom domains guide
            </Link>
          </CardContent>
        </Card>

        <Card className="border-pink-link/20 bg-pink-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <SparklesIcon className="size-4 text-pink-link" />
              Unlock unlimited domains
            </CardTitle>
            <CardDescription>
              Pro plans include unlimited custom domains, no TallyClone branding and priority
              support.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button nativeButton={false} render={<Link href="/pro" />}>
              Discover Pro
            </Button>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  )
}
