import { z } from "zod";
import { PRODUCT_IMAGE_MAX_BYTES } from "@/lib/product-constants";

export { PRODUCT_IMAGE_MAX_BYTES } from "@/lib/product-constants";

const productImageKeySchema = z.string().regex(/^products\/[0-9a-f-]{36}\.webp$/i);

export const productInputSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    category: z.enum(["necklaces", "rings", "earrings", "bracelets", "watches", "sets"]),
    price: z.number().int().positive().max(100_000_000),
    compareAt: z.number().int().positive().max(100_000_000).nullable().default(null),
    stock: z.number().int().min(0).max(100_000),
    imageKey: productImageKeySchema,
    metal: z.string().trim().max(80).default(""),
    stone: z.string().trim().max(80).default(""),
    description: z.string().trim().max(1500).default(""),
    details: z.array(z.string().trim().min(1).max(160)).max(8).default([]),
    tags: z.array(z.string().trim().min(1).max(32)).max(12).default([]),
    isNew: z.boolean().default(true),
    bestseller: z.boolean().default(false),
    isActive: z.boolean().default(true),
  })
  .superRefine((value, context) => {
    if (value.compareAt !== null && value.compareAt <= value.price) {
      context.addIssue({
        code: "custom",
        path: ["compareAt"],
        message: "The original price must be greater than the current price.",
      });
    }
  })
  .transform((value) => value.category === "necklaces"
    ? { ...value, metal: "", stone: "" }
    : value);

export const uploadRequestSchema = z.object({
  contentType: z.literal("image/webp"),
  size: z.number().int().positive().max(PRODUCT_IMAGE_MAX_BYTES),
});

export const uploadDeleteSchema = z.object({ key: productImageKeySchema });