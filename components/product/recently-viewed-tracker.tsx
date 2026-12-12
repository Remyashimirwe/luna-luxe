"use client";

import { useEffect } from "react";
import { useStore } from "@/components/commerce/store-context";

export function RecentlyViewedTracker({ slug }: { slug: string }) {
  const { addRecentlyViewed } = useStore();

  useEffect(() => {
    addRecentlyViewed(slug);
  }, [slug, addRecentlyViewed]);

  return null;
}
