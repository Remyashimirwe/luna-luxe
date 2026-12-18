"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { useProductCatalog, useStore } from "@/components/commerce/store-context";
import { BagIcon, MinusIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";

export function CartView() {
  const { items, subtotal, itemCount, mounted, setQuantity, removeFromCart, clearCart } = useStore();
  const catalog = useProductCatalog();
  const hasTemporaryItems = items.some((line) => catalog.find((product) => product.slug === line.slug)?.isTemporary);

  if (!mounted) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]" aria-hidden>
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="skeleton h-36 rounded-2xl" />
          ))}
        </div>
        <div className="skeleton h-72 rounded-2xl" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-hairline bg-card/40 px-6 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full border border-gold/25 bg-gold/5 text-gold">
          <BagIcon className="size-7" />
        </span>
        <h1 className="mt-5 font-display text-3xl text-cream">Your bag is empty</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-mist">
          Browse the collection and add a piece to your bag when you are ready.
        </p>
        <Link href="/shop" className="btn btn-gold mt-6 h-11">
          Browse categories
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-mist/60">
              {itemCount} {itemCount === 1 ? "piece" : "pieces"}
            </p>
            <h1 className="mt-1 font-display text-3xl text-cream sm:text-4xl">Shopping bag</h1>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="text-[11px] uppercase tracking-[0.14em] text-mist underline decoration-hairline underline-offset-4 transition hover:text-champagne"
          >
            Clear bag
          </button>
        </div>

        <ul className="space-y-3">
          {items.map((line) => {
            const product = catalog.find((item) => item.slug === line.slug);
            if (!product) return null;
            return (
              <li key={line.slug} className="flex gap-3 rounded-2xl border border-hairline bg-card/70 p-3 sm:gap-4 sm:p-4">
                <Link href={`/product/${product.slug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-xl bg-panel sm:w-28">
                  <Image src={product.image} alt={product.name} fill sizes="112px" className="object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-mist/60">{product.category}</p>
                      <Link href={`/product/${product.slug}`} className="mt-0.5 block truncate font-display text-lg text-cream transition hover:text-champagne">
                        {product.name}
                      </Link>
                      {product.isTemporary ? (
                        <p className="mt-1 text-[10px] text-champagne">Temporary sample · placeholder price</p>
                      ) : null}
                      {product.category !== "necklaces" ? (
                        <p className="mt-0.5 text-[11px] text-mist/70">{product.metal} · {product.stone}</p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.slug)}
                      aria-label={`Remove ${product.name} from bag`}
                      className="grid size-8 shrink-0 place-items-center rounded-full text-mist transition hover:bg-ink hover:text-champagne"
                    >
                      <TrashIcon className="size-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
                    <div className="flex h-9 items-center rounded-full border border-hairline bg-ink/50">
                      <button type="button" onClick={() => setQuantity(product.slug, line.qty - 1)} aria-label={`Decrease quantity of ${product.name}`} className="grid size-9 place-items-center text-mist transition hover:text-cream">
                        <MinusIcon className="size-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs text-cream" aria-live="polite">{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(product.slug, Math.min(10, product.stock, line.qty + 1))}
                        disabled={line.qty >= Math.min(10, product.stock)}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="grid size-9 place-items-center text-mist transition hover:text-cream disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <PlusIcon className="size-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-champagne">{formatPrice(product.price * line.qty)}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <Link href="/shop" className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.14em] text-champagne underline decoration-gold/40 underline-offset-4 transition hover:text-cream">
          ← Continue shopping
        </Link>
      </section>

      <aside className="lg:sticky lg:top-36">
        <div className="rounded-2xl border border-hairline bg-card/80 p-5 sm:p-6">
          <h2 className="font-display text-2xl text-cream">Order summary</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-mist">{hasTemporaryItems ? "Sample subtotal" : "Subtotal"} ({itemCount} items)</dt>
              <dd className="text-cream">{formatPrice(subtotal)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-mist">
            {hasTemporaryItems
              ? "Sample prices and quantity limits are placeholders. Bag items are stored in this browser only."
              : "Delivery and taxes will be shown before checkout once those services are configured."}
          </p>
          <button type="button" disabled className="btn btn-gold mt-5 h-12 w-full cursor-not-allowed opacity-50">
            Checkout unavailable
          </button>
          <p className="mt-3 text-center text-[10px] text-mist/60">
            Secure payment and order processing are not connected.
          </p>
        </div>
      </aside>
    </div>
  );
}
