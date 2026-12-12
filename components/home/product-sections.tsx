import { bestSellers, newArrivals, recommended } from "@/lib/products";
import { ProductGrid } from "@/components/commerce/product-grid";
import { ProductRail } from "@/components/commerce/product-rail";
import { SectionHeader } from "@/components/ui/section-header";
import { RecentlyViewed } from "./recently-viewed";

export function NewArrivals() {
  if (newArrivals.length === 0) return null;

  return (
    <section className="shell mt-14 sm:mt-20" aria-labelledby="new-arrivals-title">
      <SectionHeader
        id="new-arrivals-title"
        eyebrow="Just landed"
        title="New arrivals"
        description="Explore the latest additions to the collection."
        href="/shop?sort=newest"
        linkLabel="See all new in"
      />
      <ProductGrid products={newArrivals} priorityCount={4} />
    </section>
  );
}

export function BestSellers() {
  if (bestSellers.length === 0) return null;

  return (
    <section className="shell mt-14 sm:mt-20" aria-labelledby="best-sellers-title">
      <SectionHeader
        id="best-sellers-title"
        eyebrow="Most wanted"
        title="Best sellers"
        description="Discover the pieces customers return to."
        href="/shop?sort=rating"
        linkLabel="Shop best sellers"
      />
      <ProductGrid products={bestSellers} />
    </section>
  );
}

export function Recommended() {
  if (recommended.length === 0) return null;

  return (
    <section className="shell mt-14 sm:mt-20" aria-labelledby="recommended-title">
      <SectionHeader
        id="recommended-title"
        eyebrow="Temporary product preview"
        title="Sample collection"
        description="These temporary listings help preview the storefront. Photos and prices are placeholders, not live inventory."
        href="/shop"
        linkLabel="Browse sample products"
      />
      <ProductRail products={recommended} />
    </section>
  );
}

export function RecentlyViewedSection() {
  if (recommended.length === 0) return null;
  return (
    <section className="shell mt-14 sm:mt-20" aria-labelledby="recent-title">
      <SectionHeader
        id="recent-title"
        eyebrow="Pick up where you left off"
        title="Recently viewed"
        href="/shop"
        linkLabel="Keep browsing"
      />
      <RecentlyViewed />
    </section>
  );
}
