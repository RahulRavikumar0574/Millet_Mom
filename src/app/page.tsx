import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/db/store";
import { SITE_URL } from "@/lib/db/seed";
import { buildPageMetadata } from "@/lib/seo";
import { HomeClient } from "@/components/home/HomeClient";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Millet Mom — Traditional Goodness. Made for Everyday Life.",
    description:
      "Discover Millet Mom Health Mix Powder — bringing traditional South Indian millet nutrition into modern everyday lifestyles for families, professionals, students, and seniors.",
    path: "/",
  }),
  title: {
    absolute: "Millet Mom — Traditional Goodness. Made for Everyday Life.",
  },
};

export default async function HomePage() {
  const { settings, product } = await getPublicSiteData();

  const orgSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.brandName,
    url: SITE_URL,
    description: settings.brandPositioning,
    sameAs: [settings.instagramUrl],
  };
  if (settings.businessEmail) orgSchema.email = settings.businessEmail;
  if (settings.supportPhone) orgSchema.telephone = settings.supportPhone;

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.brandName,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/recipes?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  // Only emit Product Offer price if verified
  const defaultVariant =
    product.variants.find((v) => v.isDefault) || product.variants[0];
  const productSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    brand: { "@type": "Brand", name: settings.brandName },
    image: product.images.map((i) => `${SITE_URL}${i.url}`),
  };
  if (product.isPriceVerified && defaultVariant?.priceInr) {
    productSchema.offers = {
      "@type": "Offer",
      priceCurrency: "INR",
      price: defaultVariant.priceInr,
      availability:
        product.isAvailable && defaultVariant.stockQty > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/product`,
    };
  }

  return (
    <>
      <JsonLd data={orgSchema} />
      <JsonLd data={websiteSchema} />
      <JsonLd data={productSchema} />
      <HomeClient />
    </>
  );
}
