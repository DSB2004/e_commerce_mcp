"use client";

import "./globals.css";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en"><body><main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center"><h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1><p className="text-sm text-muted-foreground">Please try again.</p><button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" onClick={reset}>Try again</button></main></body></html>;
}
