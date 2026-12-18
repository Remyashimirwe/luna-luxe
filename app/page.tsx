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

export default async function Home() {
  const catalog = await getCatalogProducts();

  return (
    <SiteShell>
      <div className="flex flex-1 flex-col pb-16">
        <Hero />
        <CategoryStrip />
        <FlashDeals products={getFlashDeals(catalog)} />
        <NewArrivals products={getNewArrivals(catalog)} />
        <BestSellers products={getBestSellers(catalog)} />
        <Recommended products={getRecommended(catalog)} />
        <RecentlyViewedSection />
      </div>
    </SiteShell>
  );
}
