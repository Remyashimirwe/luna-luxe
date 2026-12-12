import Link from "next/link";
import { GemIcon, SearchIcon } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <div className="shell flex flex-1 flex-col items-center justify-center py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full border border-gold/30 bg-gold/5 text-gold">
        <GemIcon className="size-7" />
      </span>
      <p className="eyebrow mt-6">404 · Not found</p>
      <h1 className="mt-3 font-display text-5xl text-cream sm:text-6xl">
        This piece has <span className="gold-text italic">moved on.</span>
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-mist">
        The page you were looking for isn&apos;t here. The collection, however, is very much alive.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-gold h-11">
          <SearchIcon className="size-4" />
          Shop all jewellery
        </Link>
        <Link href="/" className="btn btn-outline h-11">
          Back to home
        </Link>
      </div>
    </div>
  );
}
