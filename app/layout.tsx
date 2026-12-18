import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { connection } from "next/server";
import "./globals.css";
import { Providers } from "@/components/providers";
import { getCatalogProducts } from "@/lib/catalog";
import { temporaryProducts } from "@/lib/products";
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL("https://lunaluxe.store"),
  title: {
    default: "LUNA-LUXE — Fine Jewellery",
    template: "%s | LUNA-LUXE",
  },
  description: "Discover LUNA-LUXE fine jewellery.",
  keywords: ["fine jewellery", "LUNA-LUXE"],
  openGraph: {
    title: "LUNA-LUXE — Fine Jewellery",
    description: "Discover LUNA-LUXE fine jewellery.",
    type: "website",
    locale: "en_RW",
    siteName: "LUNA-LUXE",
  },
  twitter: {
    card: "summary_large_image",
    title: "LUNA-LUXE — Fine Jewellery",
    description: "Discover LUNA-LUXE fine jewellery.",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Suspense fallback={<Providers catalog={temporaryProducts}>{children}</Providers>}>
          <RequestProviders>{children}</RequestProviders>
        </Suspense>
      </body>
    </html>
  );
}

async function RequestProviders({ children }: { children: React.ReactNode }) {
  await connection();
  const catalog = await getCatalogProducts();

  return <Providers catalog={catalog}>{children}</Providers>;
}
