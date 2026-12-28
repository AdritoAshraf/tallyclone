"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CheckCircle2Icon, Loader2Icon } from "lucide-react"
import { toast } from "sonner"

import { signUpAction } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function SignupForm({ next }: { next: string }) {
  const router = useRouter()
  const [pending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)
  const [needsConfirmation, setNeedsConfirmation] = React.useState(false)
  const [confirmationEmail, setConfirmationEmail] = React.useState("")

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const fullName = String(formData.get("fullName") ?? "")
    const email = String(formData.get("email") ?? "")
    const password = String(formData.get("password") ?? "")
    setError(null)
    startTransition(async () => {
      const result = await signUpAction({ fullName, email, password })
      if (!result.ok) {
        setError(result.error)
        toast.error(result.error)
        return
      }
      if (result.data.needsConfirmation) {
        setConfirmationEmail(email)
        setNeedsConfirmation(true)
        toast.success("Account created! Check your inbox to confirm your email.")
        return
      }
      toast.success("Account created. Welcome to TallyClone!")
      const target = next.startsWith("/") && !next.startsWith("//") ? next : "/"
      router.replace(target)
      router.refresh()
    })
  }

  if (needsConfirmation) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-tag-input-bg text-tag-input-fg">
          <CheckCircle2Icon className="size-6" />
        </span>
        <div>
          <p className="text-[17px] font-semibold">Confirm your email</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            We sent a confirmation link to{" "}
            <span className="font-medium text-foreground">{confirmationEmail}</span>. Click it
            to activate your account, then log in.
          </p>
        </div>
        <Button className="w-full" size="lg" nativeButton={false} render={<Link href="/login" />}>
          Go to login
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="signup-name">Full name</FieldLabel>
          <Input
            id="signup-name"
            name="fullName"
            autoComplete="name"
            placeholder="Chelsea"
            required
            disabled={pending}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="signup-email">Email address</FieldLabel>
          <Input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            disabled={pending}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="signup-password">Password</FieldLabel>
          <Input
            id="signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            minLength={8}
            required
            disabled={pending}
          />
          <FieldDescription>Use 8 characters or more.</FieldDescription>
        </Field>
        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <Loader2Icon data-icon="inline-start" className="animate-spin" />}
          {pending ? "Creating account..." : "Create account"}
        </Button>
      </FieldGroup>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={next && next !== "/" ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="font-medium text-primary hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  )
}
