import { discountPercent, type Product } from "@/lib/products";
import { formatPrice } from "@/lib/format";

export function Price({
  product,
  size = "md",
  showDiscount = true,
}: {
  product: Product;
  size?: "sm" | "md" | "lg";
  showDiscount?: boolean;
}) {
  const discount = discountPercent(product);
  const priceClass =
    size === "lg"
      ? "text-2xl sm:text-3xl"
      : size === "sm"
        ? "text-sm"
        : "text-base sm:text-lg";

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={`font-display ${priceClass} font-semibold tracking-wide text-champagne`}>
        {formatPrice(product.price)}
      </span>
      {product.compareAt ? (
        <span className="text-xs text-mist/55 line-through">{formatPrice(product.compareAt)}</span>
      ) : null}
      {showDiscount && discount ? (
        <span className="rounded-full border border-gold/40 bg-gold/10 px-1.5 py-0.5 text-[10px] font-semibold text-gold">
          -{discount}%
        </span>
      ) : null}
    </div>
  );
}
