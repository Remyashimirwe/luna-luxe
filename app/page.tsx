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

export default function Home() {
  return (
    <SiteShell>
      <div className="flex flex-1 flex-col pb-16">
        <Hero />
        <CategoryStrip />
        <FlashDeals />
        <NewArrivals />
        <BestSellers />
        <Recommended />
        <RecentlyViewedSection />
      </div>
    </SiteShell>
  );
}
