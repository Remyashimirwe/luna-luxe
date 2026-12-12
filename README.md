LUNA-LUXE is a Next.js jewellery storefront with separate collection, product, wishlist, bag and account routes. The storefront currently uses a removable temporary product preview, not live inventory.

## Storefront

- `/` — brand homepage and jewellery categories.
- `/shop` — category filters, search and temporary sample products.
- `/product/[slug]` — details for a configured product.
- `/wishlist` — locally saved products.
- `/cart` — bag contents and subtotal for configured products.
- `/sign-in` and `/sign-up` — email/password account access backed by Auth.js and Prisma.

Temporary products are grouped in `temporaryProducts` in `lib/products.ts` and exposed through `products`; remove that array and point `products` to verified catalogue data when ready. Each preview listing uses an illustrative Unsplash photo, placeholder price and quantity limit, and unconfirmed specifications. The temporary flag keeps ratings, best-seller claims and product structured data out of the preview; replace the sample content and remove `isTemporary` before treating any listing as real inventory. Wishlist and bag state use the current browser only; inventory reservation, newsletter delivery, checkout, payments, shipping, order processing and returns still require real service integrations.

## Account and Neon setup

Email/password registration and sign-in use Auth.js Credentials sessions and a Prisma `User` table. Passwords are hashed with bcrypt; the database stores only the hash. Before using accounts, copy `.env.example` to `.env`, add your Neon connection strings, and generate an Auth.js secret:

```bash
npx auth secret
npm install
npm run db:migrate
npm run dev
```

Set `DATABASE_URL` to Neon's pooled PostgreSQL URL for application requests. Set `DIRECT_URL` to Neon's direct (non-pooler) URL for Prisma migrations; if it is omitted, migrations use `DATABASE_URL`. Set the generated value from `npx auth secret` as `AUTH_SECRET`. Auth.js automatically trusts supported hosting providers; when self-hosting behind a trusted reverse proxy, set `AUTH_TRUST_HOST=true` after confirming the proxy safely sets the forwarded host headers. Do not commit `.env` or paste database credentials into source files. Production deployments should configure these environment variables and apply migrations with `npm run db:deploy`.

Account creation and sign-in require a reachable configured database. Email verification, password reset, multi-factor authentication, distributed rate limiting, and syncing the browser-only bag/wishlist are not implemented yet; add these before treating the account system as a complete production identity service.

## Run locally

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses `next/font` to automatically optimize and load Inter.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
