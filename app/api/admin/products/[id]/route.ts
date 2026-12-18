import { revalidateTag } from "next/cache";
import { adminApiGuard } from "@/lib/admin";
import { getPrisma } from "@/lib/prisma";
import { productInputSchema } from "@/lib/product-validation";
import { getProductFiles } from "@/lib/storage";

type ProductRouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: ProductRouteContext) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Enter valid product details." }, { status: 400 });
  }

  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Check the product details." }, { status: 400 });
  }

  try {
    const { id } = await params;
    const prisma = getPrisma();
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return Response.json({ error: "Product not found." }, { status: 404 });

    const files = getProductFiles();
    if (existing.imageKey !== parsed.data.imageKey && !(await files.exists(parsed.data.imageKey))) {
      return Response.json({ error: "Upload the product image before saving." }, { status: 400 });
    }

    await prisma.product.update({ where: { id }, data: parsed.data });
    if (existing.imageKey !== parsed.data.imageKey) {
      await files.delete(existing.imageKey).catch(() => undefined);
    }
    revalidateTag("catalog", "max");
    return Response.json({ message: "Product updated." });
  } catch {
    return Response.json({ error: "Product service is temporarily unavailable." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: ProductRouteContext) {
  const denied = await adminApiGuard();
  if (denied) return denied;

  try {
    const { id } = await params;
    const prisma = getPrisma();
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return Response.json({ error: "Product not found." }, { status: 404 });

    await prisma.product.delete({ where: { id } });
    await getProductFiles().delete(existing.imageKey).catch(() => undefined);
    revalidateTag("catalog", "max");
    return Response.json({ message: "Product removed." });
  } catch {
    return Response.json({ error: "Product service is temporarily unavailable." }, { status: 503 });
  }
}