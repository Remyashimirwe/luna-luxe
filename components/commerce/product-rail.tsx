import type { Product } from "@/lib/products";
import { ProductCard } from "./product-card";

export function ProductRail({ products }: { products: Product[] }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:gap-5 sm:px-6 lg:mx-0 lg:px-0">
      {products.map((product) => (
        <div
          key={product.slug}
          className="w-full shrink-0 snap-start sm:w-[38%] md:w-[30%] lg:w-[23.5%] xl:w-[19%]"
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
