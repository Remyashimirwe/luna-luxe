import { ShopSkeleton } from "@/components/shop/shop-skeleton";

export default function Loading() {
  return (
    <div className="shell py-6 sm:py-9">
      <div className="skeleton mb-6 h-4 w-40 rounded" />
      <ShopSkeleton />
    </div>
  );
}
