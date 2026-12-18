export type CategorySlug =
  | "necklaces"
  | "rings"
  | "earrings"
  | "bracelets"
  | "watches"
  | "sets";

export type Category = {
  slug: CategorySlug;
  name: string;
};

export type Product = {
  slug: string;
  name: string;
  category: CategorySlug;
  price: number;
  compareAt?: number;
  rating: number;
  reviews: number;
  image: string;
  isNew?: boolean;
  bestseller?: boolean;
  isTemporary?: boolean;
  stock: number;
  metal: string;
  stone: string;
  description: string;
  details: string[];
  tags: string[];
};

const unsplashImage = (id: string, width: number) =>
  `https://images.unsplash.com/photo-${id}?w=${width}&q=85`;

export const campaignImages = {
  hero: unsplashImage("1617038220319-276d3cfab638", 1800),
  necklace: unsplashImage("1515562141207-7a88fb7ce338", 900),
  set: unsplashImage("1617038220319-276d3cfab638", 900),
};

export function clampQuantity(quantity: number, stock: number): number {
  const requested = Number.isFinite(quantity) ? Math.floor(quantity) : 0;
  const available = Number.isFinite(stock) ? Math.floor(stock) : 0;
  return Math.min(10, Math.max(0, requested), Math.max(0, available));
}

export const categories: Category[] = [
  { slug: "necklaces", name: "Necklaces" },
  { slug: "rings", name: "Rings" },
  { slug: "earrings", name: "Earrings" },
  { slug: "bracelets", name: "Bracelets" },
  { slug: "watches", name: "Watches" },
  { slug: "sets", name: "Sets" },
];

export const temporaryProducts: Product[] = [
  {
    slug: "preview-luna-pendant-necklace",
    name: "Luna Pendant Necklace",
    category: "necklaces",
    price: 25000,
    rating: 0,
    reviews: 0,
    image: unsplashImage("1515562141207-7a88fb7ce338", 1200),
    isTemporary: true,
    stock: 5,
    metal: "Placeholder — to be confirmed",
    stone: "Placeholder — to be confirmed",
    description:
      "Temporary sample listing for the storefront preview. The editorial photo is illustrative and does not represent confirmed product stock or specifications.",
    details: [
      "Temporary listing for design preview only",
      "Product specifications are not yet confirmed",
      "Photo is illustrative and may not depict the final item",
    ],
    tags: ["preview", "necklace", "sample"],
  },
  {
    slug: "preview-sculpted-hoop-earrings",
    name: "Sculpted Hoop Earrings",
    category: "earrings",
    price: 18000,
    rating: 0,
    reviews: 0,
    image: unsplashImage("1531995811006-35cb42e1a022", 1200),
    isTemporary: true,
    stock: 4,
    metal: "Placeholder — to be confirmed",
    stone: "Placeholder — to be confirmed",
    description:
      "Temporary sample listing for the storefront preview. The editorial photo is illustrative and does not represent confirmed product stock or specifications.",
    details: [
      "Temporary listing for design preview only",
      "Product materials and dimensions are not yet confirmed",
      "Photo is illustrative and may not depict the final item",
    ],
    tags: ["preview", "earrings", "sample"],
  },
  {
    slug: "preview-midnight-signet-ring",
    name: "Midnight Signet Ring",
    category: "rings",
    price: 32000,
    rating: 0,
    reviews: 0,
    image: unsplashImage("1531995811006-35cb42e1a022", 1200),
    isTemporary: true,
    stock: 3,
    metal: "Placeholder — to be confirmed",
    stone: "Placeholder — to be confirmed",
    description:
      "Temporary sample listing for the storefront preview. The editorial photo is illustrative and does not represent confirmed product stock or specifications.",
    details: [
      "Temporary listing for design preview only",
      "Product materials and dimensions are not yet confirmed",
      "Photo is illustrative and may not depict the final item",
    ],
    tags: ["preview", "ring", "sample"],
  },
  {
    slug: "preview-golden-chain-bracelet",
    name: "Golden Chain Bracelet",
    category: "bracelets",
    price: 22000,
    rating: 0,
    reviews: 0,
    image: unsplashImage("1515562141207-7a88fb7ce338", 1200),
    isTemporary: true,
    stock: 6,
    metal: "Placeholder — to be confirmed",
    stone: "Placeholder — to be confirmed",
    description:
      "Temporary sample listing for the storefront preview. The editorial photo is illustrative and does not represent confirmed product stock or specifications.",
    details: [
      "Temporary listing for design preview only",
      "Product materials and dimensions are not yet confirmed",
      "Photo is illustrative and may not depict the final item",
    ],
    tags: ["preview", "bracelet", "sample"],
  },
  {
    slug: "preview-gold-tone-watch",
    name: "Gold-Tone Watch",
    category: "watches",
    price: 48000,
    rating: 0,
    reviews: 0,
    image: unsplashImage("1617038220319-276d3cfab638", 1200),
    isTemporary: true,
    stock: 2,
    metal: "Placeholder — to be confirmed",
    stone: "Placeholder — to be confirmed",
    description:
      "Temporary sample listing for the storefront preview. The editorial photo is illustrative and does not represent confirmed product stock or specifications.",
    details: [
      "Temporary listing for design preview only",
      "Product materials and dimensions are not yet confirmed",
      "Photo is illustrative and may not depict the final item",
    ],
    tags: ["preview", "watch", "sample"],
  },
  {
    slug: "preview-celeste-jewellery-set",
    name: "Celeste Jewellery Set",
    category: "sets",
    price: 42000,
    rating: 0,
    reviews: 0,
    image: unsplashImage("1617038220319-276d3cfab638", 1200),
    isTemporary: true,
    stock: 3,
    metal: "Placeholder — to be confirmed",
    stone: "Placeholder — to be confirmed",
    description:
      "Temporary sample listing for the storefront preview. The editorial photo is illustrative and does not represent confirmed product stock or specifications.",
    details: [
      "Temporary listing for design preview only",
      "Product materials and dimensions are not yet confirmed",
      "Photo is illustrative and may not depict the final item",
    ],
    tags: ["preview", "set", "sample"],
  },
];

export const products: Product[] = temporaryProducts;

export function getFlashDeals(catalog: Product[]) {
  return catalog.filter((product) => product.compareAt).slice(0, 6);
}

export function getNewArrivals(catalog: Product[]) {
  return [...catalog]
    .filter((product) => !product.isTemporary && product.isNew)
    .sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) || b.rating - a.rating)
    .slice(0, 8);
}

export function getBestSellers(catalog: Product[]) {
  return [...catalog]
    .filter((product) => !product.isTemporary && product.bestseller)
    .sort(
      (a, b) =>
        Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)) ||
        b.reviews - a.reviews,
    )
    .slice(0, 8);
}

export function getRecommended(catalog: Product[]) {
  return catalog.slice(0, 8);
}

export const flashDeals = getFlashDeals(products);
export const newArrivals = getNewArrivals(products);
export const bestSellers = getBestSellers(products);
export const recommended = getRecommended(products);

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}

export function discountPercent(product: Product): number | null {
  if (!product.compareAt || product.compareAt <= product.price) return null;
  return Math.round(((product.compareAt - product.price) / product.compareAt) * 100);
}

export function relatedProducts(product: Product, limit = 4, catalog: Product[] = products): Product[] {
  return catalog
    .filter((item) => item.slug !== product.slug)
    .sort((a, b) => {
      const aScore = (a.category === product.category ? 2 : 0) + a.rating / 5;
      const bScore = (b.category === product.category ? 2 : 0) + b.rating / 5;
      return bScore - aScore;
    })
    .slice(0, limit);
}
