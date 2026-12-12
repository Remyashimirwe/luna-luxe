"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/components/commerce/store-context";
import { BagIcon, GridIcon, HeartIcon, HomeIcon } from "@/components/ui/icons";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { itemCount, wishlist, mounted } = useStore();

  const items = [
    { href: "/", label: "Home", icon: HomeIcon, badge: 0 },
    { href: "/shop", label: "Shop", icon: GridIcon, badge: 0 },
    { href: "/wishlist", label: "Wishlist", icon: HeartIcon, badge: mounted ? wishlist.length : 0 },
    { href: "/cart", label: "Bag", icon: BagIcon, badge: mounted ? itemCount : 0 },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-hairline bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[10px] font-medium uppercase tracking-[0.12em] transition ${
                  active ? "text-champagne" : "text-mist/75 hover:text-cream"
                }`}
              >
                <span className="relative">
                  <Icon className="size-5" />
                  {item.badge > 0 ? (
                    <span className="absolute -right-2 -top-2 grid min-w-4 place-items-center rounded-full bg-gradient-to-r from-gold to-champagne px-1 text-[9px] font-bold leading-4 text-ink">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                {item.label}
                {active ? (
                  <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-gradient-to-r from-transparent via-gold to-transparent" />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
