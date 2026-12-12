import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { campaignImages } from "@/lib/products";

const promotions = [
  {
    href: "/shop?category=necklaces",
    image: campaignImages.necklace,
    eyebrow: "LUNA·LUXE",
    title: "A quieter kind\nof statement.",
    note: "Explore necklaces",
  },
  {
    href: "/shop?category=sets",
    image: campaignImages.set,
    eyebrow: "Find your style",
    title: "Details that\nfeel like you.",
    note: "Explore the collection",
  },
];

export function PromoBanners() {
  return (
    <section className="shell mt-14 sm:mt-20" aria-label="Featured collections">
      <div className="grid gap-4 md:grid-cols-2">
        {promotions.map((promo) => (
          <Link
            key={promo.href}
            href={promo.href}
            className="grain group relative flex min-h-[300px] items-end overflow-hidden rounded-3xl border border-hairline bg-card p-6 shadow-[0_18px_48px_-36px_rgba(0,0,0,0.9)] transition duration-300 hover:border-gold/50 sm:min-h-[340px] sm:p-8"
          >
            <Image
              src={promo.image}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-[70%_center] transition duration-[900ms] group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/5" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
            <div className="relative z-10 max-w-[75%]">
              <p className="eyebrow">{promo.eyebrow}</p>
              <h2 className="mt-3 whitespace-pre-line font-display text-2xl leading-[1.05] text-cream sm:text-3xl">
                {promo.title}
              </h2>
              <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-mist sm:text-[11px]">{promo.note}</p>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-champagne transition group-hover:bg-gold/10">
                Discover
                <ArrowRightIcon className="size-3.5 transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
