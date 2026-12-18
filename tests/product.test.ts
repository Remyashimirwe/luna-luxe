import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PRODUCT_IMAGE_MAX_BYTES, productInputSchema, uploadRequestSchema } from "../lib/product-validation";

const validProduct = {
  name: "Amethyst pendant",
  category: "necklaces",
  price: 25000,
  compareAt: null,
  stock: 5,
  imageKey: "products/123e4567-e89b-12d3-a456-426614174000.webp",
  metal: "Gold",
  stone: "Amethyst",
  description: "A violet pendant.",
  details: [],
  tags: ["pendant", "amethyst"],
  isNew: true,
  bestseller: false,
  isActive: true,
};

describe("product management validation", () => {
  it("accepts products in the supported jewellery categories", () => {
    assert.equal(productInputSchema.safeParse(validProduct).success, true);
  });

  it("clears material and stone for necklaces but retains them for other categories", () => {
    const necklace = productInputSchema.parse(validProduct);
    assert.equal(necklace.metal, "");
    assert.equal(necklace.stone, "");

    const ring = productInputSchema.parse({ ...validProduct, category: "rings" });
    assert.equal(ring.metal, "Gold");
    assert.equal(ring.stone, "Amethyst");
  });

  it("rejects unknown categories and invalid discount prices", () => {
    assert.equal(productInputSchema.safeParse({ ...validProduct, category: "shoes" }).success, false);
    assert.equal(productInputSchema.safeParse({ ...validProduct, compareAt: 20000 }).success, false);
  });

  it("only accepts generated product image keys, not arbitrary URLs or paths", () => {
    assert.equal(productInputSchema.safeParse({ ...validProduct, imageKey: "https://example.com/image.webp" }).success, false);
    assert.equal(productInputSchema.safeParse({ ...validProduct, imageKey: "../private.webp" }).success, false);
  });

  it("limits signed uploads to optimized WebP images within the configured maximum", () => {
    assert.equal(uploadRequestSchema.safeParse({ contentType: "image/webp", size: PRODUCT_IMAGE_MAX_BYTES }).success, true);
    assert.equal(uploadRequestSchema.safeParse({ contentType: "image/webp", size: PRODUCT_IMAGE_MAX_BYTES + 1 }).success, false);
    assert.equal(uploadRequestSchema.safeParse({ contentType: "image/svg+xml", size: 100 }).success, false);
  });
});