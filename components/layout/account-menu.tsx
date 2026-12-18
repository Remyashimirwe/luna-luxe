"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { BagIcon, ChevronDownIcon, HeartIcon, UserIcon } from "@/components/ui/icons";

export function AccountMenu() {
  const [open, setOpen] = useState(false);
  const { data: session, status } = useSession();
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useLayoutEffect(() => {
    return () => setOpen(false);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="group flex h-10 items-center justify-center gap-1.5 rounded-full border border-transparent px-2 text-cream/85 transition hover:border-hairline hover:bg-panel hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 lg:px-2.5"
        aria-label="Account"
      >
        <UserIcon className="size-[18px]" />
        <span className="hidden text-[9px] font-semibold uppercase tracking-[0.12em] lg:inline">Account</span>
        <ChevronDownIcon className={`hidden size-3 transition-transform lg:block ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Account"
          id="account-menu-panel"
          className="absolute right-0 top-full z-50 mt-3 w-72 rounded-2xl border border-hairline bg-card p-5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]"
        >
          <p className="font-display text-xl text-cream">
            {status === "authenticated" ? `Hello${session.user?.name ? `, ${session.user.name}` : ""}` : "Welcome to Luna-Luxe"}
          </p>
          <p className="mt-1 break-all text-xs leading-relaxed text-mist">
            {status === "authenticated"
              ? session.user?.email
              : status === "loading"
                ? "Checking your account…"
                : "Sign in to access your account. Your bag and wishlist stay on this device."}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            {status === "authenticated" ? (
              <button
                type="button"
                onClick={() => signOut({ redirectTo: "/" })}
                className="btn btn-gold h-10 w-full"
              >
                Sign out
              </button>
            ) : (
              <>
                <Link href="/sign-in" onClick={() => setOpen(false)} className="btn btn-gold h-10 w-full">
                  Sign in
                </Link>
                <Link href="/sign-up" onClick={() => setOpen(false)} className="btn btn-outline h-10 w-full">
                  Create account
                </Link>
              </>
            )}
          </div>
          <div className="mt-4 space-y-2 border-t border-hairline pt-4 text-xs">
            <Link
              href="/wishlist"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 text-mist transition hover:text-champagne"
            >
              <HeartIcon className="size-4" />
              Saved pieces
            </Link>
            <Link
              href="/cart"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 text-mist transition hover:text-champagne"
            >
              <BagIcon className="size-4" />
              Shopping bag
            </Link>
            {session?.user?.isAdmin ? (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 text-mist transition hover:text-champagne"
              >
                Manage products
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
