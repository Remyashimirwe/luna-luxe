import Link from "next/link";
import type { Product } from "@/lib/products";
import { ProductRail } from "@/components/commerce/product-rail";
import { ArrowRightIcon } from "@/components/ui/icons";

export function FlashDeals({ products }: { products: Product[] }) {
  const flashDeals = products;
  if (flashDeals.length === 0) return null;

  return (
    <section className="shell mt-14 sm:mt-20" aria-labelledby="flash-title">
      <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-gradient-to-br from-[#0d2132] via-panel to-ink p-4 shadow-[0_24px_70px_-54px_rgba(104,216,230,0.36)] sm:p-6 lg:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-gold/10 blur-3xl"
        />
        <div className="relative mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-gold to-champagne text-sm font-bold text-ink">
              %
            </span>
            <div>
              <p className="eyebrow">Selected pieces</p>
              <h2 id="flash-title" className="font-display text-2xl text-cream sm:text-3xl">
                Special pricing
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/shop"
              className="group hidden items-center gap-1.5 rounded-full border border-gold/35 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne transition hover:bg-gold/10 sm:flex"
            >
              Browse all
              <ArrowRightIcon className="size-3.5 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <ProductRail products={flashDeals} />

        <div className="mt-3 flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.16em] text-mist/70">
          <p>Prices shown with each product.</p>
          <Link href="/shop" className="text-champagne sm:hidden">
            Browse all →
          </Link>
        </div>
      </div>
    </section>
  );
}
