import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/db/store";
import { SITE_URL } from "@/lib/db/seed";
import { buildPageMetadata } from "@/lib/seo";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildPageMetadata({
  title: "Millet Mom Health Mix Powder — Product Details",
  description:
    "Explore Millet Mom Health Mix Powder: preparation instructions, storage guide, FAQs, pack sizes, online checkout, and WhatsApp ordering.",
  path: "/product",
  image: "/images/product-pouch.jpg",
});

export default async function ProductPage() {
  const { product, settings, faqs } = await getPublicSiteData();
  const defaultVariant =
    product.variants.find((v) => v.isDefault) || product.variants[0];

  const productSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.fullDescription,
    sku: defaultVariant?.sku,
    brand: { "@type": "Brand", name: settings.brandName },
    image: product.images.map((i) => `${SITE_URL}${i.url}`),
  };

  if (product.isPriceVerified && defaultVariant?.priceInr) {
    productSchema.offers = {
      "@type": "Offer",
      url: `${SITE_URL}/product`,
      priceCurrency: "INR",
      price: defaultVariant.priceInr,
      availability:
        product.isAvailable && defaultVariant.stockQty > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    };
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Our Product", item: `${SITE_URL}/product` },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs
      .filter((f) => f.category === "Product" || f.category === "Preparation")
      .map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
  };

  return (
    <>
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />
      <ProductDetailClient />
    </>
  );
}
