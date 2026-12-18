import Link from "next/link";
import { categories } from "@/lib/products";
import { ArrowRightIcon, GemIcon } from "@/components/ui/icons";

export function CategoryStrip() {
  return (
    <section className="shell mt-12 sm:mt-16" aria-labelledby="categories-title">
      <div className="mb-6 flex items-end justify-between gap-4 sm:mb-7">
        <div>
          <p className="eyebrow">Find your piece</p>
          <h2 id="categories-title" className="section-title mt-2">
            Shop by category
          </h2>
        </div>
        <Link
          href="/shop"
          className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-champagne transition hover:text-cream sm:flex"
        >
          All jewellery
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-6">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/shop?category=${category.slug}`}
            className="group flex min-h-32 flex-col justify-between rounded-2xl border border-hairline bg-gradient-to-br from-card to-ink p-4 shadow-[0_16px_38px_-30px_rgba(0,0,0,0.9)] transition duration-300 hover:-translate-y-1 hover:border-gold/55 hover:shadow-[0_22px_48px_-30px_rgba(104,216,230,0.25)] sm:min-h-40 sm:p-5"
          >
            <span className="grid size-10 place-items-center rounded-2xl border border-gold/25 bg-gradient-to-br from-gold/15 to-rose-gold/10 text-champagne transition group-hover:border-gold/45 group-hover:from-gold/25">
              <GemIcon className="size-5" />
            </span>
            <span className="mt-5 flex items-center justify-between gap-2">
              <span className="font-display text-sm leading-tight text-cream sm:text-base">
                {category.name}
              </span>
              <ArrowRightIcon className="size-4 shrink-0 text-gold transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
