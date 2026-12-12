"use client";

import { SessionProvider } from "next-auth/react";
import { StoreProvider } from "@/components/commerce/store-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <StoreProvider>{children}</StoreProvider>
    </SessionProvider>
  );
}