"use client";

import Link from "next/link";
import { useProductCatalog, useStore } from "@/components/commerce/store-context";
import { ProductGrid } from "@/components/commerce/product-grid";
import { BagIcon, HeartIcon } from "@/components/ui/icons";

export function WishlistView() {
  const { wishlist, mounted, addToCart, notify } = useStore();
  const catalog = useProductCatalog();

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="skeleton h-[380px] rounded-2xl" />
        ))}
      </div>
    );
  }

  const items = wishlist
    .map((slug) => catalog.find((product) => product.slug === slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-hairline bg-card/40 px-6 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full border border-gold/25 bg-gold/5 text-gold">
          <HeartIcon className="size-7" />
        </span>
        <h1 className="mt-5 font-display text-3xl text-cream">Your wishlist is empty</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-mist">
          There are no products available to save yet. Explore the categories as the collection is prepared.
        </p>
        <Link href="/shop" className="btn btn-gold mt-6 h-11">
          Explore categories
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-mist/60">
            {items.length} {items.length === 1 ? "piece" : "pieces"} saved
          </p>
          <h1 className="mt-1 font-display text-3xl text-cream sm:text-4xl">Your wishlist</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            items.forEach((product) => addToCart(product.slug));
            notify("All saved pieces added to your bag.");
          }}
          className="btn btn-gold h-10"
        >
          <BagIcon className="size-4" />
          Add all to bag
        </button>
      </div>

      <ProductGrid products={items} priorityCount={2} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/20 bg-gold/5 p-4">
        <p className="text-xs text-mist">Saved items are stored in this browser.</p>
        <Link
          href="/shop"
          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-champagne underline decoration-gold/40 underline-offset-4"
        >
          Keep browsing →
        </Link>
      </div>

    </div>
  );
}
