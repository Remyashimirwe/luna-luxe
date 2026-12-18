import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { getCatalogProducts } from "@/lib/catalog";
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const catalog = await getCatalogProducts();

  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers catalog={catalog}>{children}</Providers>
      </body>
    </html>
  );
}
