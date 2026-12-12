import type { Metadata } from "next";
import Link from "next/link";
import { CartView } from "@/components/cart/cart-view";
import { ChevronRightIcon } from "@/components/ui/icons";
import { SiteShell } from "@/components/layout/site-shell";

export const metadata: Metadata = {
  title: "Shopping bag",
  description: "Review items added to your LUNA-LUXE shopping bag.",
};

export default function CartPage() {
  return (
    <SiteShell>
      <div className="shell py-6 sm:py-9">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-mist/60"
      >
        <Link href="/" className="transition hover:text-champagne">
          Home
        </Link>
        <ChevronRightIcon className="size-3" />
        <span className="text-cream">Shopping bag</span>
      </nav>
      <CartView />
      </div>
    </SiteShell>
  );
}
