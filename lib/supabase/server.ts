import { createServerClient, type CookieOptions } from "@supabase/ssr"
import { io } from "next/cache"
import { cookies } from "next/headers"

import type { Database } from "@/lib/supabase/database.types"

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * Reads/writes the auth session from Next.js cookies.
 * Always create a new client per request — never cache it in a module variable.
 */
export async function createClient() {
  // Mark the read as request-time so prerendering suspends at the nearest Suspense
  // boundary instead of evaluating Supabase's internals (which read Date.now()).
  await io()
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from a Server Component where headers are read-only.
            // Safe to ignore when proxy.ts is refreshing the session.
          }
        },
      },
    }
  )
}
