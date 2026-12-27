import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getPublicSiteData } from "@/lib/db/store";
import { SITE_URL } from "@/lib/db/seed";
import { SiteDataProvider } from "@/context/SiteDataContext";
import { ToastProvider } from "@/context/ToastContext";
import { CartProvider } from "@/context/CartContext";
import { StorefrontShell } from "@/components/layout/StorefrontShell";

export const viewport: Viewport = {
  themeColor: "#181411",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Millet Mom — Traditional Goodness. Modern Lifestyles.",
    template: "%s | Millet Mom",
  },
  description:
    "Discover Millet Mom Health Mix Powder — bringing traditional South Indian millet nutrition into modern everyday lifestyles. Order online or via WhatsApp.",
  keywords: [
    "Millet Mom",
    "millet health mix powder",
    "traditional nutrition",
    "South India health mix",
    "everyday millet drink",
  ],
  openGraph: {
    title: "Millet Mom — Traditional Goodness. Modern Lifestyles.",
    description:
      "Traditional millet nutrition made convenient for everyday life.",
    url: SITE_URL,
    siteName: "Millet Mom",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE_URL}/images/og-millet-mom.jpg`,
        width: 1200,
        height: 630,
        alt: "Millet Mom Health Mix Powder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Millet Mom — Traditional Goodness. Modern Lifestyles.",
    description:
      "Traditional millet nutrition made convenient for everyday life.",
    images: [`${SITE_URL}/images/og-millet-mom.jpg`],
  },
  icons: {
    icon: "/icon.svg",
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || undefined,
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteData = await getPublicSiteData();

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=DM+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-ivory-100 text-ink">
        <div className="editorial-grain" aria-hidden="true" />
        <SiteDataProvider initialData={siteData}>
          <ToastProvider>
            <CartProvider>
              <StorefrontShell>{children}</StorefrontShell>
            </CartProvider>
          </ToastProvider>
        </SiteDataProvider>
      </body>
    </html>
  );
}
