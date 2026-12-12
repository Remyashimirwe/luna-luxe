import type { Metadata } from "next";
import Link from "next/link";
import { WishlistView } from "@/components/wishlist/wishlist-view";
import { ChevronRightIcon } from "@/components/ui/icons";
import { SiteShell } from "@/components/layout/site-shell";

export const metadata: Metadata = {
  title: "Your wishlist",
  description:
    "The LUNA-LUXE pieces you have saved. Keep fine jewellery on your wishlist and move it to your bag when the moment is right.",
};

export default function WishlistPage() {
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
        <span className="text-cream">Wishlist</span>
      </nav>
      <WishlistView />
      </div>
    </SiteShell>
  );
}
