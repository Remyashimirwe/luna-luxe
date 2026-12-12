import { AuthPage } from "@/components/account/auth-page";

export const metadata = {
  title: "Create an account | LUNA·LUXE",
  description: "Create your LUNA·LUXE account.",
};

export default function SignUpPage() {
  return <AuthPage mode="sign-up" />;
}