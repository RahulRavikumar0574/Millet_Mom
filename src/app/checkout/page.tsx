import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Checkout",
  description: "Complete your Millet Mom Health Mix Powder order.",
  path: "/checkout",
  noIndex: true,
});

export default function CheckoutPage() {
  return <CheckoutClient />;
}
