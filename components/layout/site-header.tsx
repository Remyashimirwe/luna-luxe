"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { categories } from "@/lib/products";
import { useStore } from "@/components/commerce/store-context";
import { BagIcon, GridIcon, HeartIcon, SparkleIcon, TagIcon, UserIcon } from "@/components/ui/icons";
import { AccountMenu } from "./account-menu";
import { SearchBar } from "./search-bar";

function CategoryNavigationItems({
  pathname,
  category,
  sort,
  deals,
  highlightActive = true,
}: {
  pathname: string;
  category: string | null;
  sort: string | null;
  deals: string | null;
  highlightActive?: boolean;
}) {
  const allActive = highlightActive && pathname === "/shop" && !category && !sort && !deals;
  const navLink = (active: boolean) =>
    `group relative inline-flex h-full shrink-0 items-center gap-1.5 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.12em] transition after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-gradient-to-r after:from-gold after:to-champagne after:transition-transform hover:text-champagne hover:after:scale-x-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 ${
      active ? "text-champagne after:scale-x-100" : "text-mist"
    }`;

  return (
    <nav
      aria-label="Shop navigation"
      className="shell no-scrollbar flex h-11 items-center gap-5 overflow-x-auto md:justify-center md:gap-7"
    >
      <Link href="/shop" aria-current={allActive ? "page" : undefined} className={navLink(allActive)}>
        <GridIcon className="size-3.5" />
        Shop all
      </Link>
      <Link
        href="/shop?sort=newest"
        aria-current={highlightActive && pathname === "/shop" && sort === "newest" ? "page" : undefined}
        className={navLink(highlightActive && pathname === "/shop" && sort === "newest")}
      >
        <SparkleIcon className="size-3.5" />
        New in
      </Link>
      <Link
        href="/shop?deals=1"
        aria-current={highlightActive && pathname === "/shop" && deals === "1" ? "page" : undefined}
        className={navLink(highlightActive && pathname === "/shop" && deals === "1")}
      >
        <TagIcon className="size-3.5" />
        Offers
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
      sort={searchParams.get("sort")}
      deals={searchParams.get("deals")}
    />
  );
}

export function SiteHeader() {
  const { itemCount, wishlist, mounted } = useStore();
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-ink/90 shadow-[0_14px_38px_-30px_rgba(104,216,230,0.42)] backdrop-blur-xl supports-[backdrop-filter]:bg-ink/75">
      <div className="shell grid h-[64px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 md:h-[78px] md:gap-5">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="LUNA-LUXE home">
          <Image
            src="/logo.jpeg"
            alt=""
            width={48}
            height={48}
            priority
            className="size-9 rounded-xl border border-gold/35 object-cover shadow-[0_0_26px_-12px_rgba(104,216,230,0.8)] sm:size-11"
          />
          <span className="flex flex-col">
            <span className="font-display text-base font-semibold leading-none tracking-[0.12em] text-cream sm:text-lg">
              LUNA<span className="mx-0.5 text-gold transition group-hover:text-champagne">·</span>LUXE
            </span>
            <span className="mt-1 hidden text-[8px] uppercase tracking-[0.24em] text-mist/65 sm:block">
              Fine jewellery
            </span>
          </span>
        </Link>

        <SearchBar idPrefix="header-desktop-search" className="hidden min-w-0 flex-1 md:block md:max-w-2xl" />

        <div className="ml-auto flex items-center gap-0.5 border-l border-hairline/70 pl-1.5 sm:gap-1 sm:pl-2.5 md:gap-2 md:pl-4">
          {session?.user?.isAdmin ? (
            <Link
              href="/admin"
              className="group flex h-10 items-center justify-center gap-2 rounded-full border border-gold/25 bg-gold/5 px-2 text-champagne transition hover:border-gold/50 hover:bg-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 lg:px-2.5"
              aria-label="Admin dashboard"
              title="Admin dashboard"
            >
              <GridIcon className="size-[18px]" />
              <span className="hidden text-[9px] font-semibold uppercase tracking-[0.12em] xl:inline">Dashboard</span>
            </Link>
          ) : null}

          <div className="hidden sm:block">
            <AccountMenu />
          </div>

          <Link
            href="/sign-in"
            className="grid size-10 place-items-center rounded-full border border-hairline text-cream/85 transition hover:bg-panel hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 sm:hidden"
            aria-label="Sign in or create an account"
          >
            <UserIcon className="size-5" />
          </Link>

          <Link
            href="/wishlist"
            className="group relative flex h-10 items-center justify-center gap-2 rounded-full border border-transparent px-2 text-cream/85 transition hover:border-hairline hover:bg-panel hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 lg:px-2.5"
            aria-label={`Wishlist${mounted && wishlist.length ? `, ${wishlist.length} ${wishlist.length === 1 ? "item" : "items"}` : ""}`}
          >
            <HeartIcon className="size-[18px]" />
            <span className="hidden text-[9px] font-semibold uppercase tracking-[0.12em] lg:inline">Saved</span>
            {mounted && wishlist.length > 0 ? (
              <span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-bold leading-4 text-ink">
                {wishlist.length}
              </span>
            ) : null}
          </Link>

          <Link
            href="/cart"
            className="group relative flex h-10 items-center justify-center gap-2 rounded-full border border-hairline/70 px-2 text-cream/85 transition hover:border-gold/35 hover:bg-panel hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 lg:px-2.5"
            aria-label={`Shopping bag${mounted && itemCount ? `, ${itemCount} ${itemCount === 1 ? "item" : "items"}` : ""}`}
          >
            <BagIcon className="size-[18px]" />
            <span className="hidden text-[9px] font-semibold uppercase tracking-[0.12em] lg:inline">Bag</span>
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

      <div className="relative border-t border-hairline/40 bg-ink/65">
        <Suspense
          fallback={
            <CategoryNavigationItems
              pathname=""
              category={null}
              sort={null}
              deals={null}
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
