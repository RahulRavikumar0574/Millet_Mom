"use client";

import { useState, type FormEvent } from "react";
import { useSiteData } from "@/context/SiteDataContext";
import { useToast } from "@/context/ToastContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Accordion } from "@/components/ui/Accordion";
import { StatusNotice } from "@/components/ui/Feedback";
import { ENQUIRY_CATEGORIES } from "@/lib/validation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

export function ContactClient({ defaultCategory }: { defaultCategory?: string }) {
  const { settings, faqs } = useSiteData();
  const { showToast } = useToast();

  const initialCat = ENQUIRY_CATEGORIES.includes(
    defaultCategory as (typeof ENQUIRY_CATEGORIES)[number]
  )
    ? defaultCategory!
    : "Product Enquiry";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    category: initialCat,
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Millet Mom! I'd like to get in touch regarding your health mix powder."
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setStatus(null);
    setFieldErrors({});
    setLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok) {
        setFieldErrors(data.fieldErrors || {});
        setStatus({
          tone: "error",
          text: data.error || "Please check the highlighted fields and try again.",
        });
        return;
      }

      setStatus({
        tone: "success",
        text:
          data.message ||
          `Thank you for reaching out. ${settings.responseTimePromise}`,
      });
      trackEvent("contact_form_submit", { category: form.category });
      showToast("Enquiry sent successfully.", "success");
      setForm({
        name: "",
        email: "",
        phone: "",
        category: "Product Enquiry",
        message: "",
      });
    } catch {
      setStatus({
        tone: "error",
        text: "Unable to send your message right now. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-ivory-100">
      <div className="container-brand pt-8 pb-20 sm:pt-12 sm:pb-24 space-y-20">
        <div>
          <Breadcrumbs items={[{ label: "Contact" }]} />
          <div className="max-w-3xl">
            <p className="eyebrow mb-3">Correspondence</p>
            <h1 className="heading-hero text-ink">
              We&apos;d love to <span className="italic text-clay-600">hear from you.</span>
            </h1>
            {settings.responseTimePromise && (
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-moss-600">
                {settings.responseTimePromise}
              </p>
            )}
          </div>

          <div className="mt-14 grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 space-y-6"
              noValidate
            >
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="contact-name" className="label-field">
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="input-field"
                  />
                  {fieldErrors.name && (
                    <p className="text-xs text-red-800 mt-1">{fieldErrors.name}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="contact-email" className="label-field">
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="input-field"
                  />
                  {fieldErrors.email && (
                    <p className="text-xs text-red-800 mt-1">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="contact-phone" className="label-field">
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="input-field"
                  />
                  {fieldErrors.phone && (
                    <p className="text-xs text-red-800 mt-1">{fieldErrors.phone}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="contact-category" className="label-field">
                    Enquiry Category
                  </label>
                  <select
                    id="contact-category"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    {ENQUIRY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="label-field">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can we help?"
                  className="input-field resize-y"
                />
                {fieldErrors.message && (
                  <p className="text-xs text-red-800 mt-1">{fieldErrors.message}</p>
                )}
              </div>

              {status && <StatusNotice tone={status.tone}>{status.text}</StatusNotice>}

              <Button type="submit" size="lg" loading={loading}>
                Send Message
              </Button>
            </form>

            <aside className="lg:col-span-5 border-t border-ink/15 divide-y divide-ink/15 text-sm">
              <div className="py-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted mb-1">
                  WhatsApp
                </p>
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("whatsapp_click", { location: "contact_page" })
                    }
                    className="font-serif text-2xl text-ink hover:text-clay-500 transition-colors"
                  >
                    Message Millet Mom →
                  </a>
                ) : (
                  <p className="text-xs text-ink-muted">
                    Configure WhatsApp number in Admin Settings.
                  </p>
                )}
              </div>

              <div className="py-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted mb-1">
                  Email
                </p>
                {settings.businessEmail ? (
                  <a
                    href={`mailto:${settings.businessEmail}`}
                    className="font-serif text-2xl text-ink hover:text-clay-500 break-all"
                  >
                    {settings.businessEmail}
                  </a>
                ) : (
                  <p className="text-xs text-ink-muted">
                    Configure business email in Admin Settings.
                  </p>
                )}
              </div>

              <div className="py-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted mb-1">
                  Phone
                </p>
                {settings.supportPhone ? (
                  <a
                    href={`tel:${settings.supportPhone.replace(/\s+/g, "")}`}
                    className="font-serif text-2xl text-ink hover:text-clay-500"
                  >
                    {settings.supportPhone}
                  </a>
                ) : (
                  <p className="text-xs text-ink-muted">
                    Configure support phone in Admin Settings.
                  </p>
                )}
              </div>

              <div className="py-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted mb-1">
                  Instagram
                </p>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-serif text-2xl text-ink hover:text-clay-500"
                >
                  {settings.instagramHandle}
                </a>
              </div>
            </aside>
          </div>
        </div>

        <section className="max-w-4xl">
          <p className="eyebrow mb-3">Support FAQ</p>
          <h2 className="heading-section text-ink mb-10">Helpful answers</h2>
          <Accordion items={faqs} defaultOpenIndex={0} />
        </section>
      </div>
    </div>
  );
}
