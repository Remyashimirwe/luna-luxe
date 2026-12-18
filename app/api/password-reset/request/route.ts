import { getPrisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/auth-validation";
import {
  createPasswordResetToken,
  createPasswordResetUrl,
  PASSWORD_RESET_COOLDOWN_MS,
  PASSWORD_RESET_TTL_MS,
} from "@/lib/password-reset";

const genericMessage = "If an account exists for that email, password reset instructions will be sent.";

function json(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

async function sendResetEmail(email: string, resetUrl: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL,
      to: [email],
      subject: "Reset your LUNA-LUXE password",
      text: `Use this link to reset your LUNA-LUXE password. It expires in 30 minutes.\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
      html: `<div style="background:#090d12;color:#f5f2e9;padding:32px;font-family:Arial,sans-serif"><div style="max-width:520px;margin:auto;border:1px solid #29313a;border-radius:20px;padding:32px"><p style="color:#d8b875;font-size:12px;letter-spacing:3px">LUNA·LUXE</p><h1 style="font-size:24px">Reset your password</h1><p style="color:#c4cbd2;line-height:1.6">Use the secure link below to choose a new password. It expires in 30 minutes.</p><p style="margin:28px 0"><a href="${resetUrl}" style="background:#d8b875;border-radius:999px;color:#090d12;display:inline-block;font-weight:bold;padding:14px 22px;text-decoration:none">Reset password</a></p><p style="color:#aab2bb;font-size:12px;line-height:1.6">If you did not request this, you can ignore this email.</p></div></div>`,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) throw new Error("Resend request failed.");
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Enter a valid email address." }, 400);
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) return json({ error: "Enter a valid email address." }, 400);

  const isDevelopment = process.env.NODE_ENV === "development";
  let origin: string;
  try {
    if (isDevelopment) {
      origin = new URL(request.url).origin;
    } else {
      if (!process.env.APP_URL || !process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
        return json({ error: "Password reset is temporarily unavailable." }, 503);
      }
      const appUrl = new URL(process.env.APP_URL);
      if (appUrl.protocol !== "https:" && appUrl.hostname !== "localhost") {
        return json({ error: "Password reset is temporarily unavailable." }, 503);
      }
      origin = appUrl.origin;
    }
  } catch {
    return json({ error: "Password reset is temporarily unavailable." }, 503);
  }

  try {
    const prisma = getPrisma();
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, email: true },
    });
    if (!user) return json({ message: genericMessage });

    const now = new Date();
    if (!isDevelopment) {
      const recentRequest = await prisma.passwordResetToken.findUnique({
        where: { userId: user.id },
        select: { issuedAt: true },
      });
      if (recentRequest && now.getTime() - recentRequest.issuedAt.getTime() < PASSWORD_RESET_COOLDOWN_MS) {
        return json({ message: genericMessage });
      }
    }

    const { token, tokenHash } = createPasswordResetToken();
    const resetUrl = createPasswordResetUrl(origin, token);
    await prisma.passwordResetToken.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(now.getTime() + PASSWORD_RESET_TTL_MS),
        issuedAt: now,
      },
      update: {
        tokenHash,
        expiresAt: new Date(now.getTime() + PASSWORD_RESET_TTL_MS),
        issuedAt: now,
      },
    });

    if (isDevelopment) return json({ message: genericMessage, resetUrl });

    try {
      await sendResetEmail(user.email, resetUrl);
    } catch {
      console.error("Password reset email delivery failed.");
    }

    return json({ message: genericMessage });
  } catch (error) {
    const name = error instanceof Error ? error.name : typeof error;
    const code = error && typeof error === "object" && "code" in error
      ? String(error.code)
      : "none";
    console.error(`[password-reset] request failed (${name}, ${code}).`);
    return json({ error: "Password reset is temporarily unavailable." }, 503);
  }
}