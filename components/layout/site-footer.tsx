import Link from "next/link";
import Image from "next/image";
import { categories } from "@/lib/products";
import { ArrowRightIcon } from "@/components/ui/icons";

const helpLinks = [
  { label: "Your wishlist", href: "/wishlist" },
  { label: "Shopping bag", href: "/cart" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-hairline bg-ink">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3" aria-label="LUNA-LUXE home">
            <Image
              src="/logo.jpeg"
              alt=""
              width={56}
              height={56}
              className="size-12 rounded-2xl border border-gold/30 object-cover"
            />
            <span className="flex flex-col">
              <span className="font-display text-xl tracking-[0.13em] text-cream">
                LUNA<span className="mx-0.5 text-gold">·</span>LUXE
              </span>
              <span className="mt-1 text-[7px] uppercase tracking-[0.28em] text-mist/55">
                Fine jewellery
              </span>
            </span>
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-mist">
            Fine jewellery, considered.
          </p>
        </div>

        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cream">Shop</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/shop?category=${category.slug}`}
                  className="text-mist transition hover:text-champagne"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cream">Help</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {helpLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="text-mist transition hover:text-champagne">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cream">
            Account
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/sign-in" className="text-mist transition hover:text-champagne">
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/sign-up" className="text-mist transition hover:text-champagne">
                Create an account
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-hairline">
        <div className="shell flex flex-col items-center justify-between gap-4 py-6 text-[11px] text-mist/65 sm:flex-row">
          <p>© 2026 LUNA-LUXE. All rights reserved.</p>
          <Link href="/shop" className="flex items-center gap-1.5 text-mist/70 transition hover:text-champagne">
            Explore jewellery
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
