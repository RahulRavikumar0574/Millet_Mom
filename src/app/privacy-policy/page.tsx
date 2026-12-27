import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/db/store";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How Millet Mom collects, uses, stores, and protects your personal information across online orders, contact enquiries, newsletters, and optional analytics.",
  path: "/privacy-policy",
});

export default async function PrivacyPolicyPage() {
  const { settings } = await getPublicSiteData();
  const entityName = settings.legalEntityName || settings.brandName;

  return (
    <article className="container-brand py-8 sm:py-12 max-w-3xl">
      <Breadcrumbs items={[{ label: "Privacy Policy" }]} />
      <header className="mb-10">
        <p className="eyebrow mb-2">Legal</p>
        <h1 className="heading-section sm:text-5xl text-matte-100">Privacy Policy</h1>
        <p className="mt-3 text-sm text-matte-50/70">
          Applies to {entityName} · Review and finalise legal contact details via Admin
          Settings before commercial launch.
        </p>
      </header>

      <div className="card-surface p-6 sm:p-10 space-y-7 text-sm sm:text-[15px] text-matte-50/85 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">1. Information we collect</h2>
          <p>
            Depending on how you interact with our website, we may collect: your name,
            email address, phone number, delivery address (street address, city, state,
            and PIN code) when placing an order; message details when submitting our
            contact form; your email address when subscribing to our newsletter; and
            non-identifying technical usage events if you accept optional analytics cookies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">2. How we use your information</h2>
          <p>
            We use personal information strictly to process and fulfil orders, respond
            to customer enquiries and support requests, send newsletter updates you have
            opted into, maintain security and prevent duplicate/fraudulent orders, and
            improve website usability.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">3. Order and payment handling</h2>
          <p>
            Online payments are processed through Razorpay. Millet Mom does not store
            your full card numbers, CVV, UPI PINs, or net-banking passwords on our
            servers. We store only order summaries, payment references, and verification
            statuses required for fulfilment, accounting, and support.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">4. Cookies and analytics</h2>
          <p>
            Essential local storage is used solely to remember your shopping cart and
            cookie preference. Optional Google Analytics 4 and Meta Pixel scripts (when
            configured by the site owner) load only after you click Accept on our consent
            banner, and we do not intentionally transmit personal contact details inside
            analytics events.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">5. Contact forms & newsletter</h2>
          <p>
            Enquiries sent through the Contact page are retained to answer your request
            and track support resolution. Newsletter subscriptions are stored with your
            consent and you may request removal at any time.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">6. Third-party services</h2>
          <p>
            We rely on service providers only as required to operate the store: Vercel
            (hosting), Razorpay (payments when enabled), WhatsApp (customer-initiated
            chats), and optional analytics platforms (only with consent).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">7. Data retention & your rights</h2>
          <p>
            Consistent with applicable Indian data protection requirements (including the
            Digital Personal Data Protection Act, 2023), you may request access to,
            correction of, withdrawal of consent for, or deletion of personal data we
            hold about you, subject to legal tax/order record obligations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-2xl text-matte-100">8. Privacy enquiries</h2>
          <p>
            To submit a privacy request, please{" "}
            <Link
              href="/contact?category=Privacy+Request"
              className="text-forest-600 underline"
            >
              use our Contact form (Privacy Request)
            </Link>
            {settings.businessEmail ? (
              <>
                {" "}
                or email{" "}
                <a
                  href={`mailto:${settings.businessEmail}`}
                  className="text-forest-600 underline"
                >
                  {settings.businessEmail}
                </a>
              </>
            ) : null}
            .
          </p>
        </section>
      </div>
    </article>
  );
}
