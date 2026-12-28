"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CheckCircle2Icon, Loader2Icon, LogOutIcon, MailIcon } from "lucide-react"
import { toast } from "sonner"

import { signOutAction } from "@/app/actions/auth"
import { acceptInvitationAction } from "@/app/actions/members"
import { TallyMark } from "@/components/tally-mark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDate, titleCase } from "@/lib/format"

export type InviteView =
  | { state: "signed-out"; token: string; invalid?: boolean }
  | {
      state: "signed-in"
      token: string
      email: string
      invitation: { email: string; role: string; expires_at: string; created_at: string } | null
    }

export function InviteAccept({ view }: { view: InviteView }) {
  const router = useRouter()
  const [accepting, startAccepting] = React.useTransition()
  const [signingOut, startSigningOut] = React.useTransition()
  const [accepted, setAccepted] = React.useState(false)

  const next = `/invite/${view.token}`

  function accept() {
    startAccepting(async () => {
      const result = await acceptInvitationAction({ token: view.token })
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      setAccepted(true)
      toast.success("You've joined the workspace!")
      router.push("/")
      router.refresh()
    })
  }

  function signOut() {
    startSigningOut(async () => {
      await signOutAction()
      router.refresh()
    })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2 text-foreground">
        <TallyMark className="size-8" />
      </Link>

      <Card className="w-full max-w-[440px]">
        <CardHeader className="text-center">
          <CardTitle className="text-[24px] font-bold tracking-tight">
            {accepted ? "Welcome aboard!" : "Workspace invitation"}
          </CardTitle>
          <CardDescription>
            {accepted
              ? "Redirecting you to your workspace..."
              : "You've been invited to collaborate on TallyClone."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {view.state === "signed-out" && (
            <>
              {view.invalid ? (
                <p className="text-center text-sm text-destructive">
                  This invitation link is invalid. Ask a workspace admin to send a new one.
                </p>
              ) : (
                <p className="text-center text-sm leading-6 text-muted-foreground">
                  Sign in or create an account with the email address that received the invitation
                  to accept it.
                </p>
              )}
              <div className="flex flex-col gap-2">
                <Button
                  size="lg"
                  nativeButton={false}
                  render={<Link href={`/login?next=${encodeURIComponent(next)}`} />}
                >
                  Sign in to accept
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  nativeButton={false}
                  render={<Link href={`/signup?next=${encodeURIComponent(next)}`} />}
                >
                  Create an account
                </Button>
              </div>
            </>
          )}

          {view.state === "signed-in" && !accepted && (
            <>
              {view.invitation ? (
                <>
                  <div className="flex items-center gap-3 rounded-lg border bg-muted/40 px-3 py-3">
                    <span className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <MailIcon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{view.invitation.email}</p>
                      <p className="text-xs text-muted-foreground">
                        Invited {formatDate(view.invitation.created_at)} · Expires{" "}
                        {formatDate(view.invitation.expires_at)}
                      </p>
                    </div>
                    <Badge variant="secondary">{titleCase(view.invitation.role)}</Badge>
                  </div>
                  <p className="text-center text-xs text-muted-foreground">
                    Signed in as <span className="font-medium text-foreground">{view.email}</span>
                  </p>
                  <Button size="lg" disabled={accepting} onClick={accept}>
                    {accepting && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
                    {accepting ? "Joining..." : "Accept invitation"}
                  </Button>
                </>
              ) : (
                <p className="text-center text-sm leading-6 text-muted-foreground">
                  This invitation wasn&apos;t found for{" "}
                  <span className="font-medium text-foreground">{view.email}</span>, or it has
                  already been accepted, revoked or expired. Ask a workspace admin for a new invite
                  link.
                </p>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="mx-auto text-muted-foreground"
                disabled={signingOut}
                onClick={signOut}
              >
                {signingOut ? (
                  <Loader2Icon data-icon="inline-start" className="animate-spin" />
                ) : (
                  <LogOutIcon data-icon="inline-start" />
                )}
                Sign in with a different account
              </Button>
            </>
          )}

          {accepted && (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              <CheckCircle2Icon className="size-10 text-primary" strokeWidth={1.5} />
              <Button nativeButton={false} render={<Link href="/" />}>
                Go to dashboard
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
