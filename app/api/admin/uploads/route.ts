import { randomUUID } from "node:crypto";
import { adminApiGuard } from "@/lib/admin";
import { PRODUCT_IMAGE_MAX_BYTES, uploadDeleteSchema, uploadRequestSchema } from "@/lib/product-validation";
import { getProductFiles } from "@/lib/storage";

export async function POST(request: Request) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Choose a valid product image." }, { status: 400 });
  }

  const parsed = uploadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: `Use a WebP image smaller than ${PRODUCT_IMAGE_MAX_BYTES / 1_000_000} MB.` },
      { status: 400 },
    );
  }

  const key = `products/${randomUUID()}.webp`;
  try {
    const upload = await getProductFiles().signedUploadUrl(key, {
      contentType: parsed.data.contentType,
      maxSize: parsed.data.size,
      expiresIn: 300,
    });
    return Response.json({ key, upload });
  } catch {
    return Response.json({ error: "Image storage is unavailable. Try again shortly." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Choose a valid product image." }, { status: 400 });
  }

  const parsed = uploadDeleteSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "This image cannot be removed." }, { status: 400 });

  try {
    const files = getProductFiles();
    if (await files.exists(parsed.data.key)) await files.delete(parsed.data.key);
    return Response.json({ message: "Uploaded image cleaned up." });
  } catch {
    return Response.json({ error: "Image storage is unavailable. Try again shortly." }, { status: 503 });
  }
}