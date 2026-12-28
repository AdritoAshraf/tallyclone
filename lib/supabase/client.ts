import { createBrowserClient } from "@supabase/ssr"

import type { Database } from "@/lib/supabase/database.types"

/**
 * Supabase client for Client Components and browser code.
 * Uses the public anon key; every query is constrained by RLS.
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
