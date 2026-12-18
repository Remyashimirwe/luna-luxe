import "server-only";
import { auth } from "@/auth";

export function isAdminEmail(email: string | null | undefined) {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(configuredEmail && email?.trim().toLowerCase() === configuredEmail);
}

export async function isStoreAdmin() {
  const session = await auth();
  return isAdminEmail(session?.user?.email);
}

export async function adminApiGuard() {
  if (await isStoreAdmin()) return null;
  return Response.json({ error: "Admin access is required." }, { status: 401 });
}