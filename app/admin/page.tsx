import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { auth } from "@/auth";
import { ProductAdmin } from "@/components/admin/product-admin";
import { getAdminProducts } from "@/lib/catalog";
import { isAdminEmail } from "@/lib/admin";
import { ArrowRightIcon, GemIcon, GridIcon, HomeIcon, PlusIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Product administration",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  await connection();
  const session = await auth();
  if (!isAdminEmail(session?.user?.email)) redirect("/sign-in?callbackUrl=%2Fadmin");

  const products = await getAdminProducts();
  const activeCount = products.filter((product) => product.isActive).length;

  return (
    <main className="min-h-screen bg-ink px-4 py-5 text-cream sm:px-8 sm:py-8">
      <div className="mx-auto max-w-[1600px] lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-8">
        <aside className="mb-6 rounded-3xl border border-hairline bg-card/80 p-4 lg:sticky lg:top-6 lg:mb-0 lg:flex lg:h-[calc(100vh-3rem)] lg:flex-col lg:p-5" aria-label="Admin sidebar">
          <Link href="/" className="flex items-center gap-3" aria-label="LUNA-LUXE home">
            <span className="grid size-10 place-items-center rounded-xl border border-gold/30 bg-gold/5 text-champagne">
              <GemIcon className="size-5" />
            </span>
            <span>
              <span className="block text-xs font-semibold tracking-[0.2em]">LUNA·LUXE</span>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.16em] text-mist/60">Admin workspace</span>
            </span>
          </Link>

          <p className="mb-2 mt-6 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-mist/55 lg:block">Workspace</p>
          <nav className="mt-4 grid grid-cols-3 gap-2 lg:mt-0 lg:flex lg:flex-col" aria-label="Admin navigation">
            <a href="#overview" className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-hairline/70 bg-panel/40 px-1.5 py-2 text-center text-[10px] font-medium leading-tight text-mist transition hover:border-gold/25 hover:bg-panel hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 sm:min-h-14 sm:flex-row sm:justify-start sm:gap-3 sm:px-3 sm:text-left sm:text-xs lg:min-h-11 lg:border-transparent lg:bg-transparent">
              <HomeIcon className="size-4 shrink-0 text-champagne" />
              <span className="min-w-0">Overview</span>
            </a>
            <a href="#products" className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-hairline/70 bg-panel/40 px-1.5 py-2 text-center text-[10px] font-medium leading-tight text-mist transition hover:border-gold/25 hover:bg-panel hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 sm:min-h-14 sm:flex-row sm:justify-start sm:gap-3 sm:px-3 sm:text-left sm:text-xs lg:min-h-11 lg:border-transparent lg:bg-transparent">
              <GridIcon className="size-4 shrink-0 text-champagne" />
              <span className="min-w-0">Products</span>
            </a>
            <a href="#product-form" className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-hairline/70 bg-panel/40 px-1.5 py-2 text-center text-[10px] font-medium leading-tight text-mist transition hover:border-gold/25 hover:bg-panel hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 sm:min-h-14 sm:flex-row sm:justify-start sm:gap-3 sm:px-3 sm:text-left sm:text-xs lg:min-h-11 lg:border-transparent lg:bg-transparent">
              <PlusIcon className="size-4 shrink-0 text-champagne" />
              <span className="min-w-0">Add product</span>
            </a>
          </nav>

          <div className="mt-5 border-t border-hairline pt-4 lg:mt-auto">
            <Link href="/" className="flex min-h-11 items-center justify-between rounded-xl px-3 text-xs font-medium text-mist transition hover:bg-panel/70 hover:text-cream">
              View storefront <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-5">
            <div>
              <p className="eyebrow">Store administration</p>
              <p className="mt-1 text-xs text-mist">Signed in as {session?.user?.email}</p>
            </div>
          </header>

          <section id="overview" className="scroll-mt-8 py-8 sm:py-10" aria-labelledby="dashboard-title">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="eyebrow">Your store at a glance</p>
                <h1 id="dashboard-title" className="mt-2 font-display text-3xl text-cream sm:text-4xl">Admin dashboard</h1>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-mist">
                  Manage jewellery listings, upload optimized photos, and organize pieces by category.
                </p>
              </div>
              <div className="flex gap-3">
                <div className="min-w-28 rounded-2xl border border-hairline bg-card px-5 py-3">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-mist/60">Published</p>
                  <p className="mt-1 font-display text-2xl text-champagne">{activeCount}</p>
                </div>
                <div className="min-w-28 rounded-2xl border border-hairline bg-card px-5 py-3">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-mist/60">Total products</p>
                  <p className="mt-1 font-display text-2xl text-cream">{products.length}</p>
                </div>
              </div>
            </div>
          </section>

          <section id="products" className="scroll-mt-8 border-t border-hairline pt-8" aria-labelledby="products-heading">
            <h2 id="products-heading" className="sr-only">Product management</h2>
            <ProductAdmin initialProducts={products} />
          </section>
        </div>
      </div>
    </main>
  );
}

function AdminLoading() {
  return (
    <main className="min-h-screen bg-ink px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="skeleton h-12 w-56 rounded-2xl" />
        <div className="skeleton mt-8 h-24 rounded-3xl" />
        <div className="skeleton mt-8 h-[32rem] rounded-3xl" role="status">Loading product administration…</div>
      </div>
    </main>
  );
}