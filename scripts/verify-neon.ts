import { config } from "dotenv";
import { randomBytes } from "node:crypto";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../generated/prisma/client";

config({ path: [".env.local", ".env"], quiet: true });

async function main() {
const baseUrl = process.env.SMOKE_TEST_BASE_URL ?? "http://127.0.0.1:3000";
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = randomBytes(24).toString("base64url");
const productName = `Neon smoke pendant ${randomBytes(4).toString("hex")}`;
const cookies = new Map<string, string>();
let createdUser = false;
let imageKey = "";
let productId = "";
let stage = "configuration";
let passed = false;

if (!process.env.DATABASE_URL || !adminEmail) {
  throw new Error("Set DATABASE_URL and ADMIN_EMAIL before running this smoke test.");
}

function saveCookies(response: Response) {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const values = headers.getSetCookie?.() ?? [response.headers.get("set-cookie")].filter((value): value is string => Boolean(value));
  for (const header of values) {
    const pair = header.split(";", 1)[0];
    const separator = pair.indexOf("=");
    if (separator > 0) cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
  }
}

function cookieHeader() {
  return [...cookies].map(([name, value]) => `${name}=${value}`).join("; ");
}

async function responseJson(response: Response) {
  return response.json().catch(() => ({})) as Promise<Record<string, unknown>>;
}

try {
  stage = "test account registration";
  const registration = await fetch(`${baseUrl}/api/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Neon smoke test", email: adminEmail, password }),
  });
  if (registration.status !== 201) throw new Error("registration failed");
  createdUser = true;

  stage = "admin access control";
  const denied = await fetch(`${baseUrl}/api/admin/uploads`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  if (denied.status !== 401) throw new Error("unauthenticated admin request was not rejected");

  stage = "Auth.js sign-in";
  const csrfResponse = await fetch(`${baseUrl}/api/auth/csrf`);
  saveCookies(csrfResponse);
  const csrf = await responseJson(csrfResponse);
  if (typeof csrf.csrfToken !== "string") throw new Error("CSRF token missing");
  const signIn = await fetch(`${baseUrl}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "x-auth-return-redirect": "1",
      cookie: cookieHeader(),
    },
    body: new URLSearchParams({ email: adminEmail, password, csrfToken: csrf.csrfToken, callbackUrl: baseUrl }),
    redirect: "manual",
  });
  saveCookies(signIn);
  const signInResult = await responseJson(signIn);
  const signInUrl = typeof signInResult.url === "string" ? new URL(signInResult.url) : null;
  if (!signIn.ok || !signInUrl || signInUrl.searchParams.has("error")) throw new Error("sign-in failed");
  const sessionResponse = await fetch(`${baseUrl}/api/auth/session`, { headers: { cookie: cookieHeader() } });
  const session = await responseJson(sessionResponse);
  const sessionUser = session.user as { email?: string } | undefined;
  if (sessionUser?.email !== adminEmail) throw new Error("authenticated session missing");

  stage = "signed image upload";
  const webp = Buffer.from("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEAAUAmJaQAA3AA/v89WAAAAA==", "base64");
  const signedResponse = await fetch(`${baseUrl}/api/admin/uploads`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: cookieHeader() },
    body: JSON.stringify({ contentType: "image/webp", size: webp.byteLength }),
  });
  const signed = await responseJson(signedResponse);
  if (!signedResponse.ok || typeof signed.key !== "string" || !signed.upload || typeof signed.upload !== "object") {
    throw new Error("signed upload URL unavailable");
  }
  imageKey = signed.key;
  const upload = signed.upload as {
    method: "PUT" | "POST";
    url: string;
    headers?: Record<string, string>;
    fields?: Record<string, string>;
  };
  let uploaded: Response;
  if (upload.method === "PUT") {
    uploaded = await fetch(upload.url, {
      method: "PUT",
      headers: upload.headers,
      body: new Blob([webp], { type: "image/webp" }),
    });
  } else {
    const form = new FormData();
    for (const [name, value] of Object.entries(upload.fields ?? {})) form.append(name, value);
    form.append("file", new Blob([webp], { type: "image/webp" }), "product.webp");
    uploaded = await fetch(upload.url, { method: "POST", body: form });
  }
  if (!uploaded.ok) throw new Error("object upload failed");

  stage = "product create and image read";
  const product = {
    name: productName,
    category: "necklaces",
    price: 25000,
    compareAt: null,
    stock: 1,
    imageKey,
    metal: "Gold",
    stone: "Amethyst",
    description: "Temporary integration check.",
    details: [],
    tags: ["smoke-test"],
    isNew: true,
    bestseller: false,
    isActive: true,
  };
  const createResponse = await fetch(`${baseUrl}/api/admin/products`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: cookieHeader() },
    body: JSON.stringify(product),
  });
  const created = await responseJson(createResponse);
  if (createResponse.status !== 201 || typeof created.id !== "string") throw new Error("database create failed");
  productId = created.id;

  const adminPage = await fetch(`${baseUrl}/admin`, { headers: { cookie: cookieHeader() } });
  const adminHtml = await adminPage.text();
  if (!adminPage.ok || !adminHtml.includes(productName)) throw new Error("database read failed");
  const imageSrc = [...adminHtml.matchAll(/src="([^"]+)"/g)]
    .map((match) => match[1].replaceAll("&amp;", "&"))
    .find((src) => src.includes("/_next/image?") && decodeURIComponent(src).includes(imageKey));
  if (!imageSrc) throw new Error("optimized image reference missing");
  const optimizedUrl = new URL(imageSrc, baseUrl);
  const publicUrl = optimizedUrl.searchParams.get("url");
  if (!publicUrl) throw new Error("public image URL missing");
  const publicImage = await fetch(publicUrl);
  if (!publicImage.ok || !publicImage.headers.get("content-type")?.includes("image/webp")) {
    throw new Error("public object read failed");
  }
  const optimizedImage = await fetch(optimizedUrl, { headers: { accept: "image/avif,image/webp,*/*" } });
  if (!optimizedImage.ok || !optimizedImage.headers.get("content-type")?.startsWith("image/")) {
    throw new Error("Next image optimization failed");
  }

  stage = "product update and visibility";
  const update = await fetch(`${baseUrl}/api/admin/products/${productId}`, {
    method: "PATCH",
    headers: { "content-type": "application/json", cookie: cookieHeader() },
    body: JSON.stringify({ ...product, stock: 2 }),
  });
  if (!update.ok) throw new Error("product update failed");
  const hide = await fetch(`${baseUrl}/api/admin/products/${productId}`, {
    method: "PATCH",
    headers: { "content-type": "application/json", cookie: cookieHeader() },
    body: JSON.stringify({ ...product, stock: 2, isActive: false }),
  });
  if (!hide.ok) throw new Error("product hide failed");
  const hiddenPage = await fetch(`${baseUrl}/admin`, { headers: { cookie: cookieHeader() } });
  if (!(await hiddenPage.text()).includes("Hidden")) throw new Error("hidden state read failed");

  stage = "product and object deletion";
  const deletion = await fetch(`${baseUrl}/api/admin/products/${productId}`, {
    method: "DELETE",
    headers: { cookie: cookieHeader() },
  });
  if (!deletion.ok) throw new Error("product delete failed");
  productId = "";
  const removedImage = await fetch(publicUrl);
  if (removedImage.ok) throw new Error("object storage cleanup failed");
  passed = true;
} catch {
  console.error(`Neon end-to-end check failed during: ${stage}`);
} finally {
  try {
    if (productId && cookieHeader()) {
      await fetch(`${baseUrl}/api/admin/products/${productId}`, {
        method: "DELETE",
        headers: { cookie: cookieHeader() },
      }).catch(() => undefined);
    }
    if (imageKey && cookieHeader()) {
      await fetch(`${baseUrl}/api/admin/uploads`, {
        method: "DELETE",
        headers: { "content-type": "application/json", cookie: cookieHeader() },
        body: JSON.stringify({ key: imageKey }),
      }).catch(() => undefined);
    }

    const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }) });
    try {
      const remaining = await prisma.product.findMany({ where: { name: productName }, select: { id: true } });
      for (const product of remaining) {
        await prisma.product.delete({ where: { id: product.id } }).catch(() => undefined);
      }
      if (createdUser) await prisma.user.deleteMany({ where: { email: adminEmail } });
    } finally {
      await prisma.$disconnect();
    }
  } catch {
    passed = false;
    console.error("Neon test cleanup needs attention.");
  }
}

if (passed) {
  console.log("E2E PASS: Auth.js sign-in/admin guard, Neon Postgres product CRUD, signed object upload/public read/delete, and Next image optimization; test records cleaned up.");
} else {
  process.exitCode = 1;
}
}

void main().catch(() => {
  console.error("Neon smoke test could not initialize.");
  process.exitCode = 1;
});