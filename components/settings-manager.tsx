"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CameraIcon, CrownIcon, Loader2Icon, SparklesIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { deleteAccountAction, updateProfileAction } from "@/app/actions/settings"
import { updateWorkspaceAction } from "@/app/actions/workspaces"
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
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { initialsOf } from "@/lib/format"
import type { ProfileRow } from "@/lib/queries"
import type { Database } from "@/lib/supabase/database.types"

type WorkspaceRow = Database["public"]["Tables"]["workspaces"]["Row"]

const FREE_SUBMISSION_LIMIT = 5000

const languages = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
]

const languageItems = Object.fromEntries(languages.map((language) => [language.value, language.label]))

export function SettingsManager({
  profile,
  workspace,
  submissionsThisMonth,
}: {
  profile: ProfileRow
  workspace: WorkspaceRow
  submissionsThisMonth: number
}) {
  const router = useRouter()
  const [fullName, setFullName] = React.useState(profile.full_name)
  const [language, setLanguage] = React.useState(profile.language || "en")
  const [notifySubmissions, setNotifySubmissions] = React.useState(profile.notification_new_submissions)
  const [notifyMentions, setNotifyMentions] = React.useState(profile.notification_mentions)
  const [notifyDigest, setNotifyDigest] = React.useState(profile.notification_weekly_digest)
  const [notifyProduct, setNotifyProduct] = React.useState(profile.notification_product_updates)
  const [workspaceName, setWorkspaceName] = React.useState(workspace.name)
  const [showBranding, setShowBranding] = React.useState(workspace.show_branding)
  const [saving, startSaving] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = React.useState(false)
  const [deleting, startDeleting] = React.useTransition()

  const isPro = workspace.plan === "pro"
  const usagePercent = isPro
    ? 0
    : Math.min(100, Math.round((submissionsThisMonth / FREE_SUBMISSION_LIMIT) * 100))

  function save() {
    setError(null)
    if (fullName.trim().length === 0) {
      setError("Name is required")
      toast.error("Name is required")
      return
    }
    if (workspaceName.trim().length === 0) {
      setError("Workspace name is required")
      toast.error("Workspace name is required")
      return
    }
    startSaving(async () => {
      const profileResult = await updateProfileAction({
        fullName: fullName.trim(),
        language,
        notificationNewSubmissions: notifySubmissions,
        notificationMentions: notifyMentions,
        notificationWeeklyDigest: notifyDigest,
        notificationProductUpdates: notifyProduct,
      })
      if (!profileResult.ok) {
        setError(profileResult.error)
        toast.error(profileResult.error)
        return
      }
      const workspaceResult = await updateWorkspaceAction({
        name: workspaceName.trim(),
        showBranding,
      })
      if (!workspaceResult.ok) {
        setError(workspaceResult.error)
        toast.error(workspaceResult.error)
        return
      }
      toast.success("Settings saved")
      router.refresh()
    })
  }

  function deleteAccount() {
    startDeleting(async () => {
      const result = await deleteAccountAction()
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      setConfirmDelete(false)
      toast.success("Your account has been deleted")
      router.replace("/login")
      router.refresh()
    })
  }

  return (
    <PageShell
      title="Settings"
      description="Manage your profile, workspace details and how we keep you posted."
      actions={
        <Button size="lg" onClick={save} disabled={saving}>
          {saving && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
          {saving ? "Saving..." : "Save changes"}
        </Button>
      }
    >
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
          <CardDescription>
            This is how you appear to other members in the workspace.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar className="size-16">
              <AvatarFallback className="bg-avatar-bg text-xl font-medium text-avatar-foreground">
                {initialsOf(fullName || profile.email)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={() =>
                  toast.info("Profile photos are coming soon", {
                    description: "Your initials are shown for now.",
                  })
                }
              >
                <CameraIcon data-icon="inline-start" />
                Change photo
              </Button>
              <span className="text-xs text-muted-foreground">JPG or PNG, up to 2 MB.</span>
            </div>
          </div>

          <Separator />

          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
                <Input
                  id="profile-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={120}
                  aria-invalid={Boolean(error) && fullName.trim().length === 0}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="profile-email">Email address</FieldLabel>
                <Input id="profile-email" type="email" value={profile.email} readOnly disabled />
                <FieldDescription>Your sign-in email can&apos;t be changed here.</FieldDescription>
              </Field>
            </div>
            <Field className="max-w-[240px]">
              <FieldLabel htmlFor="profile-language">Language</FieldLabel>
              <Select
                items={languageItems}
                value={language}
                onValueChange={(value) => setLanguage(String(value ?? "en"))}
              >
                <SelectTrigger id="profile-language" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {languages.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Workspace</CardTitle>
          <CardDescription>Details shown on shared links, embeds and exports.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="workspace-name">Workspace name</FieldLabel>
                <Input
                  id="workspace-name"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  maxLength={80}
                  aria-invalid={Boolean(error) && workspaceName.trim().length === 0}
                />
                <FieldDescription>Shown in the sidebar and top bar.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="workspace-url">Workspace URL</FieldLabel>
                <Input id="workspace-url" value={`tallyclone.app/${workspace.slug}`} readOnly />
                <FieldDescription>Generated from your workspace name at creation.</FieldDescription>
              </Field>
            </div>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="workspace-branding">Show TallyClone branding</FieldLabel>
                <FieldDescription>
                  Display a small badge on published forms. Hidden automatically on Pro.
                </FieldDescription>
              </FieldContent>
              <Switch
                id="workspace-branding"
                checked={isPro ? false : showBranding}
                disabled={isPro}
                onCheckedChange={setShowBranding}
              />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notifications</CardTitle>
          <CardDescription>
            Choose which emails you want to receive at {profile.email}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="notify-submissions">Email notifications</FieldLabel>
                <FieldDescription>
                  Get an email every time someone submits one of your forms.
                </FieldDescription>
              </FieldContent>
              <Switch
                id="notify-submissions"
                checked={notifySubmissions}
                onCheckedChange={setNotifySubmissions}
              />
            </Field>
            <Separator />
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="notify-mentions">Mentions and comments</FieldLabel>
                <FieldDescription>
                  Be notified when a teammate mentions you on a form.
                </FieldDescription>
              </FieldContent>
              <Switch id="notify-mentions" checked={notifyMentions} onCheckedChange={setNotifyMentions} />
            </Field>
            <Separator />
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="notify-digest">Weekly summary</FieldLabel>
                <FieldDescription>
                  A Monday morning digest of submissions and views across your workspace.
                </FieldDescription>
              </FieldContent>
              <Switch id="notify-digest" checked={notifyDigest} onCheckedChange={setNotifyDigest} />
            </Field>
            <Separator />
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="notify-product">Product updates</FieldLabel>
                <FieldDescription>
                  Occasional emails about new features and improvements.
                </FieldDescription>
              </FieldContent>
              <Switch id="notify-product" checked={notifyProduct} onCheckedChange={setNotifyProduct} />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CrownIcon className="size-4 text-muted-foreground" />
            Plan and usage
          </CardTitle>
          <CardDescription>
            You are currently on the {isPro ? "Pro" : "Free"} plan.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Progress value={usagePercent} className="gap-2">
              <div className="flex w-full items-baseline justify-between text-sm">
                <span className="font-medium">Submissions this month</span>
                <span className="text-muted-foreground tabular-nums">
                  {isPro
                    ? `${submissionsThisMonth.toLocaleString()} · unlimited`
                    : `${submissionsThisMonth.toLocaleString()} of ${FREE_SUBMISSION_LIMIT.toLocaleString()}`}
                </span>
              </div>
            </Progress>
            <p className="text-xs text-muted-foreground">Resets on the 1st of every month.</p>
          </div>
          <Separator />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-normal">
                {isPro ? "Pro" : "Free"}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {isPro ? "Unlimited forms · priority support" : "Unlimited forms · 1 workspace member seat"}
              </span>
            </div>
            {isPro ? (
              <Button variant="outline" nativeButton={false} render={<Link href="/pro" />}>
                Manage plan
              </Button>
            ) : (
              <Button nativeButton={false} render={<Link href="/pro" />}>
                <SparklesIcon data-icon="inline-start" />
                Upgrade to Pro
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <PageSection title="Danger zone">
        <Card className="border-destructive/25">
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Delete account</p>
              <p className="text-sm text-muted-foreground">
                Permanently delete your account, forms and submissions. This cannot be undone.
              </p>
            </div>
            <Button
              variant="destructive"
              className="border border-destructive/25"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2Icon data-icon="inline-start" />
              Delete account
            </Button>
          </CardContent>
        </Card>
      </PageSection>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes your profile, any workspaces you own, and all of their forms
              and submissions. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleting}
              onClick={() => deleteAccount()}
            >
              Delete account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageShell>
  )
}
