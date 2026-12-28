"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  EllipsisIcon,
  Link2Icon,
  Loader2Icon,
  MailIcon,
  SendIcon,
  ShieldCheckIcon,
  UserMinusIcon,
  UserRoundPlusIcon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"

import {
  inviteMemberAction,
  removeMemberAction,
  resendInvitationAction,
  revokeInvitationAction,
  updateMemberRoleAction,
} from "@/app/actions/members"
import { PageSection, PageShell } from "@/components/page-shell"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
import { Field, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate, formatRelative, initialsOf, titleCase } from "@/lib/format"
import { useOrigin } from "@/lib/use-origin"
import type { InvitationRow, MemberWithProfile } from "@/lib/queries"
import { cn } from "@/lib/utils"

const roleDescriptions = [
  {
    role: "Admin",
    description: "Full access to forms, members, domains and billing.",
  },
  {
    role: "Editor",
    description: "Can create, edit, publish and share forms in the workspace.",
  },
  {
    role: "Viewer",
    description: "Can view forms and submissions but cannot make changes.",
  },
]

type ManageRole = "admin" | "editor" | "viewer"

const roleItems: Record<string, string> = { admin: "Admin", editor: "Editor", viewer: "Viewer" }

function daysUntil(date: string) {
  return Math.max(0, Math.ceil((new Date(date).getTime() - Date.now()) / (24 * 60 * 60 * 1000)))
}

async function copyText(text: string, successMessage: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(successMessage)
  } catch {
    toast.error("Could not copy to clipboard.")
  }
}

export function MembersManager({
  members,
  invitations,
  workspaceName,
  currentUserId,
  currentRole,
}: {
  members: MemberWithProfile[]
  invitations: InvitationRow[]
  workspaceName: string
  currentUserId: string
  currentRole: string
}) {
  const router = useRouter()
  const canManage = currentRole === "owner" || currentRole === "admin"
  const emailInputRef = React.useRef<HTMLInputElement>(null)

  const [email, setEmail] = React.useState("")
  const [inviteRole, setInviteRole] = React.useState<ManageRole>("editor")
  const [inviting, startInviting] = React.useTransition()
  const [inviteError, setInviteError] = React.useState<string | null>(null)
  const [lastInviteLink, setLastInviteLink] = React.useState<{ email: string; url: string } | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)
  const origin = useOrigin()
  const [confirmRemove, setConfirmRemove] = React.useState<MemberWithProfile | null>(null)

  function invite(event: React.FormEvent) {
    event.preventDefault()
    setInviteError(null)
    startInviting(async () => {
      const result = await inviteMemberAction({ email, role: inviteRole })
      if (!result.ok) {
        setInviteError(result.error)
        toast.error(result.error)
        return
      }
      const url = `${window.location.origin}/invite/${result.data.token}`
      setLastInviteLink({ email: result.data.email, url })
      setEmail("")
      toast.success(`Invitation sent to ${result.data.email}`, {
        description: "Share the invite link with them so they can join.",
      })
      router.refresh()
    })
  }

  async function changeRole(member: MemberWithProfile, role: string) {
    setBusy(`role-${member.id}`)
    const result = await updateMemberRoleAction({ memberId: member.id, role })
    setBusy(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(`Role updated to ${titleCase(role)}`)
    router.refresh()
  }

  async function removeMember(member: MemberWithProfile) {
    setBusy(`remove-${member.id}`)
    const result = await removeMemberAction({ memberId: member.id })
    setBusy(null)
    setConfirmRemove(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(`${memberName(member)} was removed from the workspace`)
    if (member.user_id === currentUserId) {
      router.push("/")
    }
    router.refresh()
  }

  async function resend(invite: InvitationRow) {
    setBusy(`resend-${invite.id}`)
    const result = await resendInvitationAction({ id: invite.id })
    setBusy(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(`Invitation to ${invite.email} extended for 7 more days`)
    router.refresh()
  }

  async function revoke(invite: InvitationRow) {
    setBusy(`revoke-${invite.id}`)
    const result = await revokeInvitationAction({ id: invite.id })
    setBusy(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(`Invitation for ${invite.email} revoked`)
    router.refresh()
  }

  function memberName(member: MemberWithProfile) {
    if (member.user_id === currentUserId) return "You"
    return member.profile?.full_name || member.profile?.email.split("@")[0] || "Workspace member"
  }

  function memberEmail(member: MemberWithProfile) {
    return member.profile?.email || "No email on file"
  }

  return (
    <PageShell
      title="Members"
      description="Manage who can access this workspace and what they can do. Members can collaborate on every form in the workspace."
      actions={
        canManage ? (
          <Button
            size="lg"
            onClick={() => {
              emailInputRef.current?.focus()
              emailInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
            }}
          >
            <UserRoundPlusIcon data-icon="inline-start" />
            Invite member
          </Button>
        ) : undefined
      }
    >
      {canManage && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Invite people</CardTitle>
            <CardDescription>
              Create an invitation for a teammate. They will join this workspace when they accept
              the invite link.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <form onSubmit={invite} className="flex flex-col gap-3 sm:flex-row sm:items-end" noValidate>
              <Field className="flex-1">
                <FieldLabel htmlFor="invite-email" className="sr-only">
                  Email address
                </FieldLabel>
                <InputGroup className="h-9">
                  <InputGroupAddon>
                    <MailIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    ref={emailInputRef}
                    id="invite-email"
                    type="email"
                    placeholder="colleague@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(inviteError)}
                  />
                </InputGroup>
              </Field>
              <Field className="sm:w-[140px]">
                <FieldLabel htmlFor="invite-role" className="sr-only">
                  Role
                </FieldLabel>
                <Select
                  items={roleItems}
                  value={inviteRole}
                  onValueChange={(value) => setInviteRole((value ?? "editor") as ManageRole)}
                >
                  <SelectTrigger id="invite-role" className="h-9 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="editor">Editor</SelectItem>
                      <SelectItem value="viewer">Viewer</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Button type="submit" size="lg" className="sm:w-auto" disabled={inviting}>
                {inviting ? (
                  <Loader2Icon data-icon="inline-start" className="animate-spin" />
                ) : (
                  <SendIcon data-icon="inline-start" />
                )}
                {inviting ? "Sending..." : "Send invite"}
              </Button>
            </form>
            {inviteError && (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {inviteError}
              </p>
            )}
            {lastInviteLink && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-sm">
                <span className="text-muted-foreground">Invite link for {lastInviteLink.email}:</span>
                <code className="min-w-0 flex-1 truncate text-xs">{lastInviteLink.url}</code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void copyText(lastInviteLink.url, "Invite link copied")}
                >
                  <Link2Icon data-icon="inline-start" />
                  Copy link
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <PageSection
        title="Workspace members"
        description={`${members.length} ${members.length === 1 ? "person has" : "people have"} access to ${workspaceName}.`}
      >
        <Card className="overflow-x-auto py-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 py-3 pl-4 font-normal text-muted-foreground">Member</TableHead>
                <TableHead className="h-11 py-3 font-normal text-muted-foreground">Role</TableHead>
                <TableHead className="h-11 py-3 font-normal text-muted-foreground">Status</TableHead>
                <TableHead className="h-11 py-3 font-normal text-muted-foreground">Last active</TableHead>
                <TableHead className="h-11 py-3 font-normal text-muted-foreground">Joined</TableHead>
                <TableHead className="h-11 w-10 py-3 pr-4">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => {
                const name = memberName(member)
                const isSelf = member.user_id === currentUserId
                const isOwner = member.role === "owner"
                const roleBusy = busy === `role-${member.id}`
                return (
                  <TableRow key={member.id}>
                    <TableCell className="py-3 pl-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-avatar-bg text-xs font-medium text-avatar-foreground">
                            {initialsOf(member.profile?.full_name || memberEmail(member))}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {name}
                            {isSelf && (
                              <span className="ml-1.5 text-xs font-normal text-muted-foreground">(you)</span>
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground">{memberEmail(member)}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      {isOwner || !canManage ? (
                        <Badge variant="secondary" className="font-normal">
                          {isOwner && <ShieldCheckIcon />}
                          {titleCase(member.role)}
                        </Badge>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <Select
                            items={roleItems}
                            value={member.role}
                            disabled={roleBusy}
                            onValueChange={(value) => value && void changeRole(member, String(value))}
                          >
                            <SelectTrigger
                              aria-label={`Role for ${name}`}
                              size="sm"
                              className="w-[108px] text-[13px]"
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="editor">Editor</SelectItem>
                                <SelectItem value="viewer">Viewer</SelectItem>
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                          {roleBusy && <Loader2Icon className="size-3.5 animate-spin text-muted-foreground" />}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <span className="inline-flex items-center gap-1.5 text-[13px] text-foreground/80">
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            member.status === "active" ? "bg-tag-input-fg" : "bg-destructive"
                          )}
                        />
                        {titleCase(member.status)}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 text-muted-foreground">
                      {isSelf ? "Active now" : formatRelative(member.last_active_at)}
                    </TableCell>
                    <TableCell className="py-3 text-muted-foreground">
                      {formatDate(member.joined_at)}
                    </TableCell>
                    <TableCell className="py-3 pr-4 text-right">
                      {(canManage && !isOwner) || (isSelf && !isOwner) ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Actions for ${name}`}
                                className="text-muted-foreground"
                                disabled={busy === `remove-${member.id}`}
                              />
                            }
                          >
                            {busy === `remove-${member.id}` ? (
                              <Loader2Icon className="animate-spin" />
                            ) : (
                              <EllipsisIcon />
                            )}
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuGroup>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.preventDefault()
                                  void copyText(memberEmail(member), "Email address copied")
                                }}
                              >
                                <MailIcon />
                                Copy email address
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                            {canManage && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuGroup>
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={(e) => {
                                      e.preventDefault()
                                      setConfirmRemove(member)
                                    }}
                                  >
                                    <UserMinusIcon />
                                    Remove from workspace
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : null}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      </PageSection>

      <PageSection
        title="Pending invitations"
        description="Invitations expire after 7 days. You can copy the invite link, resend or revoke them at any time."
      >
        {invitations.length === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
            No pending invitations.
          </p>
        ) : (
          <Card className="overflow-hidden py-0">
            <ul className="divide-y">
              {invitations.map((invite) => {
                const days = daysUntil(invite.expires_at)
                const url = `${origin || "https://tallyclone.app"}/invite/${invite.token}`
                const busyResend = busy === `resend-${invite.id}`
                const busyRevoke = busy === `revoke-${invite.id}`
                return (
                  <li key={invite.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
                    <span className="flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <MailIcon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{invite.email}</p>
                      <p className="text-xs text-muted-foreground">
                        Sent {formatRelative(invite.created_at)} ·{" "}
                        {days === 0 ? "Expires today" : `Expires in ${days} ${days === 1 ? "day" : "days"}`}
                      </p>
                    </div>
                    <Badge variant="outline" className="font-normal text-muted-foreground">
                      {titleCase(invite.role)}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Copy invite link"
                        onClick={() => void copyText(url, `Invite link for ${invite.email} copied`)}
                      >
                        <Link2Icon data-icon="inline-start" />
                        Copy link
                      </Button>
                      {canManage && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busyResend}
                            onClick={() => void resend(invite)}
                          >
                            {busyResend && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
                            Resend
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Revoke invite for ${invite.email}`}
                            className="text-muted-foreground hover:text-destructive"
                            disabled={busyRevoke}
                            onClick={() => void revoke(invite)}
                          >
                            {busyRevoke ? <Loader2Icon className="animate-spin" /> : <XIcon />}
                          </Button>
                        </>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </Card>
        )}
      </PageSection>

      <PageSection title="Roles and permissions">
        <div className="grid gap-4 sm:grid-cols-3">
          {roleDescriptions.map((item) => (
            <Card key={item.role}>
              <CardHeader>
                <CardTitle className="text-base">{item.role}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </PageSection>

      <AlertDialog open={confirmRemove !== null} onOpenChange={(open) => !open && setConfirmRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this member?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmRemove
                ? `${memberName(confirmRemove)} will immediately lose access to ${workspaceName}. Their forms remain in the workspace.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => confirmRemove && void removeMember(confirmRemove)}
            >
              Remove member
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageShell>
  )
}
