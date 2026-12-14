import type { ReactNode } from "react";
import { ShoppingBag } from "lucide-react";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col px-6 sm:px-10">
      <header className="flex h-20 items-center gap-2.5 text-sm font-semibold tracking-tight">
        <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background">
          <ShoppingBag className="size-4" aria-hidden="true" />
        </span>{" "}
        Commerce Assistant
      </header>
      <div className="flex flex-1 items-center justify-center pb-24">
        <section className="w-full max-w-sm">{children}</section>
      </div>
      <footer className="pb-7 text-xs text-muted-foreground">
        A conversation-first shopping experience.
      </footer>
    </main>
  );
}
