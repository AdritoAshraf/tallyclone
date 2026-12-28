import { Suspense } from "react"

import { AuthCard } from "@/components/auth/auth-card"
import { LoginForm } from "@/components/auth/login-form"

export const metadata = { title: "Log in · TallyClone" }

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const { next, error } = await searchParams
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/"

  return (
    <AuthCard title="Log in to TallyClone" subtitle="Welcome back! Enter your details to continue.">
      {error === "confirmation" && (
        <p
          role="alert"
          className="mb-5 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          That confirmation link is invalid or has expired. Try logging in or sign up again.
        </p>
      )}
      <LoginForm next={safeNext} />
    </AuthCard>
  )
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  return (
    <Suspense fallback={null}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  )
}
