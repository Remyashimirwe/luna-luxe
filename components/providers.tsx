"use client";

import { SessionProvider } from "next-auth/react";
import { StoreProvider } from "@/components/commerce/store-provider";
import type { Product } from "@/lib/products";

export function Providers({ children, catalog }: { children: React.ReactNode; catalog: Product[] }) {
  return (
    <SessionProvider>
      <StoreProvider catalog={catalog}>{children}</StoreProvider>
    </SessionProvider>
  );
}