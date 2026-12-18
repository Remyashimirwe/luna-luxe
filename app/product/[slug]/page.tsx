import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getCategory, relatedProducts } from "@/lib/products";
import { getCatalogProducts } from "@/lib/catalog";
import { ProductDetail } from "@/components/product/product-detail";
import { RecentlyViewedTracker } from "@/components/product/recently-viewed-tracker";
import { ProductGrid } from "@/components/commerce/product-grid";
import { SectionHeader } from "@/components/ui/section-header";
import { ChevronRightIcon } from "@/components/ui/icons";
import { SiteShell } from "@/components/layout/site-shell";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

const placeholderSlug = "__catalog_product__";

export function generateStaticParams() {
  return [{ slug: placeholderSlug }];
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === placeholderSlug) return { title: "Product | LUNA-LUXE" };

  const products = await getCatalogProducts();
  const product = products.find((item) => item.slug === slug);
  if (!product) return { title: "Product not found" };

  return {
    title: product.isTemporary ? `Preview: ${product.name}` : product.name,
    description: product.description,
    alternates: { canonical: `/product/${product.slug}` },
    robots: product.isTemporary ? { index: false, follow: false } : undefined,
    openGraph: {
      title: product.name,
      description: product.description,
      type: "website",
      images: [{ url: product.image, width: 1200, height: 1500, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.description,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  return (
    <Suspense fallback={<ProductLoading />}>
      <ProductContent slug={slug} />
    </Suspense>
  );
}

async function ProductContent({ slug }: { slug: string }) {
  if (slug === placeholderSlug) notFound();

  await connection();
  const products = await getCatalogProducts();
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const related = relatedProducts(product, 4, products);

  const jsonLd = product.isTemporary ? null : {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: [product.image],
    description: product.description,
    sku: `LX-${product.slug.slice(0, 4).toUpperCase()}`,
    brand: { "@type": "Brand", name: "LUNA-LUXE" },
    ...(product.category !== "necklaces" && product.metal ? { material: product.metal } : {}),
    ...(product.reviews > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviews,
          },
        }
      : {}),
    offers: {
      "@type": "Offer",
      url: `https://lunaluxe.store/product/${product.slug}`,
      priceCurrency: "RWF",
      price: product.price,
      availability:
        product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return (
    <SiteShell>
      <div className="shell py-6 sm:py-9">
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      ) : null}
      <RecentlyViewedTracker slug={product.slug} />

      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-mist/60"
      >
        <Link href="/" className="transition hover:text-champagne">
          Home
        </Link>
        <ChevronRightIcon className="size-3" />
        <Link href="/shop" className="transition hover:text-champagne">
          Shop
        </Link>
        {category ? (
          <>
            <ChevronRightIcon className="size-3" />
            <Link
              href={`/shop?category=${category.slug}`}
              className="transition hover:text-champagne"
            >
              {category.name}
            </Link>
          </>
        ) : null}
        <span className="flex min-w-0 items-center gap-1.5">
          <ChevronRightIcon className="size-3 shrink-0" />
          <span className="truncate text-cream">{product.name}</span>
        </span>
      </nav>

      <ProductDetail product={product} />

      <section className="mt-16 border-t border-hairline pt-10" aria-labelledby="related-title">
        <SectionHeader
          id="related-title"
          eyebrow="Styled together"
          title="Complete the look"
          description="Pieces that sit beautifully beside this one."
          href={`/shop?category=${product.category}`}
          linkLabel={`More ${category?.name.toLowerCase() ?? "pieces"}`}
        />
        <ProductGrid products={related} />
      </section>
      </div>
    </SiteShell>
  );
}

function ProductLoading() {
  return (
    <SiteShell>
      <div className="shell py-6 sm:py-9" role="status" aria-label="Loading product">
        <div className="skeleton h-[32rem] rounded-3xl" />
        <span className="sr-only">Loading product details…</span>
      </div>
    </SiteShell>
  );
}
