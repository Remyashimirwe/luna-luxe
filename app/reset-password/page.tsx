import { Suspense } from "react";
import type { Metadata } from "next";
import { PasswordResetPage } from "@/components/account/password-reset-page";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-ink" aria-busy="true" />}>
      <PasswordResetPage mode="reset" />
    </Suspense>
  );
}