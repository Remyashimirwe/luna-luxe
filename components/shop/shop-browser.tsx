"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { categories, type Product } from "@/lib/products";
import { ProductGrid } from "@/components/commerce/product-grid";
import { CloseIcon, FilterIcon, GemIcon, SlidersIcon } from "@/components/ui/icons";

const priceRanges = [
  { value: "under-20000", label: "Under RWF 20,000", min: 0, max: 19999 },
  { value: "20000-35000", label: "RWF 20,000 – 35,000", min: 20000, max: 35000 },
  { value: "35000-60000", label: "RWF 35,000 – 60,000", min: 35001, max: 60000 },
  { value: "over-60000", label: "RWF 60,000 and above", min: 60001, max: Infinity },
] as const;

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "popular", label: "Most reviewed" },
];

export function ShopBrowser({ products }: { products: Product[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = searchParams.get("category") ?? "all";
  const query = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "featured";
  const price = searchParams.get("price") ?? "all";
  const rating = searchParams.get("rating") ?? "all";
  const deals = searchParams.get("deals") === "1";
  const inStock = searchParams.get("stock") === "1";

  const update = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all" || value === "") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const toggleFlag = (key: string, enabled: boolean) => {
    update(key, enabled ? "1" : null);
  };

  const clearAll = () => router.replace(pathname, { scroll: false });

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const selectedRange = priceRanges.find((range) => range.value === price);
    const minRating = rating === "all" ? 0 : Number(rating);

    const list = products.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (selectedRange && (product.price < selectedRange.min || product.price > selectedRange.max)) {
        return false;
      }
      if (product.rating < minRating) return false;
      if (deals && !product.compareAt) return false;
      if (inStock && product.stock <= 0) return false;
      if (term) {
        const haystack = [product.name, product.category, ...product.tags, product.description]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sort) {
      case "newest":
        sorted.sort(
          (a, b) =>
            Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) ||
            b.rating - a.rating ||
            b.reviews - a.reviews,
        );
        break;
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
        break;
      case "popular":
        sorted.sort((a, b) => b.reviews - a.reviews);
        break;
      default:
        break;
    }
    return sorted;
  }, [category, query, sort, price, rating, deals, inStock, products]);

  const activeCategory = categories.find((item) => item.slug === category);
  const activeCount =
    (category !== "all" ? 1 : 0) +
    (price !== "all" ? 1 : 0) +
    (rating !== "all" ? 1 : 0) +
    (deals ? 1 : 0) +
    (inStock ? 1 : 0) +
    (query ? 1 : 0);

  const heading = query
    ? `Results for “${query}”`
    : activeCategory
      ? activeCategory.name
      : deals
        ? "Flash deals"
        : "All jewellery";

  const checkboxClass =
    "flex cursor-pointer items-center gap-2.5 text-sm text-mist transition hover:text-cream";

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[270px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-40 rounded-2xl border border-hairline bg-card/60 p-5">
          <FilterPanel
            products={products}
            category={category}
            price={price}
            rating={rating}
            deals={deals}
            inStock={inStock}
            update={update}
            toggleFlag={toggleFlag}
            activeCount={activeCount}
            clearAll={clearAll}
            checkboxClass={checkboxClass}
          />
        </div>
      </aside>

      <div className="min-w-0">
        <div className="mb-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-mist/60">
                {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
              </p>
              <h1 className="mt-1 font-display text-3xl text-cream sm:text-4xl">{heading}</h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                className="flex h-10 items-center gap-2 rounded-full border border-hairline bg-panel/60 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-cream lg:hidden"
              >
                <FilterIcon className="size-4" />
                Filters
                {activeCount > 0 ? (
                  <span className="grid size-4 place-items-center rounded-full bg-gold text-[9px] text-ink">
                    {activeCount}
                  </span>
                ) : null}
              </button>
              <label htmlFor="sort" className="sr-only">
                Sort products
              </label>
              <div className="relative">
                <select
                  id="sort"
                  value={sort}
                  onChange={(event) => update("sort", event.target.value)}
                  className="h-10 cursor-pointer appearance-none rounded-full border border-hairline bg-panel/60 pl-4 pr-9 text-xs font-medium text-cream outline-none transition hover:border-gold/40"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <SlidersIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-mist" />
              </div>
            </div>
          </div>

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
            <button
              type="button"
              onClick={() => update("category", null)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs transition ${
                category === "all"
                  ? "border-gold/60 bg-gold/15 text-champagne"
                  : "border-hairline text-mist"
              }`}
            >
              All
            </button>
            {categories.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => update("category", item.slug)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs transition ${
                  category === item.slug
                    ? "border-gold/60 bg-gold/15 text-champagne"
                    : "border-hairline text-mist"
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          {activeCount > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {query ? (
                <FilterChip label={`“${query}”`} onRemove={() => update("q", null)} />
              ) : null}
              {activeCategory ? (
                <FilterChip
                  label={activeCategory.name}
                  onRemove={() => update("category", null)}
                />
              ) : null}
              {price !== "all" ? (
                <FilterChip
                  label={priceRanges.find((range) => range.value === price)?.label ?? price}
                  onRemove={() => update("price", null)}
                />
              ) : null}
              {rating !== "all" ? (
                <FilterChip label={`${rating}★ and up`} onRemove={() => update("rating", null)} />
              ) : null}
              {deals ? <FilterChip label="On sale" onRemove={() => update("deals", null)} /> : null}
              {inStock ? (
                <FilterChip label="Quantity set" onRemove={() => update("stock", null)} />
              ) : null}
              <button
                type="button"
                onClick={clearAll}
                className="text-[11px] uppercase tracking-[0.14em] text-mist underline decoration-hairline underline-offset-4 transition hover:text-champagne"
              >
                Clear all
              </button>
            </div>
          ) : null}
        </div>

        {filtersOpen ? (
          <div className="mb-6 rounded-2xl border border-hairline bg-card/70 p-5 lg:hidden">
            <FilterPanel
              products={products}
              category={category}
              price={price}
              rating={rating}
              deals={deals}
              inStock={inStock}
              update={update}
              toggleFlag={toggleFlag}
              activeCount={activeCount}
              clearAll={clearAll}
              checkboxClass={checkboxClass}
            />
          </div>
        ) : null}

        {filtered.length > 0 ? (
          <ProductGrid products={filtered} priorityCount={4} />
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-hairline bg-card/40 px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-full border border-gold/25 bg-gold/5 text-gold">
              <GemIcon className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-2xl text-cream">
              {query ? "No pieces match that search" : "No pieces match these filters"}
            </h2>
            <p className="mt-2 max-w-sm text-sm text-mist">
              Try removing a filter, widening your price range, or browsing the full collection.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={clearAll} className="btn btn-gold h-10">
                Clear filters
              </button>
              <Link href="/shop?category=necklaces" className="btn btn-outline h-10">
                Browse necklaces
              </Link>
            </div>
          </div>
        )}

        {filtered.length > 0 ? (
          <p className="mt-10 text-center text-[11px] uppercase tracking-[0.18em] text-mist/45">
            You&apos;ve reached the end · {filtered.length} of {products.length} pieces shown
          </p>
        ) : null}
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-hairline bg-panel/60 py-1 pl-3 pr-1.5 text-[11px] text-cream">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="grid size-4 place-items-center rounded-full bg-ink/60 text-mist transition hover:text-champagne"
      >
        <CloseIcon className="size-2.5" />
      </button>
    </span>
  );
}

function FilterPanel({
  products,
  category,
  price,
  rating,
  deals,
  inStock,
  update,
  toggleFlag,
  activeCount,
  clearAll,
  checkboxClass,
}: {
  products: Product[];
  category: string;
  price: string;
  rating: string;
  deals: boolean;
  inStock: boolean;
  update: (key: string, value: string | null) => void;
  toggleFlag: (key: string, enabled: boolean) => void;
  activeCount: number;
  clearAll: () => void;
  checkboxClass: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-cream">
          <SlidersIcon className="size-4 text-gold" />
          Filters
          {activeCount > 0 ? (
            <span className="grid size-4 place-items-center rounded-full bg-gold text-[9px] text-ink">
              {activeCount}
            </span>
          ) : null}
        </h2>
        {activeCount > 0 ? (
          <button
            type="button"
            onClick={clearAll}
            className="text-[10px] uppercase tracking-[0.12em] text-champagne underline underline-offset-4"
          >
            Clear
          </button>
        ) : null}
      </div>

      <fieldset>
        <legend className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-mist/60">
          Category
        </legend>
        <div className="space-y-1.5">
          <label className="flex cursor-pointer items-center justify-between rounded-lg px-1 py-1 text-sm text-mist transition hover:text-cream">
            <span className="flex items-center gap-2.5">
              <RadioDot checked={category === "all"} />
              All jewellery
            </span>
            <span className="text-[10px] text-mist/50">{products.length}</span>
            <input
              type="radio"
              name="category"
              value="all"
              checked={category === "all"}
              onChange={() => update("category", null)}
              className="sr-only"
            />
          </label>
          {categories.map((item) => {
            const count = products.filter((product) => product.category === item.slug).length;
            return (
              <label
                key={item.slug}
                className="flex cursor-pointer items-center justify-between rounded-lg px-1 py-1 text-sm text-mist transition hover:text-cream"
              >
                <span className="flex items-center gap-2.5">
                  <RadioDot checked={category === item.slug} />
                  {item.name}
                </span>
                <span className="text-[10px] text-mist/50">{count}</span>
                <input
                  type="radio"
                  name="category"
                  value={item.slug}
                  checked={category === item.slug}
                  onChange={() => update("category", item.slug)}
                  className="sr-only"
                />
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="border-t border-hairline pt-5">
        <legend className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-mist/60">
          Price
        </legend>
        <div className="space-y-1.5">
          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-sm text-mist transition hover:text-cream">
            <RadioDot checked={price === "all"} />
            Any price
            <input
              type="radio"
              name="price"
              value="all"
              checked={price === "all"}
              onChange={() => update("price", null)}
              className="sr-only"
            />
          </label>
          {priceRanges.map((range) => (
            <label
              key={range.value}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-sm text-mist transition hover:text-cream"
            >
              <RadioDot checked={price === range.value} />
              {range.label}
              <input
                type="radio"
                name="price"
                value={range.value}
                checked={price === range.value}
                onChange={() => update("price", range.value)}
                className="sr-only"
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-hairline pt-5">
        <legend className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-mist/60">
          Rating
        </legend>
        <div className="space-y-1.5">
          {[
            { value: "all", label: "Any rating" },
            { value: "4.8", label: "4.8 and up" },
            { value: "4.9", label: "4.9 and up" },
          ].map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-sm text-mist transition hover:text-cream"
            >
              <RadioDot checked={rating === option.value} />
              {option.label}
              <input
                type="radio"
                name="rating"
                value={option.value}
                checked={rating === option.value}
                onChange={() => update("rating", option.value)}
                className="sr-only"
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-3 border-t border-hairline pt-5">
        <legend className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-mist/60">
          Quantity
        </legend>
        <label className={checkboxClass}>
          <input
            type="checkbox"
            checked={deals}
            onChange={(event) => toggleFlag("deals", event.target.checked)}
            className="size-4 accent-gold"
          />
          On sale
        </label>
        <label className={checkboxClass}>
          <input
            type="checkbox"
            checked={inStock}
            onChange={(event) => toggleFlag("stock", event.target.checked)}
            className="size-4 accent-gold"
          />
          Has a quantity limit set
        </label>
      </fieldset>

      <div className="rounded-xl border border-gold/20 bg-gold/5 p-3.5 text-[11px] leading-relaxed text-mist">
        <p className="font-semibold text-champagne">Temporary collection preview</p>
        <p className="mt-1">Prices and quantity limits are placeholders; the photos are illustrative.</p>
      </div>
    </div>
  );
}

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid size-4 shrink-0 place-items-center rounded-full border transition ${
        checked ? "border-gold" : "border-mist/40"
      }`}
    >
      <span className={`size-2 rounded-full bg-gold transition ${checked ? "opacity-100" : "opacity-0"}`} />
    </span>
  );
}
