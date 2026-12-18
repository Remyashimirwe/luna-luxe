LUNA-LUXE is a Next.js jewellery storefront with separate collection, product, wishlist, bag, account, and admin routes. Product management is backed by Neon Postgres, with product photos stored in Neon Object Storage.

## Storefront

- `/` — brand homepage and jewellery categories.
- `/shop` — category filters, search, live catalogue items, and clearly labeled temporary samples.
- `/product/[slug]` — details for a configured product.
- `/wishlist` — locally saved products.
- `/cart` — bag contents and subtotal for configured products.
- `/sign-in` and `/sign-up` — email/password account access backed by Auth.js and Prisma.
- `/admin` — protected product creation, photo uploads, editing, publish/hide, and removal.

Real products are stored in the `Product` table and appear across the homepage, shop, product pages, search, quick view, bag, and wishlist. The six records in `temporaryProducts` in `lib/products.ts` remain preview-only; they use illustrative photos, placeholder prices and stock, and are explicitly labeled. Wishlist and bag state remain browser-local; inventory reservation, newsletter delivery, checkout, payments, shipping, order processing, and returns still need their own integrations.

## Neon setup

This project is linked to the Neon `production` branch. The project config declares Postgres and a public-read `luna-product-images` bucket. Neon provisions the bucket on deploy and pulls Postgres and Object Storage variables into the ignored `.env.local` file:

```powershell
npm install -g neon@latest
neon login
neon deploy
npm run db:generate
npm run db:deploy
```

If the CLI is not installed globally, use `npx neon@latest` in place of `neon`. Generate an Auth.js secret with `npx auth secret`, then set `AUTH_SECRET` and `ADMIN_EMAIL` in `.env.local`. Register the account that uses `ADMIN_EMAIL`; only that normalized email is allowed to access `/admin` and its product APIs. Never commit `.env.local` or paste database credentials into source files.

`DATABASE_URL` is used by the app through Prisma’s Neon adapter. `prisma.config.ts` reads `.env.local` and prefers `DIRECT_URL` or Neon’s `DATABASE_URL_UNPOOLED` for migrations. Catalog reads are deferred until requests, so Vercel can build without connecting to Neon; the deployed app still requires `DATABASE_URL` at runtime. In Vercel, add it under **Project Settings → Environment Variables** for every environment you deploy (Production, and Preview if used). Also set the Auth.js, admin-email, and `AWS_*` storage variables there, then run `npm run db:deploy` against the intended database.

## Product images and performance

The admin uploads a selected photo directly from the browser to Neon Object Storage using a short-lived signed URL; image bytes are not sent through the Next.js server or stored in Postgres. Before upload, the browser resizes the image to at most 1,600 pixels and converts it to WebP, capped at 5 MB. Postgres stores the product data and object key. Storefront images use Next.js image optimization and responsive sizes.

Neon Object Storage is regional and does not include an edge CDN; for globally distributed traffic, put a CDN in front of the public bucket. Keep the bucket public-read only for image delivery; writes remain authenticated and signed.

## Accounts

Email/password registration and sign-in use Auth.js Credentials sessions and a Prisma `User` table. Passwords are hashed with bcrypt; the database stores only the hash. Forgot-password requests use single-use, 30-minute reset tokens stored as hashes. In development, a reset link is shown on the forgot-password page for an existing account; in production, Resend sends it and the API response does not reveal whether the account exists. Production requires `APP_URL`, `RESEND_API_KEY`, and a verified `RESEND_FROM_EMAIL`; set these in the hosting provider, not in source control. The production endpoint limits reset emails to one per account per minute; add infrastructure-level IP rate limiting before exposing the service to heavy public traffic. Email verification, multi-factor authentication, and syncing the browser-only bag/wishlist are not implemented.

After adding the password-reset migration, run `npm run db:deploy` against the intended database. Never put passwords or reset tokens in source control or support messages; use the reset page to choose a new, unique password.

## Run locally

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the storefront. If you have not provisioned Neon yet, copy `.env.example` to `.env.local`, configure the environment variables, and run migrations before starting the app.

This project uses `next/font` to automatically optimize and load Inter.

## Validation

```powershell
npm install
npm run lint
npm run test:auth
npm run test:product
npm run build
```

For a live integration check, start the production server with a temporary local `AUTH_SECRET` and `ADMIN_EMAIL`, then run `npm run verify:neon` with the same admin email. The script creates and deletes a temporary account, product, and image; use it only against a database where these test writes are acceptable.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
