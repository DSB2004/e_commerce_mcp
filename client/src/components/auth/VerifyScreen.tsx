"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { loginAction, verifyOtpAction } from "@/actions/auth";

const subscribe = () => () => {};
const readEmail = () => sessionStorage.getItem("login_email");
const serverEmail = () => undefined;

export function VerifyScreen() {
  const router = useRouter();
  const verified = useRef(false);
  const email = useSyncExternalStore(subscribe, readEmail, serverEmail);
  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => { if (email === null && !verified.current) router.replace("/login"); }, [email, router]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !email) return;
    setPending(true); setError(""); setNotice("");
    try { const result = await verifyOtpAction(email, otp); if (!result.ok) { setError(result.message); return; } verified.current = true; setOtp(""); const destination = sessionStorage.getItem("login_return_to"); sessionStorage.removeItem("login_return_to"); window.location.replace(destination && /^\/chat\/session_[a-zA-Z0-9-]+$/.test(destination) ? destination : "/chat"); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to complete your request."); }
    finally { setPending(false); }
  }
  async function resend() {
    if (pending || !email) return;
    setPending(true); setError(""); setNotice("");
    try { const result = await loginAction(email); if (!result.ok) { setError(result.message); return; } setOtp(""); setNotice("A new code has been requested."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to resend code."); }
    finally { setPending(false); }
  }
  if (!email) return <p role="status" className="text-sm text-muted-foreground">Loading…</p>;
  return <>
    <Button variant="ghost" size="sm" className="-ml-2 mb-7 text-muted-foreground" onClick={() => router.push("/login")} disabled={pending}><ArrowLeft /> Change email</Button>
    <h1 className="text-2xl font-semibold tracking-tight">Check your email</h1>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">Enter the six-digit code for <span className="font-medium text-foreground">{email}</span>.</p>
    <form className="mt-8 space-y-5" onSubmit={submit}>
      <div className="space-y-2"><label htmlFor="otp" className="text-sm font-medium">Verification code</label><InputOTP id="otp" maxLength={6} value={otp} onChange={setOtp} pattern="[0-9]*" autoComplete="one-time-code" disabled={pending} required><InputOTPGroup>{Array.from({ length: 6 }, (_, index) => <InputOTPSlot className="h-11 w-11 text-base" key={index} index={index} />)}</InputOTPGroup></InputOTP></div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
      <Button type="submit" className="h-11 w-full" disabled={pending || otp.length !== 6}>{pending ? "Please wait…" : "Verify code"}<ArrowRight /></Button>
    </form>
    <Button variant="link" className="mt-4 px-0 text-muted-foreground" disabled={pending} onClick={() => void resend()}>Resend code</Button>
  </>;
}
