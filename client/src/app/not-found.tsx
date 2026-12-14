import Link from "next/link";

export default function NotFound() {
  return <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center"><h1 className="text-2xl font-semibold tracking-tight">Page not found</h1><p className="text-sm text-muted-foreground">We couldn’t find that page.</p><Link className="text-sm font-medium text-primary underline underline-offset-4" href="/">Return to the assistant</Link></main>;
}
