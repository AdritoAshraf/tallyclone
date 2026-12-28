import { ZodError } from "zod"

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string }

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data }
}

export function fail(error: string): ActionResult<never> {
  return { ok: false, error }
}

type PostgrestLikeError = {
  message?: string
  code?: string
  details?: string
}

/** Turns Supabase/Postgres/Zod errors into a short, user-facing message. */
export function actionError(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): ActionResult<never> {
  if (error instanceof ZodError) {
    return fail(error.issues[0]?.message ?? "Please check the values you entered.")
  }

  const pg = error as PostgrestLikeError | null
  if (pg && typeof pg === "object" && typeof pg.code === "string") {
    switch (pg.code) {
      case "23505":
        return fail("That value already exists. Try a different one.")
      case "23503":
        return fail("A related record is missing or still in use.")
      case "23514":
        return fail("Some of the values are not valid. Please check and try again.")
      case "42501":
      case "PGRST301":
      case "PGRST302":
        return fail("You don't have permission to do that.")
      case "PGRST116":
        return fail("That item no longer exists or you don't have access to it.")
      case "22023":
        return fail("Some of the submitted values are invalid.")
    }
    if (pg.message) {
      // Custom RPC exceptions (e.g. "This form is not accepting submissions").
      if (pg.message.startsWith("This form") || pg.message.startsWith("Invitation")) {
        return fail(pg.message)
      }
    }
  }

  if (error instanceof Error && error.message) {
    if (error.message === "NEXT_REDIRECT") throw error
    return fail(error.message)
  }

  return fail(fallback)
}
