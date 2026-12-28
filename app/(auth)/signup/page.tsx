import { Suspense } from "react"

import { AuthCard } from "@/components/auth/auth-card"
import { SignupForm } from "@/components/auth/signup-form"

export const metadata = { title: "Sign up · TallyClone" }

async function SignupContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/"

  return (
    <AuthCard title="Create your account" subtitle="Start building forms that work like a doc.">
      <SignupForm next={safeNext} />
    </AuthCard>
  )
}

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  return (
    <Suspense fallback={null}>
      <SignupContent searchParams={searchParams} />
    </Suspense>
  )
}
