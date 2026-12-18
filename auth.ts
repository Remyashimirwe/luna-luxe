import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { getPrisma } from "@/lib/prisma";
import { passwordFitsBcrypt, signInSchema } from "@/lib/auth-validation";
import { verifyPassword } from "@/lib/password";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/sign-in" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success || !passwordFitsBcrypt(parsed.data.password)) return null;

        try {
          const user = await getPrisma().user.findUnique({
            where: { email: parsed.data.email },
          });
          if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
            return null;
          }

          return { id: user.id, name: user.name, email: user.email };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.email = user.email;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        if (token.sub) session.user.id = token.sub;
        session.user.isAdmin =
          token.email?.trim().toLowerCase() === process.env.ADMIN_EMAIL?.trim().toLowerCase();
      }
      return session;
    },
  },
});