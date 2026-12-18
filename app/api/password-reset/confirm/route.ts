import { getPrisma } from "@/lib/prisma";
import { passwordFitsBcrypt, resetPasswordSchema } from "@/lib/auth-validation";
import { hashPassword } from "@/lib/password";
import { hashPasswordResetToken } from "@/lib/password-reset";

function json(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "This reset link is invalid or has expired." }, 400);
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success || !passwordFitsBcrypt(parsed.data.password)) {
    return json({ error: "Choose a password of 8–64 characters." }, 400);
  }

  try {
    const tokenHash = hashPasswordResetToken(parsed.data.token);
    const passwordHash = await hashPassword(parsed.data.password);
    const now = new Date();

    const updated = await getPrisma().$transaction(async (transaction) => {
      const reset = await transaction.passwordResetToken.findUnique({ where: { tokenHash } });
      if (!reset || reset.expiresAt <= now) return false;

      const consumed = await transaction.passwordResetToken.deleteMany({
        where: { id: reset.id, tokenHash, expiresAt: { gt: now } },
      });
      if (consumed.count !== 1) return false;

      await transaction.user.update({
        where: { id: reset.userId },
        data: { passwordHash },
      });
      return true;
    });

    if (!updated) return json({ error: "This reset link is invalid or has expired." }, 400);
    return json({ message: "Your password has been updated. You can now sign in." });
  } catch (error) {
    const name = error instanceof Error ? error.name : typeof error;
    const code = error && typeof error === "object" && "code" in error
      ? String(error.code)
      : "none";
    console.error(`[password-reset] confirmation failed (${name}, ${code}).`);
    return json({ error: "Password reset is temporarily unavailable." }, 503);
  }
}