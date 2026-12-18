import type { Metadata } from "next";
import { PasswordResetPage } from "@/components/account/password-reset-page";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return <PasswordResetPage mode="request" />;
}