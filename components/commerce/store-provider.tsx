"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { clampQuantity, products as sampleProducts, type Product } from "@/lib/products";
import { CheckIcon, CloseIcon } from "@/components/ui/icons";
import { QuickView } from "./quick-view";
import { ProductCatalogContext, StoreContext, type CartLine, type StoreValue } from "./store-context";

const CART_KEY = "luna-luxe.cart.v1";
const WISHLIST_KEY = "luna-luxe.wishlist.v1";
const RECENT_KEY = "luna-luxe.recently-viewed.v1";
const STORE_EVENT = "luna-luxe:store-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(STORE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(STORE_EVENT, onChange);
  };
}

function readRaw(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}

function writeRaw(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // Storage can be unavailable (private mode); the UI still works for this session.
  }
}

function parseArray(raw: string): unknown[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseCart(raw: string, catalog: Product[]): CartLine[] {
  return parseArray(raw).flatMap((line): CartLine[] => {
    if (!line || typeof line !== "object") return [];
    const candidate = line as CartLine;
    if (typeof candidate.slug !== "string" || typeof candidate.qty !== "number") return [];
    const product = catalog.find((item) => item.slug === candidate.slug);
    const qty = product ? clampQuantity(candidate.qty, product.stock) : 0;
    return qty > 0 ? [{ slug: candidate.slug, qty }] : [];
  });
}

function parseSlugs(raw: string, catalog: Product[]): string[] {
  return parseArray(raw).filter(
    (slug): slug is string => typeof slug === "string" && catalog.some((product) => product.slug === slug),
  );
}

function readCart(catalog: Product[]): CartLine[] {
  return parseCart(readRaw(CART_KEY), catalog);
}

function readSlugs(key: string, catalog: Product[]): string[] {
  return parseSlugs(readRaw(key), catalog);
}

export function StoreProvider({ children, catalog = sampleProducts }: { children: React.ReactNode; catalog?: Product[] }) {
  const pathname = usePathname();
  const cartRaw = useSyncExternalStore(
    subscribe,
    () => readRaw(CART_KEY),
    () => "[]",
  );
  const wishlistRaw = useSyncExternalStore(
    subscribe,
    () => readRaw(WISHLIST_KEY),
    () => "[]",
  );
  const recentRaw = useSyncExternalStore(
    subscribe,
    () => readRaw(RECENT_KEY),
    () => "[]",
  );
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const [quickView, setQuickView] = useState<{ slug: string; at: string } | null>(null);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const toastId = useRef(0);
  const quickViewTrigger = useRef<HTMLElement | null>(null);

  const items = useMemo(() => parseCart(cartRaw, catalog), [cartRaw, catalog]);
  const wishlist = useMemo(() => parseSlugs(wishlistRaw, catalog), [wishlistRaw, catalog]);
  const recentlyViewed = useMemo(() => parseSlugs(recentRaw, catalog), [recentRaw, catalog]);

  const quickViewSlug = quickView && quickView.at === pathname ? quickView.slug : null;

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const notify = useCallback((message: string) => {
    toastId.current += 1;
    setToast({ id: toastId.current, message });
  }, []);

  const addToCart = useCallback(
    (slug: string, qty = 1) => {
      const product = catalog.find((item) => item.slug === slug);
      if (!product) return;
      const current = readCart(catalog);
      const existing = current.find((line) => line.slug === slug);
      const requestedQty = Number.isFinite(qty) ? Math.floor(qty) : 0;
      if (requestedQty <= 0) return;
      const maxQty = clampQuantity(10, product.stock);
      const requestedTotal = (existing?.qty ?? 0) + requestedQty;
      const nextQty = clampQuantity(requestedTotal, product.stock);
      if (nextQty === 0) {
        notify(`${product.name} is out of stock`);
        return;
      }
      const next = existing
        ? current.map((line) =>
            line.slug === slug ? { ...line, qty: nextQty } : line,
          )
        : [...current, { slug, qty: nextQty }];
      writeRaw(CART_KEY, next);
      notify(
        requestedTotal > nextQty
          ? `Only ${maxQty} ${product.name} available`
          : `${product.name} added to your bag`,
      );
    },
    [catalog, notify],
  );

  const setQuantity = useCallback((slug: string, qty: number) => {
    const current = readCart(catalog);
    const product = catalog.find((item) => item.slug === slug);
    const nextQty = product ? clampQuantity(qty, product.stock) : 0;
    const next = current.flatMap((line) =>
      line.slug !== slug || nextQty > 0 ? [{ ...line, qty: line.slug === slug ? nextQty : line.qty }] : [],
    );
    writeRaw(CART_KEY, next);
  }, [catalog]);

  const removeFromCart = useCallback(
    (slug: string) => {
      const product = catalog.find((item) => item.slug === slug);
      writeRaw(
        CART_KEY,
        readCart(catalog).filter((line) => line.slug !== slug),
      );
      if (product) notify(`${product.name} removed from your bag`);
    },
    [catalog, notify],
  );

  const clearCart = useCallback(() => {
    writeRaw(CART_KEY, []);
    notify("Your bag is now empty");
  }, [notify]);

  const toggleWishlist = useCallback(
    (slug: string) => {
      const product = catalog.find((item) => item.slug === slug);
      if (!product) return;
      const current = readSlugs(WISHLIST_KEY, catalog);
      if (current.includes(slug)) {
        writeRaw(
          WISHLIST_KEY,
          current.filter((item) => item !== slug),
        );
        notify(`${product.name} removed from your wishlist`);
      } else {
        writeRaw(WISHLIST_KEY, [slug, ...current]);
        notify(`${product.name} saved to your wishlist`);
      }
    },
    [catalog, notify],
  );

  const isWishlisted = useCallback((slug: string) => wishlist.includes(slug), [wishlist]);

  const addRecentlyViewed = useCallback((slug: string) => {
    if (!catalog.some((product) => product.slug === slug)) return;
    const current = readSlugs(RECENT_KEY, catalog);
    if (current[0] === slug) return;
    writeRaw(RECENT_KEY, [slug, ...current.filter((item) => item !== slug)].slice(0, 8));
  }, [catalog]);

  const openQuickView = useCallback(
    (slug: string) => {
      quickViewTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setQuickView({ slug, at: pathname });
    },
    [pathname],
  );
  const closeQuickView = useCallback(() => {
    setQuickView(null);
    window.requestAnimationFrame(() => {
      if (quickViewTrigger.current?.isConnected) quickViewTrigger.current.focus();
      quickViewTrigger.current = null;
    });
  }, []);

  const itemCount = useMemo(() => items.reduce((total, line) => total + line.qty, 0), [items]);
  const subtotal = useMemo(
    () =>
      items.reduce((total, line) => {
        const product = catalog.find((item) => item.slug === line.slug);
        return total + (product ? product.price * line.qty : 0);
      }, 0),
    [catalog, items],
  );

  const value: StoreValue = {
    items,
    itemCount,
    subtotal,
    wishlist,
    recentlyViewed,
    mounted,
    quickViewSlug,
    addToCart,
    setQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    openQuickView,
    closeQuickView,
    addRecentlyViewed,
    notify,
  };

  return (
    <ProductCatalogContext.Provider value={catalog}>
      <StoreContext.Provider value={value}>
        {children}
        <QuickView />
        <div
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-20 z-[120] flex justify-center px-4 md:bottom-8"
        >
          {toast ? (
            <div
              key={toast.id}
              className="animate-fade-up pointer-events-auto flex max-w-md items-center gap-3 rounded-full border border-gold/35 bg-panel/95 px-5 py-3 text-sm text-cream shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur"
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gold text-ink">
                <CheckIcon className="size-3.5" />
              </span>
              <span className="line-clamp-2">{toast.message}</span>
              <button
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="ml-1 text-mist transition hover:text-cream"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
          ) : null}
        </div>
      </StoreContext.Provider>
    </ProductCatalogContext.Provider>
  );
}
