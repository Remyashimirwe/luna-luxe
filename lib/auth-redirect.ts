export function getPostSignInDestination(callbackUrl: string | null, isAdmin: boolean) {
  const destination = callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//")
    ? callbackUrl
    : null;

  if (!destination) return isAdmin ? "/admin" : "/";

  const pathname = destination.split(/[?#]/, 1)[0];
  const isAdminDestination = pathname === "/admin" || pathname.startsWith("/admin/");
  if (isAdminDestination && !isAdmin) return "/";

  return destination;
}