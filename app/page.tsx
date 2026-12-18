import { Suspense } from "react";
import { connection } from "next/server";
import { CategoryStrip } from "@/components/home/category-strip";
import { FlashDeals } from "@/components/home/flash-deals";
import { Hero } from "@/components/home/hero";
import {
  BestSellers,
  NewArrivals,
  RecentlyViewedSection,
  Recommended,
} from "@/components/home/product-sections";
import { SiteShell } from "@/components/layout/site-shell";
import { getBestSellers, getFlashDeals, getNewArrivals, getRecommended } from "@/lib/products";
import { getCatalogProducts } from "@/lib/catalog";

export default function Home() {
  return (
    <SiteShell>
      <div className="flex flex-1 flex-col pb-16">
        <Hero />
        <CategoryStrip />
        <Suspense fallback={<CatalogLoading />}>
          <HomeCatalogSections />
        </Suspense>
      </div>
    </SiteShell>
  );
}

async function HomeCatalogSections() {
  await connection();
  const catalog = await getCatalogProducts();

  return (
    <>
      <FlashDeals products={getFlashDeals(catalog)} />
      <NewArrivals products={getNewArrivals(catalog)} />
      <BestSellers products={getBestSellers(catalog)} />
      <Recommended products={getRecommended(catalog)} />
      <RecentlyViewedSection />
    </>
  );
}

function CatalogLoading() {
  return (
    <div className="shell space-y-8 py-8" role="status" aria-label="Loading products">
      <div className="skeleton h-56 rounded-3xl" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="skeleton aspect-[4/5] rounded-2xl" />
        <div className="skeleton aspect-[4/5] rounded-2xl" />
        <div className="skeleton aspect-[4/5] rounded-2xl" />
        <div className="skeleton aspect-[4/5] rounded-2xl" />
      </div>
      <span className="sr-only">Loading the jewellery collection…</span>
    </div>
  );
}
