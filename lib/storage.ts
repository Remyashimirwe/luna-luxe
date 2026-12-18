import "server-only";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

export const PRODUCT_IMAGE_BUCKET = "luna-product-images";

function createProductFiles() {
  return new Files({ adapter: neon({ bucket: PRODUCT_IMAGE_BUCKET }) });
}

let productFiles: ReturnType<typeof createProductFiles> | undefined;

export function getProductFiles() {
  if (
    !process.env.AWS_ACCESS_KEY_ID ||
    !process.env.AWS_SECRET_ACCESS_KEY ||
    !process.env.AWS_ENDPOINT_URL_S3 ||
    !process.env.AWS_REGION
  ) {
    throw new Error("Neon Object Storage is not configured. Run neon env pull.");
  }

  productFiles ??= createProductFiles();
  return productFiles;
}

export function getProductImageUrl(imageKey: string) {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  if (!endpoint) throw new Error("Neon Object Storage is not configured.");

  const path = imageKey.split("/").map(encodeURIComponent).join("/");
  return `${endpoint.replace(/\/+$/, "")}/${PRODUCT_IMAGE_BUCKET}/${path}`;
}