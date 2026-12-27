import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = buildPageMetadata({
  title: "Refund and Return Policy",
  description:
    "How Millet Mom handles damaged, defective, or incorrect food orders, cancellations, and refund requests.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <article className="container-brand py-8 sm:py-12 max-w-3xl">
      <Breadcrumbs items={[{ label: "Refund & Return Policy" }]} />
      <header className="mb-10">
        <p className="eyebrow mb-2">Policy</p>
        <h1 className="heading-section sm:text-5xl text-matte-100">
          Refund & Return Policy
        </h1>
        <p className="mt-3 text-sm text-matte-50/70">
          Exact return window timelines should be confirmed by the Millet Mom team before
          commercial launch.
        </p>
      </header>

      <div className="card-surface p-6 sm:p-10 space-y-7 text-sm sm:text-[15px] text-matte-50/85 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">1. Food safety notice</h2>
          <p>
            Because Millet Mom Health Mix Powder is a consumable food product, opened
            pouches generally cannot be returned for resale for hygiene and food safety
            reasons.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">
            2. Damaged, defective, or wrong orders
          </h2>
          <p>
            If your order arrives damaged in transit, with a broken seal, or with an
            incorrect item, please contact us promptly with your order reference number
            and clear photos of the outer parcel and product pouch. Our team will review
            and arrange an appropriate replacement or refund.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">3. Cancellations & refunds</h2>
          <p>
            Orders may be cancelled prior to dispatch by contacting support with your
            order reference. Approved online refunds are processed back to the original
            payment method via Razorpay; bank settlement timelines depend on your bank or
            UPI provider.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">4. How to reach support</h2>
          <p>
            Submit an{" "}
            <Link href="/contact?category=Order+Support" className="text-forest-600 underline">
              Order Support request
            </Link>{" "}
            including your order number so we can help quickly.
          </p>
        </section>
      </div>
    </article>
  );
}
