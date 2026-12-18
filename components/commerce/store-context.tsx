"use client";

import { createContext, useContext } from "react";
import { products as sampleProducts, type Product } from "@/lib/products";

export type CartLine = {
  slug: string;
  qty: number;
};

export type StoreValue = {
  items: CartLine[];
  itemCount: number;
  subtotal: number;
  wishlist: string[];
  recentlyViewed: string[];
  mounted: boolean;
  quickViewSlug: string | null;
  addToCart: (slug: string, qty?: number) => void;
  setQuantity: (slug: string, qty: number) => void;
  removeFromCart: (slug: string) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
  addRecentlyViewed: (slug: string) => void;
  notify: (message: string) => void;
};

export const StoreContext = createContext<StoreValue | null>(null);
export const ProductCatalogContext = createContext<Product[]>(sampleProducts);

export function useProductCatalog() {
  return useContext(ProductCatalogContext);
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) {
    throw new Error("useStore must be used within <StoreProvider>");
  }
  return value;
}
