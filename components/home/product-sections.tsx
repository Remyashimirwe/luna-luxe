import type { Product } from "@/lib/products";
import { ProductGrid } from "@/components/commerce/product-grid";
import { ProductRail } from "@/components/commerce/product-rail";
import { SectionHeader } from "@/components/ui/section-header";
import { RecentlyViewed } from "./recently-viewed";

export function NewArrivals({ products }: { products: Product[] }) {
  const newArrivals = products;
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

export function BestSellers({ products }: { products: Product[] }) {
  const bestSellers = products;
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

export function Recommended({ products }: { products: Product[] }) {
  const recommended = products;
  if (recommended.length === 0) return null;

  return (
    <section className="shell mt-14 sm:mt-20" aria-labelledby="recommended-title">
      <SectionHeader
        id="recommended-title"
        eyebrow="Explore the collection"
        title="Pieces to discover"
        description="Browse jewellery across our latest categories and styles."
        href="/shop"
        linkLabel="Browse all products"
      />
      <ProductRail products={recommended} />
    </section>
  );
}

export function RecentlyViewedSection() {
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
