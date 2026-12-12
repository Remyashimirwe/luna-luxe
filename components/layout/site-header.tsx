"use client";

import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { categories } from "@/lib/products";
import { useStore } from "@/components/commerce/store-context";
import { BagIcon, HeartIcon, UserIcon } from "@/components/ui/icons";
import { AccountMenu } from "./account-menu";
import { SearchBar } from "./search-bar";

function CategoryNavigationItems({
  pathname,
  category,
  highlightActive = true,
}: {
  pathname: string;
  category: string | null;
  highlightActive?: boolean;
}) {
  const allActive = highlightActive && pathname === "/shop" && !category;
  const navLink = (active: boolean) =>
    `relative shrink-0 rounded-full px-2.5 py-2 transition hover:bg-panel/80 hover:text-champagne lg:px-3 ${
      active ? "bg-gold/10 text-champagne ring-1 ring-inset ring-gold/20" : "text-mist"
    }`;

  return (
    <nav
      aria-label="Jewellery categories"
      className="shell no-scrollbar flex items-center gap-1 overflow-x-auto border-t border-hairline/50 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] sm:text-[11px] sm:tracking-[0.11em]"
    >
      <Link href="/shop" aria-current={allActive ? "page" : undefined} className={navLink(allActive)}>
        All jewellery
      </Link>
      {categories.map((item) => {
        const active = highlightActive && pathname === "/shop" && category === item.slug;
        return (
          <Link
            key={item.slug}
            href={`/shop?category=${item.slug}`}
            aria-current={active ? "page" : undefined}
            className={navLink(active)}
          >
            {item.name}
          </Link>
        );
      })}
      <span aria-hidden className="mx-2 hidden h-3.5 w-px shrink-0 bg-hairline lg:block" />
    </nav>
  );
}

function CategoryNavigation() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <CategoryNavigationItems
      pathname={pathname}
      category={searchParams.get("category")}
    />
  );
}

export function SiteHeader() {
  const { itemCount, wishlist, mounted } = useStore();

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-ink/90 shadow-[0_12px_32px_-24px_rgba(212,160,68,0.35)] backdrop-blur-xl supports-[backdrop-filter]:bg-ink/75">
      <div className="shell flex h-14 items-center gap-2 md:h-[68px] md:gap-5">
        <Link href="/" className="group mr-1 flex shrink-0 items-center gap-2" aria-label="LUNA-LUXE home">
          <Image
            src="/logo.jpeg"
            alt=""
            width={48}
            height={48}
            priority
            className="size-9 rounded-xl border border-gold/30 object-cover shadow-[0_0_22px_-10px_rgba(212,160,68,0.8)] sm:size-10"
          />
          <span className="flex flex-col">
            <span className="font-display text-base leading-none tracking-[0.13em] text-cream sm:text-lg">
              LUNA<span className="mx-0.5 text-gold transition group-hover:text-champagne">·</span>LUXE
            </span>
            <span className="mt-1 hidden text-[7px] uppercase tracking-[0.28em] text-mist/55 sm:block">
              Fine jewellery
            </span>
          </span>
        </Link>

        <SearchBar idPrefix="header-desktop-search" className="hidden min-w-0 flex-1 md:block md:max-w-2xl" />

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          <div className="hidden sm:block">
            <AccountMenu />
          </div>

          <Link
            href="/sign-in"
            className="grid size-10 place-items-center rounded-full text-cream/85 transition hover:bg-panel hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 sm:hidden"
            aria-label="Sign in or create an account"
          >
            <UserIcon className="size-5" />
          </Link>

          <Link
            href="/wishlist"
            className="group relative grid size-10 place-items-center rounded-full text-cream/85 transition hover:bg-panel hover:text-champagne"
            aria-label={`Wishlist${mounted && wishlist.length ? `, ${wishlist.length} ${wishlist.length === 1 ? "item" : "items"}` : ""}`}
          >
            <HeartIcon className="size-5" />
            {mounted && wishlist.length > 0 ? (
              <span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-bold leading-4 text-ink">
                {wishlist.length}
              </span>
            ) : null}
          </Link>

          <Link
            href="/cart"
            className="group relative grid size-10 place-items-center rounded-full text-cream/85 transition hover:bg-panel hover:text-champagne"
            aria-label={`Shopping bag${mounted && itemCount ? `, ${itemCount} ${itemCount === 1 ? "item" : "items"}` : ""}`}
          >
            <BagIcon className="size-5" />
            {mounted && itemCount > 0 ? (
              <span className="absolute right-0 top-0.5 grid min-w-4 place-items-center rounded-full bg-gradient-to-r from-gold to-champagne px-1 text-[9px] font-bold leading-4 text-ink">
                {itemCount}
              </span>
            ) : null}
          </Link>
        </div>
      </div>

      <div className="shell pb-2 md:hidden">
        <SearchBar idPrefix="header-mobile-search" />
      </div>

      <div className="relative">
        <Suspense
          fallback={
            <CategoryNavigationItems
              pathname=""
              category={null}
              highlightActive={false}
            />
          }
        >
          <CategoryNavigation />
        </Suspense>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-ink to-transparent xl:hidden"
        />
      </div>
    </header>
  );
}
