"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { clampQuantity, discountPercent, type Product } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { CloseIcon, MinusIcon, PlusIcon } from "@/components/ui/icons";
import { Rating } from "@/components/ui/rating";
import { useProductCatalog, useStore } from "./store-context";

export function QuickView() {
  const { quickViewSlug } = useStore();
  const catalog = useProductCatalog();
  const product = quickViewSlug ? catalog.find((item) => item.slug === quickViewSlug) : undefined;
  if (!product) return null;
  return <QuickViewDialog key={product.slug} product={product} />;
}

function QuickViewDialog({ product }: { product: Product }) {
  const { closeQuickView, addToCart, isWishlisted, toggleWishlist } = useStore();
  const maxQty = clampQuantity(10, product.stock);
  const [qty, setQty] = useState(() => Math.min(1, maxQty));
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeQuickView();
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [closeQuickView]);

  const discount = discountPercent(product);
  const saved = isWishlisted(product.slug);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close quick view"
        onClick={closeQuickView}
        className="absolute inset-0 cursor-default bg-ink/80 backdrop-blur-sm"
        tabIndex={-1}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="grain relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-y-auto rounded-t-3xl border border-hairline bg-card shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] sm:rounded-3xl md:grid md:grid-cols-2 md:overflow-hidden"
      >
        <div className="relative aspect-square overflow-hidden bg-panel md:aspect-auto md:min-h-[520px]">
          <Image
            src={product.image}
            alt={product.isTemporary ? `Illustrative photo for sample ${product.name}` : product.name}
            fill
            sizes="(max-width: 768px) 100vw, 480px"
            className="object-cover"
          />
          {product.isTemporary ? (
            <span className="absolute bottom-4 left-4 rounded-full border border-gold/50 bg-ink/80 px-3 py-1.5 text-[10px] font-medium text-champagne backdrop-blur">
              Temporary sample · illustrative photo
            </span>
          ) : null}
          {discount ? (
            <span className="absolute left-4 top-4 rounded-full bg-gradient-to-r from-gold to-champagne px-3 py-1 text-[11px] font-bold tracking-widest text-ink">
              -{discount}%
            </span>
          ) : null}
        </div>

        <div className="relative flex flex-col gap-4 p-6 sm:p-8">
          <button
            ref={closeRef}
            onClick={closeQuickView}
            aria-label="Close quick view"
            className="absolute right-4 top-4 grid size-9 place-items-center rounded-full border border-hairline bg-ink/60 text-mist transition hover:border-gold/50 hover:text-cream"
          >
            <CloseIcon className="size-4" />
          </button>

          <div className="pr-10">
            <p className="eyebrow">{product.category}</p>
            <h2 id={titleId} className="mt-2 font-display text-3xl leading-tight text-cream">
              {product.name}
            </h2>
          </div>

          <Rating rating={product.rating} reviews={product.reviews} />

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-display text-3xl text-champagne">{formatPrice(product.price)}</span>
            {product.compareAt ? (
              <span className="text-sm text-mist/60 line-through">{formatPrice(product.compareAt)}</span>
            ) : null}
          </div>
          {product.isTemporary ? (
            <p className="-mt-3 text-[11px] text-champagne">Placeholder price · not a live offer</p>
          ) : null}

          <p className="text-sm leading-relaxed text-mist">{product.description}</p>

          <div className="flex items-center gap-2 text-xs text-mist">
            <span
              className="size-2 rounded-full bg-gold"
            />
            {product.isTemporary
              ? "Temporary quantity limit for preview only"
              : product.stock === 0
              ? "Out of stock"
              : `${product.stock} available`}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-3">
            <div className="flex h-11 items-center rounded-full border border-hairline bg-ink/50">
              <button
                type="button"
                onClick={() => setQty((value) => Math.max(1, value - 1))}
                disabled={maxQty === 0 || qty <= 1}
                className="grid size-11 place-items-center text-mist transition hover:text-cream"
                aria-label="Decrease quantity"
              >
                <MinusIcon className="size-4" />
              </button>
              <span className="w-7 text-center text-sm text-cream" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((value) => Math.min(maxQty, value + 1))}
                disabled={maxQty === 0 || qty >= maxQty}
                className="grid size-11 place-items-center text-mist transition hover:text-cream"
                aria-label="Increase quantity"
              >
                <PlusIcon className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                addToCart(product.slug, qty);
                closeQuickView();
              }}
              disabled={maxQty === 0}
              className="btn btn-gold flex-1"
            >
              {maxQty > 0 ? "Add to bag" : "Sold out"}
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.slug)}
              className={`btn btn-ghost ${saved ? "text-champagne" : ""}`}
              aria-pressed={saved}
            >
              {saved ? "Saved" : "Save"}
            </button>
          </div>


          <Link
            href={`/product/${product.slug}`}
            onClick={closeQuickView}
            className="mt-1 text-sm font-medium text-champagne underline decoration-gold/40 underline-offset-4 transition hover:decoration-champagne"
          >
            View full product details
          </Link>
        </div>
      </div>
    </div>
  );
}
