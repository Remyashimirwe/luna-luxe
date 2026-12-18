"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, ChevronLeftIcon, GemIcon, LockIcon, ShieldIcon } from "@/components/ui/icons";
import { getPostSignInDestination } from "@/lib/auth-redirect";

type AuthPageProps = {
  mode: "sign-in" | "sign-up";
};

export function AuthPage({ mode }: AuthPageProps) {
  const isSignUp = mode === "sign-up";
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    try {
      if (isSignUp) {
        const response = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: String(formData.get("name") ?? ""),
            email,
            password,
          }),
        });
        const result = await response.json().catch(() => null) as { error?: string } | null;

        if (!response.ok) {
          setError(result?.error ?? "Unable to create your account right now.");
          return;
        }
      }

      const result = await signIn("credentials", { email, password, redirect: false });
      if (result?.error) {
        setError(
          isSignUp
            ? "Your account was created, but automatic sign-in failed. Please sign in."
            : "We couldn't sign you in with those details.",
        );
        return;
      }

      const refreshedSession = await update();
      const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
      const destination = getPostSignInDestination(callbackUrl, refreshedSession?.user?.isAdmin === true);
      router.replace(destination);
      router.refresh();
    } catch {
      setError("Account access is temporarily unavailable. Please try again later.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main id="main" className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(104,216,230,0.12),transparent_48%)]" />
      <div className="relative w-full max-w-5xl overflow-hidden rounded-[2rem] border border-hairline bg-card shadow-[0_30px_100px_-50px_rgba(104,216,230,0.24)]">
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4 sm:px-8">
          <Link href="/" aria-label="LUNA-LUXE home" className="inline-flex items-center gap-3">
            <Image src="/logo.jpeg" alt="" width={42} height={42} className="size-10 rounded-xl border border-gold/30 object-cover" />
            <span className="font-display text-sm tracking-[0.16em] text-cream">LUNA·LUXE</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 text-xs text-mist transition hover:text-champagne">
            <ChevronLeftIcon className="size-4" />
            Home
          </Link>
        </div>

        <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
          <section className="grain relative flex min-h-[220px] flex-col justify-between overflow-hidden p-6 sm:p-9 lg:min-h-[520px] lg:p-10">
            <div className="absolute inset-0 bg-gradient-to-br from-[#0d2132] via-panel to-ink" />
            <div aria-hidden className="pointer-events-none absolute -right-20 top-8 size-72 rounded-full border border-gold/15" />
            <div aria-hidden className="pointer-events-none absolute -right-8 top-20 size-48 rounded-full border border-gold/20" />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(169,168,255,0.14),transparent_42%)]" />
            <span className="relative z-10 grid size-14 place-items-center rounded-2xl border border-gold/35 bg-ink/60 text-champagne shadow-[0_0_40px_-16px_rgba(104,216,230,0.7)]">
              <GemIcon className="size-7 text-rose-gold" />
            </span>
            <div className="relative z-10 mt-10 max-w-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory">LUNA·LUXE</p>
              <p className="mt-3 font-display text-3xl leading-tight text-cream sm:text-4xl">A more personal experience.</p>
              <p className="mt-3 text-sm leading-relaxed text-mist">Sign in to keep your account and saved pieces together.</p>
            </div>
            <div className="relative z-10 mt-8 flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-mist/70">
              <ShieldIcon className="size-4 text-rose-gold" />
              Account security required
            </div>
          </section>

          <section className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
            <span className="grid size-12 place-items-center rounded-2xl border border-rose-gold/25 bg-rose-gold/5 text-rose-gold">
              <LockIcon className="size-5" />
            </span>
            <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.2em] text-champagne">LUNA·LUXE account</p>
            <h1 className="mt-3 font-display text-3xl text-cream sm:text-4xl">
              {isSignUp ? "Create your account" : "Welcome back"}
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-mist">
              {isSignUp
                ? "Create your account to access LUNA·LUXE with your own secure sign-in."
                : "Sign in to access your LUNA·LUXE account."}
            </p>

            {status === "authenticated" ? (
              <div className="mt-7 rounded-2xl border border-gold/20 bg-ink/55 p-5" role="status">
                <p className="text-sm font-semibold text-cream">You’re signed in</p>
                <p className="mt-2 break-all text-xs leading-relaxed text-mist">
                  {session.user?.name || session.user?.email}
                </p>
                <Link href={session.user?.isAdmin ? "/admin" : "/shop"} className="btn btn-gold mt-5 h-11 w-full justify-center">
                  {session.user?.isAdmin ? "Open admin dashboard" : "Explore the collection"}
                  <ArrowRightIcon className="size-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ redirectTo: "/sign-in" })}
                  className="btn btn-outline mt-3 h-11 w-full justify-center"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
                {isSignUp ? (
                  <div>
                    <label htmlFor="account-name" className="mb-1.5 block text-xs font-medium text-cream">Full name</label>
                    <input
                      id="account-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      maxLength={80}
                      required
                      className="field h-12 w-full rounded-xl border border-hairline bg-ink/70 px-4 text-sm text-cream outline-none transition placeholder:text-mist/50 focus:border-gold/60 focus:ring-2 focus:ring-gold/15"
                      placeholder="Your name"
                    />
                  </div>
                ) : null}
                <div>
                  <label htmlFor="account-email" className="mb-1.5 block text-xs font-medium text-cream">Email address</label>
                  <input
                    id="account-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    className="field h-12 w-full rounded-xl border border-hairline bg-ink/70 px-4 text-base text-cream outline-none transition placeholder:text-mist/50 focus:border-gold/60 focus:ring-2 focus:ring-gold/15"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label htmlFor="account-password" className="mb-1.5 block text-xs font-medium text-cream">Password</label>
                  <input
                    id="account-password"
                    name="password"
                    type="password"
                    autoComplete={isSignUp ? "new-password" : "current-password"}
                    minLength={isSignUp ? 8 : undefined}
                    maxLength={64}
                    required
                    className="field h-12 w-full rounded-xl border border-hairline bg-ink/70 px-4 text-base text-cream outline-none transition placeholder:text-mist/50 focus:border-gold/60 focus:ring-2 focus:ring-gold/15"
                    placeholder={isSignUp ? "At least 8 characters" : "Your password"}
                  />
                  {isSignUp ? (
                    <p className="mt-2 text-[11px] leading-relaxed text-mist/75">
                      Use 8–64 characters. Passwords are stored as salted hashes.
                    </p>
                  ) : null}
                </div>
                {!isSignUp ? (
                  <div className="-mt-1 text-right">
                    <Link
                      href="/forgot-password"
                      className="text-xs font-medium text-champagne underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
                    >
                      Forgot password?
                    </Link>
                  </div>
                ) : null}
                {error ? <p className="text-xs leading-relaxed text-rose-gold" role="alert">{error}</p> : null}
                <button
                  type="submit"
                  disabled={pending}
                  aria-busy={pending}
                  className="btn btn-gold mt-2 h-12 w-full justify-center disabled:cursor-wait disabled:opacity-60"
                >
                  {pending ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
                  {!pending ? <ArrowRightIcon className="size-4" /> : null}
                </button>
                <p className="text-center text-[11px] leading-relaxed text-mist/70">
                  Your account is stored securely. Wishlist and bag data currently stay on this device.
                </p>
              </form>
            )}
            <p className="mt-6 text-center text-xs text-mist">
              {isSignUp ? "Already have an account?" : "New to LUNA·LUXE?"}{" "}
              <Link
                href={isSignUp ? "/sign-in" : "/sign-up"}
                className="font-semibold text-champagne underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
              >
                {isSignUp ? "Sign in" : "Create an account"}
              </Link>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}