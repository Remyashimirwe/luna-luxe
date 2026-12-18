import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ChevronRightIcon } from "@/components/ui/icons";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { SiteShell } from "@/components/layout/site-shell";
import { getCatalogProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop LUNA-LUXE jewellery",
  description: "Browse necklaces, rings, earrings, bracelets, watches, and jewellery sets.",
};

export default function ShopPage() {
  return (
    <SiteShell>
      <div className="shell py-6 sm:py-9">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-mist/60">
        <Link href="/" className="transition hover:text-champagne">
          Home
        </Link>
        <ChevronRightIcon className="size-3" />
        <span className="text-cream">Shop</span>
      </nav>

      <header className="mb-7 max-w-2xl">
        <p className="eyebrow">The collection</p>
        <h1 className="mt-3 font-display text-4xl text-cream sm:text-5xl">Explore the collection</h1>
        <p className="mt-3 text-sm leading-relaxed text-mist">
          Discover jewellery by category, find a new favourite, and explore the latest arrivals.
        </p>
      </header>

      <Suspense fallback={<div className="skeleton h-[32rem] rounded-2xl" role="status">Loading the collection…</div>}>
        <ShopCatalog />
      </Suspense>
      </div>
    </SiteShell>
  );
}

async function ShopCatalog() {
  await connection();
  const products = await getCatalogProducts();
  return <ShopBrowser products={products} />;
}
