"use client"

import * as React from "react"

const subscribe = () => () => {}

/** Returns the browser origin on the client and an empty string during SSR/hydration. */
export function useOrigin() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.location.origin,
    () => ""
  )
}
