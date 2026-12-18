"use client";

import { useProductCatalog, useStore } from "@/components/commerce/store-context";
import { ProductRail } from "@/components/commerce/product-rail";
import Link from "next/link";
import { EyeIcon } from "@/components/ui/icons";

export function RecentlyViewed() {
  const { recentlyViewed, mounted } = useStore();
  const catalog = useProductCatalog();

  if (!mounted) {
    return (
      <div className="no-scrollbar flex gap-4 overflow-hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="skeleton h-[320px] w-full shrink-0 rounded-2xl sm:w-[38%] lg:w-[23.5%]"
          />
        ))}
      </div>
    );
  }

  const items = recentlyViewed
    .map((slug) => catalog.find((product) => product.slug === slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-card/40 px-6 py-10 text-center">
        <span className="grid size-12 place-items-center rounded-full border border-gold/25 bg-gold/5 text-gold">
          <EyeIcon className="size-5" />
        </span>
        <p className="mt-4 font-display text-xl text-cream">Nothing viewed yet</p>
        <p className="mt-1 max-w-sm text-sm text-mist">
          The pieces you open will wait for you here — pick up where you left off any time.
        </p>
        <Link href="/shop" className="btn btn-outline mt-5 h-10">
          Start browsing
        </Link>
      </div>
    );
  }

  return <ProductRail products={items} />;
}
