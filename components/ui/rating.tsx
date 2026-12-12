import { StarIcon } from "./icons";

export function Rating({
  rating,
  reviews,
  compact = false,
}: {
  rating: number;
  reviews?: number;
  compact?: boolean;
}) {
  if (reviews === 0) {
    return <p className="text-xs text-mist">No customer reviews yet</p>;
  }

  return (
    <div className="flex items-center gap-1.5 text-xs text-mist">
      <span className="flex text-champagne" aria-hidden>
        {Array.from({ length: 5 }).map((_, index) => (
          <StarIcon
            key={index}
            className={`${compact ? "size-3" : "size-3.5"} ${index < Math.round(rating) ? "" : "opacity-20"}`}
          />
        ))}
      </span>
      <span className="font-medium text-cream/90">{rating.toFixed(1)}</span>
      {typeof reviews === "number" ? (
        <>
          <span aria-hidden className="text-mist/40">
            ·
          </span>
          <span className="text-mist/80">({reviews})</span>
        </>
      ) : null}
      <span className="sr-only">
        Rated {rating.toFixed(1)} out of 5{typeof reviews === "number" ? ` from ${reviews} reviews` : ""}
      </span>
    </div>
  );
}
