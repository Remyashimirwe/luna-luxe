"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { categories } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { SearchIcon } from "@/components/ui/icons";
import { useProductCatalog } from "@/components/commerce/store-context";

const TRENDING = ["Necklaces", "Rings", "Earrings", "Bracelets"];

export function SearchBar({
  className = "",
  idPrefix = "site-search",
}: {
  className?: string;
  idPrefix?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const products = useProductCatalog();

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (term.length < 2) return [];
    return products
      .filter((product) =>
        [product.name, product.category, ...product.tags].join(" ").toLowerCase().includes(term),
      )
      .slice(0, 5);
  }, [products, query]);

  return (
    <div
      className={`relative ${className}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <form action="/shop" method="get" role="search" className="group relative flex h-12 items-stretch rounded-full border border-gold/25 bg-gradient-to-r from-panel/90 via-card to-panel/90 p-1 shadow-[0_10px_30px_-20px_rgba(104,216,230,0.45)] transition duration-300 hover:border-gold/40 focus-within:border-gold/65 focus-within:shadow-[0_0_30px_-12px_rgba(104,216,230,0.55)] sm:h-[52px]">
        <label htmlFor={`${idPrefix}-input`} className="sr-only">
          Search products
        </label>
        <div className="flex min-w-0 flex-1 items-center rounded-full pl-3 transition sm:pl-4">
          <SearchIcon className="size-[17px] shrink-0 text-gold transition group-focus-within:text-champagne" />
          <input
            id={`${idPrefix}-input`}
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setOpen(true)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
            type="search"
            autoComplete="off"
            placeholder="Search necklaces, rings, earrings…"
            className="h-full w-full min-w-0 bg-transparent px-3 text-base text-cream placeholder:text-mist/65 focus:outline-none md:text-sm"
          />
        </div>
        <label htmlFor={`${idPrefix}-category`} className="sr-only">
          Search category
        </label>
        <select
          id={`${idPrefix}-category`}
          name="category"
          defaultValue=""
          className="hidden h-full cursor-pointer border-x border-hairline/70 bg-transparent px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-mist outline-none transition hover:text-champagne focus-visible:text-champagne sm:block"
        >
          <option value="">All</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          aria-label="Search products"
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-gold to-champagne px-3.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink shadow-[0_4px_14px_-8px_rgba(104,216,230,0.8)] transition duration-200 hover:brightness-110 hover:shadow-[0_6px_20px_-8px_rgba(104,216,230,0.85)] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream sm:px-5 sm:text-[11px]"
        >
          <SearchIcon className="size-4 sm:hidden" />
          <span className="hidden sm:inline">Search</span>
        </button>
      </form>

      {open ? (
        <div role="region" aria-label="Search suggestions" aria-live="polite" className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-hairline bg-card/98 p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
          {matches.length > 0 ? (
            <ul className="space-y-1">
              {matches.map((product) => (
                <li key={product.slug}>
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-panel"
                  >
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-panel">
                      <Image
                        src={product.image}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-cream">{product.name}</span>
                      <span className="block text-[11px] uppercase tracking-wider text-mist/70">
                        {product.category}
                      </span>
                    </span>
                    <span className="text-xs font-medium text-champagne">
                      {formatPrice(product.price)}
                    </span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={`/shop?q=${encodeURIComponent(query.trim())}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-champagne transition hover:bg-panel"
                >
                  See all results for “{query.trim()}”
                </Link>
              </li>
            </ul>
          ) : query.trim().length >= 2 ? (
            <div className="p-3">
              <p className="text-sm font-medium text-cream">No exact matches for “{query.trim()}”</p>
              <p className="mt-1 text-xs leading-relaxed text-mist">
                Try another search, or browse the full jewellery collection.
              </p>
              <Link
                href={`/shop?q=${encodeURIComponent(query.trim())}`}
                onClick={() => setOpen(false)}
                className="mt-3 flex min-h-10 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 px-3 text-xs font-semibold text-champagne transition hover:border-gold/50 hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
              >
                Browse search results
              </Link>
            </div>
          ) : (
            <div className="p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mist/60">
                {query.trim() ? "Try a popular search" : "Popular right now"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TRENDING.map((term) => (
                  <Link
                    key={term}
                    href={`/shop?q=${encodeURIComponent(term)}`}
                    onClick={() => setOpen(false)}
                    className="rounded-full border border-hairline bg-panel/60 px-3 py-1.5 text-xs text-mist transition hover:border-gold/40 hover:text-champagne"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
