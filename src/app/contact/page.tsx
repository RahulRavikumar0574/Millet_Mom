import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { ContactClient } from "@/components/contact/ContactClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Us — Support, Wholesale & Enquiries",
  description:
    "Contact Millet Mom for product questions, order support, retail partnerships, or customer feedback via form, WhatsApp, email, or phone.",
  path: "/contact",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  return <ContactClient defaultCategory={params.category} />;
}
