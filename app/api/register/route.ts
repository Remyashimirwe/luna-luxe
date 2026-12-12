import { getPrisma } from "@/lib/prisma";
import { passwordFitsBcrypt, signUpSchema } from "@/lib/auth-validation";
import { hashPassword } from "@/lib/password";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Enter your name, email, and password." }, { status: 400 });
  }

  const parsed = signUpSchema.safeParse(body);
  if (!parsed.success || !passwordFitsBcrypt(parsed.data.password)) {
    return Response.json(
      { error: "Enter a valid name and email, and a password of 8–64 characters." },
      { status: 400 },
    );
  }

  try {
    await getPrisma().user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash: await hashPassword(parsed.data.password),
      },
    });
    return Response.json({ message: "Your account is ready." }, { status: 201 });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return Response.json(
        { error: "An account may already exist for this email. Try signing in instead." },
        { status: 409 },
      );
    }

    return Response.json(
      { error: "Account service is temporarily unavailable. Please try again later." },
      { status: 503 },
    );
  }
}