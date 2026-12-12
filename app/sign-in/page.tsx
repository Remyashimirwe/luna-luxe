import { AuthPage } from "@/components/account/auth-page";

export const metadata = {
  title: "Sign in | LUNA·LUXE",
  description: "Sign in to your LUNA·LUXE account.",
};

export default function SignInPage() {
  return <AuthPage mode="sign-in" />;
}