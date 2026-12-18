"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { clampQuantity, discountPercent, type Product } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { useStore } from "@/components/commerce/store-context";
import { Rating } from "@/components/ui/rating";
import { Price } from "@/components/ui/price";
import {
  CheckIcon,
  ChevronDownIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  SparkleIcon,
} from "@/components/ui/icons";

export function ProductDetail({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted, mounted } = useStore();
  const maxQty = clampQuantity(10, product.stock);
  const [qty, setQty] = useState(() => Math.min(1, maxQty));
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<number | null>(null);

  const discount = discountPercent(product);
  const saved = mounted && isWishlisted(product.slug);

  const handleAdd = () => {
    addToCart(product.slug, qty);
    setAdded(true);
    if (addedTimer.current) window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 xl:gap-16">
      <div>
        <div className="grain relative aspect-square overflow-hidden rounded-3xl border border-hairline bg-card">
          <Image
            src={product.image}
            alt={product.isTemporary ? `Illustrative photo for sample ${product.name}` : product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {product.isTemporary ? (
            <span className="absolute bottom-4 left-4 rounded-full border border-gold/50 bg-ink/85 px-3 py-1.5 text-[10px] font-medium text-champagne backdrop-blur">
              Temporary sample · illustrative photo
            </span>
          ) : null}
          {discount ? (
            <span className="absolute left-4 top-4 rounded-full bg-gradient-to-r from-gold to-champagne px-3.5 py-1.5 text-xs font-bold tracking-wider text-ink">
              -{discount}%
            </span>
          ) : null}
          {product.isNew ? (
            <span className="absolute right-4 top-4 rounded-full border border-gold/60 bg-ink/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne backdrop-blur">
              New arrival
            </span>
          ) : null}
        </div>

      </div>

      <div className="flex flex-col">
        <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-mist/70">
          <Link
            href={`/shop?category=${product.category}`}
            className="text-gold transition hover:text-champagne"
          >
            {product.category}
          </Link>
          <span aria-hidden>·</span>
          <span>{product.isTemporary ? "Preview listing" : `SKU LX-${product.slug.slice(0, 4).toUpperCase()}`}</span>
        </div>

        <h1 className="mt-2 font-display text-4xl leading-[1.02] text-cream sm:text-5xl">
          {product.name}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Rating rating={product.rating} reviews={product.reviews} />
          {product.isTemporary ? (
            <span className="text-[11px] text-champagne">Temporary sample · quantity limit is a placeholder</span>
          ) : (
            <>
              <span className="text-[11px] text-mist/50">|</span>
              <span className="flex items-center gap-1.5 text-[11px] text-champagne">
                <span className="size-1.5 rounded-full bg-gold" />
                {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
              </span>
            </>
          )}
        </div>

        <div className="mt-6 rounded-2xl border border-hairline bg-panel/40 p-4 sm:p-5">
          <Price product={product} size="lg" showDiscount={false} />
          {product.isTemporary ? (
            <p className="mt-1.5 text-xs text-champagne">Placeholder price · not a live offer</p>
          ) : null}
          {discount ? (
            <p className="mt-1.5 text-xs text-champagne">
              Save {formatPrice(product.compareAt! - product.price)} ({discount}%)
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex h-12 items-center rounded-full border border-hairline bg-ink/50">
              <button
                type="button"
                onClick={() => setQty((value) => Math.max(1, value - 1))}
                disabled={maxQty === 0 || qty <= 1}
                aria-label="Decrease quantity"
                className="grid size-12 place-items-center text-mist transition hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
              >
                <MinusIcon className="size-4" />
              </button>
              <span className="w-8 text-center text-sm font-medium text-cream" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((value) => Math.min(maxQty, value + 1))}
                disabled={maxQty === 0 || qty >= maxQty}
                aria-label="Increase quantity"
                className="grid size-12 place-items-center text-mist transition hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
              >
                <PlusIcon className="size-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleWishlist(product.slug)}
              aria-pressed={saved}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              className={`ml-auto grid size-12 shrink-0 place-items-center rounded-full border transition sm:order-last sm:ml-0 ${
                saved
                  ? "border-gold/70 bg-gold/15 text-champagne"
                  : "border-hairline text-mist hover:border-gold/50 hover:text-champagne"
              }`}
            >
              <HeartIcon filled={saved} className="size-5" />
            </button>

            <button
              type="button"
              onClick={handleAdd}
              disabled={maxQty === 0}
              className="btn btn-gold order-last h-12 w-full sm:order-none sm:w-auto sm:flex-1 disabled:cursor-not-allowed disabled:opacity-50"
              aria-live="polite"
            >
              {maxQty === 0 ? (
                "Out of stock"
              ) : added ? (
                <>
                  <CheckIcon className="size-4" />
                  Added to bag
                </>
              ) : (
                <>
                  <span className="sm:hidden">Add to bag</span>
                  <span className="hidden sm:inline">
                    Add to bag · {formatPrice(product.price * qty)}
                  </span>
                  <span className="sm:hidden">{formatPrice(product.price * qty)}</span>
                </>
              )}
            </button>
          </div>

          {!product.isTemporary ? (
            <div className="mt-4">
              <div className="h-1 overflow-hidden rounded-full bg-ink">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold to-champagne"
                  style={{
                    width: `${product.stock === 0 ? 0 : Math.min(100, Math.max(12, (product.stock / 20) * 100))}%`,
                  }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-mist/70">
                {product.stock === 0 ? "Currently unavailable." : `${product.stock} available.`}
              </p>
            </div>
          ) : null}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-mist">{product.description}</p>

        {product.category !== "necklaces" ? (
          <dl className="mt-5 grid gap-2.5 border-y border-hairline py-4 text-xs sm:grid-cols-2">
            <div className="flex justify-between gap-3 sm:block">
              <dt className="uppercase tracking-[0.14em] text-mist/55">Material</dt>
              <dd className="mt-0.5 text-cream">{product.metal}</dd>
            </div>
            <div className="flex justify-between gap-3 sm:block">
              <dt className="uppercase tracking-[0.14em] text-mist/55">Stone</dt>
              <dd className="mt-0.5 text-cream">{product.stone}</dd>
            </div>
          </dl>
        ) : null}

        <div className="mt-5 divide-y divide-hairline border-t border-hairline">
          <details open className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-sm font-medium text-cream">
              {product.category === "necklaces" ? "Product details" : "Details & materials"}
              <ChevronDownIcon className="size-4 text-mist transition group-open:rotate-180" />
            </summary>
            <ul className="space-y-2 pb-4 text-xs leading-relaxed text-mist">
              {product.details.map((detail) => (
                <li key={detail} className="flex gap-2">
                  <SparkleIcon className="mt-0.5 size-3 shrink-0 text-gold/70" />
                  {detail}
                </li>
              ))}
            </ul>
          </details>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-sm font-medium text-cream">
              Delivery &amp; returns
              <ChevronDownIcon className="size-4 text-mist transition group-open:rotate-180" />
            </summary>
            <div className="space-y-2 pb-4 text-xs leading-relaxed text-mist">
              <p>Delivery and return information will be provided before checkout is available.</p>
            </div>
          </details>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-sm font-medium text-cream">
              Care guide
              <ChevronDownIcon className="size-4 text-mist transition group-open:rotate-180" />
            </summary>
            <div className="space-y-2 pb-4 text-xs leading-relaxed text-mist">
              <p>Follow the care guidance provided for the materials in this piece.</p>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
