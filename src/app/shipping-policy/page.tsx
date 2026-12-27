import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/db/store";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { formatInr } from "@/lib/format";

export const metadata: Metadata = buildPageMetadata({
  title: "Shipping Policy",
  description:
    "Delivery regions, shipping charges, dispatch timelines, and tracking support for Millet Mom Health Mix Powder orders.",
  path: "/shipping-policy",
});

export default async function ShippingPolicyPage() {
  const { settings } = await getPublicSiteData();

  return (
    <article className="container-brand py-8 sm:py-12 max-w-3xl">
      <Breadcrumbs items={[{ label: "Shipping Policy" }]} />
      <header className="mb-10">
        <p className="eyebrow mb-2">Policy</p>
        <h1 className="heading-section sm:text-5xl text-matte-100">Shipping Policy</h1>
      </header>

      <div className="card-surface p-6 sm:p-10 space-y-7 text-sm sm:text-[15px] text-matte-50/85 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">1. Serviceable areas</h2>
          <p>
            Millet Mom currently focuses on customers across South India, with expansion
            across India planned over time. Delivery serviceability for your PIN code is
            confirmed at checkout or via WhatsApp.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">2. Shipping charges</h2>
          <p>
            {settings.shippingFlatFeeInr > 0
              ? `Current standard shipping fee: ${formatInr(settings.shippingFlatFeeInr)}.`
              : "Shipping fees are configured by the store team and shown transparently at checkout or confirmed on WhatsApp."}
            {settings.freeShippingAboveInr !== null
              ? ` Free shipping applies on orders of ${formatInr(settings.freeShippingAboveInr)} and above.`
              : ""}
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">3. Dispatch & delivery estimate</h2>
          <p>{settings.shippingEstimateText}</p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">4. Delivery support</h2>
          <p>
            If your parcel is delayed or arrives damaged, please contact us promptly via{" "}
            <Link href="/contact?category=Order+Support" className="text-forest-600 underline">
              Order Support
            </Link>{" "}
            with your unique order reference number (e.g., <code>MM-YYYYMMDD-XXXXXX</code>).
          </p>
        </section>
      </div>
    </article>
  );
}
