import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPrisma } from "@/lib/prisma";
import { getProductImageUrl } from "@/lib/storage";
import { temporaryProducts, type CategorySlug, type Product } from "@/lib/products";

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  compareAt: number | null;
  stock: number;
  imageKey: string;
  metal: string;
  stone: string;
  description: string;
  details: string[];
  tags: string[];
  isNew: boolean;
  bestseller: boolean;
  isActive: boolean;
};

export type AdminProduct = Product & {
  id: string;
  imageKey: string;
  isActive: boolean;
};

function toProduct(row: ProductRow): AdminProduct {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category as CategorySlug,
    price: row.price,
    compareAt: row.compareAt ?? undefined,
    rating: 0,
    reviews: 0,
    image: getProductImageUrl(row.imageKey),
    isNew: row.isNew,
    bestseller: row.bestseller,
    isTemporary: false,
    stock: row.stock,
    metal: row.metal,
    stone: row.stone,
    description: row.description,
    details: row.details,
    tags: row.tags,
    imageKey: row.imageKey,
    isActive: row.isActive,
  };
}

export async function getCatalogProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const rows = await getPrisma().product.findMany({
    where: { isActive: true },
    orderBy: [{ isNew: "desc" }, { createdAt: "desc" }],
  });

  return [...rows.map(toProduct), ...temporaryProducts];
}

export async function getAdminProducts(): Promise<AdminProduct[]> {
  const rows = await getPrisma().product.findMany({
    orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
  });

  return rows.map(toProduct);
}