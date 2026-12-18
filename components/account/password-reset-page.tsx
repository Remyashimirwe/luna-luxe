"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRightIcon, ChevronLeftIcon, LockIcon } from "@/components/ui/icons";

type PasswordResetPageProps = {
  mode: "request" | "reset";
};

export function PasswordResetPage({ mode }: PasswordResetPageProps) {
  if (mode === "reset") return <ResetPasswordPageContent />;
  return <PasswordResetForm mode="request" token="" />;
}

function ResetPasswordPageContent() {
  const token = useSearchParams().get("token") ?? "";
  return <PasswordResetForm mode="reset" token={token} />;
}

function PasswordResetForm({ mode, token }: PasswordResetPageProps & { token: string }) {
  const isReset = mode === "reset";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resetUrl, setResetUrl] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    if (isReset && password !== String(formData.get("confirmPassword") ?? "")) {
      setError("Those passwords do not match.");
      setPending(false);
      return;
    }

    try {
      const response = await fetch(
        isReset ? "/api/password-reset/confirm" : "/api/password-reset/request",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isReset
              ? { token, password }
              : { email: String(formData.get("email") ?? "") },
          ),
        },
      );
      const result = await response.json().catch(() => null) as {
        error?: string;
        message?: string;
        resetUrl?: string;
      } | null;

      if (!response.ok) {
        setError(result?.error ?? "Password reset is temporarily unavailable.");
        return;
      }

      setMessage(result?.message ?? "Your request is complete.");
      setResetUrl(result?.resetUrl ?? "");
    } catch {
      setError("Password reset is temporarily unavailable. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const invalidLink = isReset && !/^[A-Za-z0-9_-]{43}$/.test(token);

  return (
    <main id="main" className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(104,216,230,0.12),transparent_48%)]" />
      <section className="relative w-full max-w-xl rounded-[2rem] border border-hairline bg-card p-6 shadow-[0_30px_100px_-50px_rgba(104,216,230,0.24)] sm:p-10">
        <div className="flex items-center justify-between border-b border-hairline pb-5">
          <Link href="/" aria-label="LUNA-LUXE home" className="inline-flex items-center gap-3">
            <Image src="/logo.jpeg" alt="" width={42} height={42} className="size-10 rounded-xl border border-gold/30 object-cover" />
            <span className="font-display text-sm tracking-[0.16em] text-cream">LUNA·LUXE</span>
          </Link>
          <Link href="/sign-in" className="inline-flex items-center gap-1 text-xs text-mist transition hover:text-champagne">
            <ChevronLeftIcon className="size-4" />
            Sign in
          </Link>
        </div>

        <span className="mt-8 grid size-12 place-items-center rounded-2xl border border-rose-gold/25 bg-rose-gold/5 text-rose-gold">
          <LockIcon className="size-5" />
        </span>
        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-champagne">Account security</p>
        <h1 className="mt-2 font-display text-3xl text-cream sm:text-4xl">
          {isReset ? "Choose a new password" : "Forgot your password?"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-mist">
          {isReset
            ? "Create a new password for your LUNA·LUXE account. Reset links expire after 30 minutes and can only be used once."
            : "Enter the email address on your account. If it exists, we’ll send instructions to reset your password."}
        </p>

        {invalidLink ? (
          <div className="mt-7 rounded-2xl border border-hairline bg-ink/55 p-5" role="alert">
            <p className="text-sm text-cream">This reset link is missing or invalid.</p>
            <Link href="/forgot-password" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-champagne hover:underline">
              Request another link <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        ) : message ? (
          <div className="mt-7 rounded-2xl border border-gold/20 bg-ink/55 p-5" role="status">
            <p className="text-sm leading-relaxed text-cream">{message}</p>
            {resetUrl ? (
              <a
                href={resetUrl}
                className="btn btn-gold mt-5 h-11 w-full justify-center"
                referrerPolicy="no-referrer"
              >
                Open local reset link <ArrowRightIcon className="size-4" />
              </a>
            ) : null}
            {!isReset || !resetUrl ? (
              <Link href="/sign-in" className="btn btn-outline mt-5 h-11 w-full justify-center">
                Return to sign in
              </Link>
            ) : null}
          </div>
        ) : (
          <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
            {isReset ? (
              <>
                <div>
                  <label htmlFor="new-password" className="mb-1.5 block text-xs font-medium text-cream">New password</label>
                  <input
                    id="new-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={64}
                    required
                    className="field h-12 w-full rounded-xl border border-hairline bg-ink/70 px-4 text-base text-cream outline-none transition placeholder:text-mist/50 focus:border-gold/60 focus:ring-2 focus:ring-gold/15"
                    placeholder="At least 8 characters"
                  />
                </div>
                <div>
                  <label htmlFor="confirm-password" className="mb-1.5 block text-xs font-medium text-cream">Confirm new password</label>
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={64}
                    required
                    className="field h-12 w-full rounded-xl border border-hairline bg-ink/70 px-4 text-base text-cream outline-none transition placeholder:text-mist/50 focus:border-gold/60 focus:ring-2 focus:ring-gold/15"
                    placeholder="Enter it again"
                  />
                </div>
              </>
            ) : (
              <div>
                <label htmlFor="reset-email" className="mb-1.5 block text-xs font-medium text-cream">Email address</label>
                <input
                  id="reset-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  className="field h-12 w-full rounded-xl border border-hairline bg-ink/70 px-4 text-base text-cream outline-none transition placeholder:text-mist/50 focus:border-gold/60 focus:ring-2 focus:ring-gold/15"
                  placeholder="you@example.com"
                />
              </div>
            )}
            {error ? <p className="text-xs leading-relaxed text-rose-gold" role="alert">{error}</p> : null}
            <button
              type="submit"
              disabled={pending}
              aria-busy={pending}
              className="btn btn-gold h-12 w-full justify-center disabled:cursor-wait disabled:opacity-60"
            >
              {pending ? "Please wait…" : isReset ? "Update password" : "Send reset link"}
              {!pending ? <ArrowRightIcon className="size-4" /> : null}
            </button>
            {isReset ? (
              <p className="text-center text-[11px] leading-relaxed text-mist/70">
                Use a unique password you have not used elsewhere.
              </p>
            ) : null}
          </form>
        )}
      </section>
    </main>
  );
}