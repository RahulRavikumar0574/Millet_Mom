import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/db/store";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms and Conditions",
  description:
    "Terms governing use of the Millet Mom website, product information, pricing, orders, payments, and customer communications.",
  path: "/terms",
});

export default async function TermsPage() {
  const { settings } = await getPublicSiteData();
  const entityName = settings.legalEntityName || settings.brandName;

  return (
    <article className="container-brand py-8 sm:py-12 max-w-3xl">
      <Breadcrumbs items={[{ label: "Terms & Conditions" }]} />
      <header className="mb-10">
        <p className="eyebrow mb-2">Legal</p>
        <h1 className="heading-section sm:text-5xl text-matte-100">
          Terms & Conditions
        </h1>
        <p className="mt-3 text-sm text-matte-50/70">
          Operated by {entityName} · Please review with legal counsel once final
          business entity details are added in Admin Settings.
        </p>
      </header>

      <div className="card-surface p-6 sm:p-10 space-y-7 text-sm sm:text-[15px] text-matte-50/85 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">1. Product information</h2>
          <p>
            Millet Mom offers our millet health mix powder. Please always review the
            physical product pack label for batch-specific ingredients, allergen
            declarations, preparation directions, and best-before dates before consuming.
            Website content is for general food information and is not medical advice.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">2. Pricing & availability</h2>
          <p>
            Verified product pricing (inclusive or exclusive of applicable taxes as
            stated at checkout) and stock availability are updated by {entityName}. Where
            pricing is marked as pending enquiry, final pricing and shipping charges will
            be confirmed prior to payment.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">3. Orders & payments</h2>
          <p>
            An online order is confirmed only after payment verification completes on our
            server. Failed or cancelled payment attempts do not create confirmed paid
            orders. WhatsApp order enquiries remain pending until confirmed with our team.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">4. Shipping & returns</h2>
          <p>
            Please see our{" "}
            <Link href="/shipping-policy" className="text-forest-600 underline">
              Shipping Policy
            </Link>{" "}
            and{" "}
            <Link href="/refund-policy" className="text-forest-600 underline">
              Refund and Return Policy
            </Link>{" "}
            for full details.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">5. Contact</h2>
          <p>
            Questions regarding these terms may be sent via our{" "}
            <Link href="/contact" className="text-forest-600 underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
