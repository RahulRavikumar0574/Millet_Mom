import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { StoreLocatorClient } from "@/components/stores/StoreLocatorClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Where to Buy — Store Locator & Online Ordering",
  description:
    "Order Millet Mom Health Mix Powder online, via WhatsApp, or search verified retail stockists by city or PIN code across South India.",
  path: "/where-to-buy",
});

export default function WhereToBuyPage() {
  return <StoreLocatorClient />;
}
