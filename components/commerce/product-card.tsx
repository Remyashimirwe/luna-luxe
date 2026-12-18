"use client";

import Image from "next/image";
import Link from "next/link";
import { discountPercent, type Product } from "@/lib/products";
import { BagIcon, EyeIcon, HeartIcon } from "@/components/ui/icons";
import { Rating } from "@/components/ui/rating";
import { Price } from "@/components/ui/price";
import { useStore } from "./store-context";

export function ProductCard({
  product,
  priority = false,
  className = "",
}: {
  product: Product;
  priority?: boolean;
  className?: string;
}) {
  const { addToCart, toggleWishlist, isWishlisted, openQuickView, mounted } = useStore();
  const discount = discountPercent(product);
  const saved = mounted && isWishlisted(product.slug);

  return (
    <article
      className={`group/card relative flex flex-col overflow-hidden rounded-2xl border border-hairline bg-gradient-to-b from-card to-ink shadow-[0_18px_48px_-34px_rgba(0,0,0,0.9)] transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-gold/45 hover:shadow-[0_28px_56px_-34px_rgba(104,216,230,0.28)] ${className}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-ink">
        <Link
          href={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 z-10"
        >
          <Image
            src={product.image}
            alt={product.isTemporary ? `Illustrative photo for sample ${product.name}` : product.name}
            fill
            priority={priority}
            sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 20vw"
            className="object-cover transition-[transform,filter] duration-700 ease-out group-hover/card:scale-[1.045] group-hover/card:saturate-110"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/10 opacity-90" />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col items-start gap-1.5">
          {product.isTemporary ? (
            <span className="rounded-full border border-gold/60 bg-ink/85 px-2.5 py-1 text-[9px] font-semibold uppercase leading-none tracking-[0.12em] text-champagne backdrop-blur">
              Temporary sample
            </span>
          ) : null}
          {discount ? (
            <span className="rounded-full bg-gradient-to-r from-gold to-champagne px-2.5 py-1 text-[10px] font-bold leading-none tracking-[0.08em] text-ink shadow-lg">
              -{discount}%
            </span>
          ) : null}
          {product.isNew ? (
            <span className="rounded-full border border-gold/60 bg-ink/80 px-2.5 py-1 text-[9px] font-semibold uppercase leading-none tracking-[0.14em] text-champagne backdrop-blur">
              New
            </span>
          ) : product.bestseller ? (
            <span className="rounded-full border border-gold/50 bg-ink/80 px-2.5 py-1 text-[9px] font-semibold uppercase leading-none tracking-[0.14em] text-champagne backdrop-blur">
              Bestseller
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.slug)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3 top-3 z-20 grid size-9 place-items-center rounded-full border backdrop-blur transition ${
            saved
              ? "border-gold/70 bg-gold/25 text-champagne"
              : "border-gold/25 bg-ink/65 text-cream/90 hover:border-gold/70 hover:bg-ink hover:text-champagne"
          }`}
        >
          <HeartIcon filled={saved} className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => openQuickView(product.slug)}
          aria-label={`Quick view ${product.name}`}
          className="absolute inset-x-3 bottom-3 z-20 flex h-10 translate-y-1 items-center justify-center gap-2 rounded-full border border-gold/35 bg-ink/85 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream opacity-100 backdrop-blur transition duration-300 hover:border-gold hover:bg-gold hover:text-ink md:translate-y-2 md:opacity-0 md:group-hover/card:translate-y-0 md:group-hover/card:opacity-100 md:group-focus-within/card:translate-y-0 md:group-focus-within/card:opacity-100"
        >
          <EyeIcon className="size-4" />
          Quick view
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-3.5 sm:p-4">
        <p className="text-[9px] font-medium uppercase tracking-[0.14em] text-mist/70 sm:text-[10px]">
          <span className="capitalize">{product.category}</span>
        </p>
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 font-display text-base font-medium leading-snug text-cream transition hover:text-champagne sm:text-lg"
        >
          {product.name}
        </Link>

        <Rating rating={product.rating} reviews={product.reviews} />

        <div className="mt-auto pt-2">
          <Price product={product} />
          {product.isTemporary ? (
            <p className="mt-1 text-[10px] leading-relaxed text-mist/75">
              Placeholder price · illustrative photo
            </p>
          ) : (
            <p className={`mt-1 text-[11px] ${product.stock <= 5 ? "text-champagne" : "text-mist/75"}`}>
              {product.stock === 0
                ? "Sold out"
                : product.stock <= 5
                  ? `Only ${product.stock} left`
                  : "In stock"}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => addToCart(product.slug)}
          disabled={product.stock <= 0}
          className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-full border border-gold/35 bg-ink text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne transition hover:border-gold hover:bg-gold hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          <BagIcon className="size-4" />
          {product.stock > 0 ? "Add to bag" : "Sold out"}
        </button>
      </div>
    </article>
  );
}
