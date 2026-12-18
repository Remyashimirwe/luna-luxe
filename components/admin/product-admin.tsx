"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { categories, type Product } from "@/lib/products";
import { PRODUCT_IMAGE_MAX_BYTES } from "@/lib/product-constants";
import { formatPrice } from "@/lib/format";
import { CloseIcon, GemIcon } from "@/components/ui/icons";

type ManagedProduct = Product & {
  id: string;
  imageKey: string;
  isActive: boolean;
};

type ProductForm = {
  name: string;
  category: Product["category"];
  price: string;
  compareAt: string;
  stock: string;
  metal: string;
  stone: string;
  description: string;
  tags: string;
  isNew: boolean;
  bestseller: boolean;
  isActive: boolean;
};

type UploadContract =
  | { method: "PUT"; url: string; headers?: Record<string, string> }
  | { method: "POST"; url: string; fields: Record<string, string> };

const emptyForm: ProductForm = {
  name: "",
  category: "necklaces",
  price: "",
  compareAt: "",
  stock: "0",
  metal: "",
  stone: "",
  description: "",
  tags: "",
  isNew: true,
  bestseller: false,
  isActive: true,
};

const acceptedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const formFieldClass = "field h-11 w-full rounded-xl border border-hairline bg-ink/70 px-3 text-sm text-cream outline-none transition focus:border-gold/60 focus:ring-2 focus:ring-gold/15";

function errorMessage(result: unknown, fallback: string) {
  if (result && typeof result === "object" && "error" in result && typeof result.error === "string") {
    return result.error;
  }
  return fallback;
}

async function optimizeImage(file: File) {
  if (!acceptedImageTypes.has(file.type)) {
    throw new Error("Choose a JPEG, PNG, WebP, or AVIF image.");
  }
  if (file.size > 15_000_000) throw new Error("The source image must be smaller than 15 MB.");

  const bitmap = await createImageBitmap(file);
  if (bitmap.width * bitmap.height > 50_000_000) {
    bitmap.close();
    throw new Error("This image is too large to process. Choose a smaller photo.");
  }

  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  context?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const optimized = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
  if (!optimized || optimized.type !== "image/webp") throw new Error("This browser could not optimize the image.");
  if (optimized.size > PRODUCT_IMAGE_MAX_BYTES) {
    throw new Error("The optimized photo is still too large. Choose a simpler image.");
  }
  return optimized;
}

async function uploadImage(image: Blob) {
  const signedResponse = await fetch("/api/admin/uploads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contentType: image.type, size: image.size }),
  });
  const signedResult = await signedResponse.json().catch(() => null) as { key?: string; upload?: UploadContract; error?: string } | null;
  if (!signedResponse.ok || !signedResult?.key || !signedResult.upload) {
    throw new Error(signedResult?.error ?? "Could not prepare the image upload.");
  }

  const upload = signedResult.upload;
  let response: Response;
  if (upload.method === "PUT") {
    response = await fetch(upload.url, { method: "PUT", headers: upload.headers, body: image });
  } else {
    const formData = new FormData();
    for (const [name, value] of Object.entries(upload.fields)) formData.append(name, value);
    formData.append("file", image, "product.webp");
    response = await fetch(upload.url, { method: "POST", body: formData });
  }
  if (!response.ok) throw new Error("The image upload did not finish. Please try again.");
  return signedResult.key;
}

export function ProductAdmin({ initialProducts }: { initialProducts: ManagedProduct[] }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editing, setEditing] = useState<ManagedProduct | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function resetForm() {
    setForm(emptyForm);
    setEditing(null);
    setMessage("");
    setError("");
    if (fileInput.current) fileInput.current.value = "";
  }

  function startEditing(product: ManagedProduct) {
    setEditing(product);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      compareAt: product.compareAt ? String(product.compareAt) : "",
      stock: String(product.stock),
      metal: product.metal,
      stone: product.stone,
      description: product.description,
      tags: product.tags.join(", "),
      isNew: Boolean(product.isNew),
      bestseller: Boolean(product.bestseller),
      isActive: product.isActive,
    });
    setMessage("");
    setError("");
    if (fileInput.current) fileInput.current.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const file = fileInput.current?.files?.[0];
      let imageKey = editing?.imageKey;
      if (file) {
        setMessage("Optimizing and uploading photo…");
        imageKey = await uploadImage(await optimizeImage(file));
      }
      if (!imageKey) throw new Error("Choose a product photo before saving.");

      const compareAt = form.compareAt.trim() ? Number(form.compareAt) : null;
      const payload = {
        name: form.name,
        category: form.category,
        price: Number(form.price),
        compareAt,
        stock: Number(form.stock),
        imageKey,
        metal: form.category === "necklaces" ? "" : form.metal,
        stone: form.category === "necklaces" ? "" : form.stone,
        description: form.description,
        details: [],
        tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        isNew: form.isNew,
        bestseller: form.bestseller,
        isActive: form.isActive,
      };

      setMessage(editing ? "Saving product details…" : "Adding product to the collection…");
      const response = await fetch(editing ? `/api/admin/products/${editing.id}` : "/api/admin/products", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null) as unknown;
      if (!response.ok) throw new Error(errorMessage(result, "The product could not be saved."));

      resetForm();
      setMessage(errorMessage(result, editing ? "Product updated." : "Product added."));
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
      setMessage("");
    } finally {
      setBusy(false);
    }
  }

  async function changeVisibility(product: ManagedProduct) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: product.name,
          category: product.category,
          price: product.price,
          compareAt: product.compareAt ?? null,
          stock: product.stock,
          imageKey: product.imageKey,
          metal: product.metal,
          stone: product.stone,
          description: product.description,
          details: product.details,
          tags: product.tags,
          isNew: product.isNew ?? false,
          bestseller: product.bestseller ?? false,
          isActive: !product.isActive,
        }),
      });
      const result = await response.json().catch(() => null) as unknown;
      if (!response.ok) throw new Error(errorMessage(result, "The product visibility could not be changed."));
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(product: ManagedProduct) {
    if (!window.confirm(`Remove ${product.name} from the catalogue?`)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      const result = await response.json().catch(() => null) as unknown;
      if (!response.ok) throw new Error(errorMessage(result, "The product could not be removed."));
      if (editing?.id === product.id) resetForm();
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(320px,0.8fr)_1.2fr]">
      <section id="product-form" className="scroll-mt-8 rounded-3xl border border-hairline bg-card/80 p-5 sm:p-7" aria-labelledby="product-form-title">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow">{editing ? "Update details" : "New listing"}</p>
            <h2 id="product-form-title" className="mt-1 font-display text-2xl text-cream">
              {editing ? "Edit product" : "Add a product"}
            </h2>
          </div>
          <span className="grid size-10 place-items-center rounded-full border border-gold/25 bg-gold/5 text-champagne">
            <GemIcon className="size-5" />
          </span>
        </div>

        <form className="mt-6 space-y-4" onSubmit={submitProduct}>
          <div>
            <label htmlFor="product-name" className="mb-1.5 block text-xs font-medium text-cream">Product name</label>
            <input id="product-name" required minLength={2} maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={formFieldClass} placeholder="e.g. Celestial pendant necklace" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="product-category" className="mb-1.5 block text-xs font-medium text-cream">Category</label>
              <select id="product-category" value={form.category} onChange={(event) => {
                const category = event.target.value as Product["category"];
                setForm((current) => ({
                  ...current,
                  category,
                  ...(category === "necklaces" ? { metal: "", stone: "" } : {}),
                }));
              }} className={formFieldClass}>
                {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="product-stock" className="mb-1.5 block text-xs font-medium text-cream">Stock quantity</label>
              <input id="product-stock" type="number" min="0" max="100000" step="1" required value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} className={formFieldClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="product-price" className="mb-1.5 block text-xs font-medium text-cream">Price (RWF)</label>
              <input id="product-price" type="number" min="1" max="100000000" step="1" required value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className={formFieldClass} />
            </div>
            <div>
              <label htmlFor="product-compare-at" className="mb-1.5 block text-xs font-medium text-cream">Original price</label>
              <input id="product-compare-at" type="number" min="1" max="100000000" step="1" value={form.compareAt} onChange={(event) => setForm({ ...form, compareAt: event.target.value })} className={formFieldClass} placeholder="Optional" />
            </div>
          </div>

          <div>
            <label htmlFor="product-photo" className="mb-1.5 block text-xs font-medium text-cream">Product photo</label>
            <input ref={fileInput} id="product-photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required={!editing} className="block min-h-11 w-full cursor-pointer rounded-xl border border-hairline bg-ink/70 text-xs text-mist file:mr-3 file:h-11 file:border-0 file:bg-gold/10 file:px-3 file:text-xs file:font-semibold file:text-champagne" />
            <p className="mt-1.5 text-[10px] leading-relaxed text-mist/60">
              Resized to 1,600 px and optimized as WebP before a direct upload. Maximum optimized size: 5 MB.
              {editing ? " Leave empty to keep the current photo." : ""}
            </p>
          </div>

          {form.category !== "necklaces" ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="product-metal" className="mb-1.5 block text-xs font-medium text-cream">Material</label>
                <input id="product-metal" maxLength={80} value={form.metal} onChange={(event) => setForm({ ...form, metal: event.target.value })} className={formFieldClass} placeholder="e.g. 18k gold" />
              </div>
              <div>
                <label htmlFor="product-stone" className="mb-1.5 block text-xs font-medium text-cream">Stone</label>
                <input id="product-stone" maxLength={80} value={form.stone} onChange={(event) => setForm({ ...form, stone: event.target.value })} className={formFieldClass} placeholder="e.g. Amethyst" />
              </div>
            </div>
          ) : null}

          <div>
            <label htmlFor="product-description" className="mb-1.5 block text-xs font-medium text-cream">Description</label>
            <textarea id="product-description" maxLength={1500} rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="field w-full rounded-xl border border-hairline bg-ink/70 px-3 py-2.5 text-sm text-cream outline-none transition focus:border-gold/60 focus:ring-2 focus:ring-gold/15" placeholder="Describe the piece and its details." />
          </div>

          <div>
            <label htmlFor="product-tags" className="mb-1.5 block text-xs font-medium text-cream">Search tags</label>
            <input id="product-tags" maxLength={300} value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} className={formFieldClass} placeholder="gold, gift, everyday (comma separated)" />
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-mist">
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isNew} onChange={(event) => setForm({ ...form, isNew: event.target.checked })} className="accent-gold" /> New arrival</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.bestseller} onChange={(event) => setForm({ ...form, bestseller: event.target.checked })} className="accent-gold" /> Bestseller</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="accent-gold" /> Visible in store</label>
          </div>

          {error ? <p role="alert" className="text-xs leading-relaxed text-rose-gold">{error}</p> : null}
          {message ? <p role="status" className="text-xs leading-relaxed text-champagne">{message}</p> : null}

          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={busy} className="btn btn-gold h-11 flex-1 justify-center disabled:cursor-wait disabled:opacity-60">
              {busy ? "Saving…" : editing ? "Save changes" : "Add product"}
            </button>
            {editing ? <button type="button" onClick={resetForm} disabled={busy} aria-label="Cancel editing" className="grid size-11 place-items-center rounded-xl border border-hairline text-mist transition hover:text-cream disabled:opacity-50"><CloseIcon className="size-4" /></button> : null}
          </div>
        </form>
      </section>

      <section id="catalogue-list" className="scroll-mt-8" aria-labelledby="catalogue-title">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Current inventory</p>
            <h2 id="catalogue-title" className="mt-1 font-display text-2xl text-cream">Your catalogue</h2>
          </div>
          <span className="text-xs text-mist/65">{initialProducts.length} {initialProducts.length === 1 ? "item" : "items"}</span>
        </div>

        {initialProducts.length ? (
          <ul className="space-y-3">
            {initialProducts.map((product) => (
              <li key={product.id} className="flex gap-3 rounded-2xl border border-hairline bg-card/75 p-3 sm:gap-4 sm:p-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-panel sm:size-24">
                  <Image src={product.image} alt={product.name} fill sizes="96px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-mist/60">{product.category} · {product.stock} in stock</p>
                      <p className="mt-1 truncate font-medium text-cream">{product.name}</p>
                      <p className="mt-1 text-sm font-semibold text-champagne">{formatPrice(product.price)}</p>
                    </div>
                    <span className={`rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.12em] ${product.isActive ? "border-gold/25 bg-gold/5 text-champagne" : "border-hairline text-mist/60"}`}>
                      {product.isActive ? "Published" : "Hidden"}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => startEditing(product)} disabled={busy} className="rounded-full border border-hairline px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-mist transition hover:border-gold/40 hover:text-cream disabled:opacity-50">Edit</button>
                    <button type="button" onClick={() => changeVisibility(product)} disabled={busy} className="rounded-full border border-gold/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-champagne transition hover:bg-gold/10 disabled:opacity-50">{product.isActive ? "Hide" : "Publish"}</button>
                    <button type="button" onClick={() => deleteProduct(product)} disabled={busy} className="rounded-full border border-hairline px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-mist transition hover:border-rose-gold/40 hover:text-rose-gold disabled:opacity-50">Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-3xl border border-dashed border-hairline bg-card/40 px-6 py-14 text-center">
            <p className="font-display text-xl text-cream">No products yet</p>
            <p className="mt-2 text-sm text-mist">Add your first jewellery piece using the form.</p>
          </div>
        )}
      </section>
    </div>
  );
}