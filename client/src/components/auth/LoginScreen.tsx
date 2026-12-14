"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginAction } from "@/actions/auth";

export function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const result = await loginAction(email.trim());
      if (!result.ok) { setError(result.message); return; }
      sessionStorage.setItem("login_email", email.trim());
      router.push("/verify");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to complete your request.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        Welcome to a better way to shop.
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Find what you need, with a little help along the way. Sign in to get
        started.
      </p>
      <form className="mt-8 space-y-5" onSubmit={submit}>
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email address
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={pending}
            className="h-11"
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="h-11 w-full" disabled={pending}>
          {pending ? "Please wait…" : "Continue with email"}
          <ArrowRight />
        </Button>
      </form>
    </>
  );
}
