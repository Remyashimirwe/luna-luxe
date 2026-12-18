import { randomUUID } from "node:crypto";
import { revalidateTag } from "next/cache";
import { adminApiGuard } from "@/lib/admin";
import { getPrisma } from "@/lib/prisma";
import { productInputSchema } from "@/lib/product-validation";
import { getProductFiles } from "@/lib/storage";

export async function POST(request: Request) {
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
    if (!(await getProductFiles().exists(parsed.data.imageKey))) {
      return Response.json({ error: "Upload the product image before saving." }, { status: 400 });
    }

    const slugBase = parsed.data.name
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 72);

    const product = await getPrisma().product.create({
      data: {
        ...parsed.data,
        slug: `${slugBase || "jewellery"}-${randomUUID().slice(0, 8)}`,
      },
    });
    revalidateTag("catalog", "max");
    return Response.json(
      { message: "Product added to the collection.", id: product.id, slug: product.slug },
      { status: 201 },
    );
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return Response.json({ error: "That product could not be saved because its details already exist." }, { status: 409 });
    }
    return Response.json({ error: "Product service is temporarily unavailable." }, { status: 503 });
  }
}