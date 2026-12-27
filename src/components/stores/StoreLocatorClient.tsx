"use client";

import { useMemo, useState } from "react";
import { useSiteData } from "@/context/SiteDataContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  ExternalLinkIcon,
  PhoneIcon,
  SearchIcon,
} from "@/components/ui/Icons";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

export function StoreLocatorClient() {
  const { settings, stores } = useSiteData();
  const [query, setQuery] = useState("");

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello Millet Mom! I'd like to order or find a retail store near me."
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter(
      (s) =>
        s.city.toLowerCase().includes(q) ||
        s.pinCode.toLowerCase().includes(q) ||
        s.state.toLowerCase().includes(q) ||
        (s.area || "").toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q)
    );
  }, [stores, query]);

  const handleSearch = (val: string) => {
    setQuery(val);
    if (val.trim().length >= 3) {
      trackEvent("store_locator_search", { search_term: val.trim().slice(0, 40) });
    }
  };

  return (
    <div className="bg-ivory-100">
      <div className="container-brand pt-8 pb-16 sm:pt-12 sm:pb-24 space-y-16">
        <div>
          <Breadcrumbs items={[{ label: "Where to Buy" }]} />
          <div className="max-w-3xl">
            <p className="eyebrow mb-3">Distribution</p>
            <h1 className="heading-hero text-ink">
              Find Millet Mom <span className="italic text-clay-600">online or near you.</span>
            </h1>
            <p className="body-lead mt-5 max-w-xl">
              Order directly from our storefront, message us on WhatsApp, or search
              verified South India retail partners as we grow.
            </p>
          </div>
        </div>

        {/* Ordering Channels Ledger */}
        <div className="border-y border-ink/15 divide-y divide-ink/15">
          <div className="py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay-500 mb-1">
                01 — Direct
              </p>
              <h2 className="font-serif text-3xl text-ink">Official Online Store</h2>
            </div>
            <Button href="/product" size="md">
              Shop Now
              <ArrowRightIcon size={14} />
            </Button>
          </div>
          <div className="py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay-500 mb-1">
                02 — Assisted
              </p>
              <h2 className="font-serif text-3xl text-ink">WhatsApp Ordering</h2>
            </div>
            {waUrl ? (
              <Button
                href={waUrl}
                external
                variant="whatsapp"
                size="md"
                onClick={() =>
                  trackEvent("whatsapp_click", { location: "where_to_buy_page" })
                }
              >
                Order on WhatsApp
              </Button>
            ) : (
              <Button href="/contact" variant="outline" size="md">
                Contact Us
              </Button>
            )}
          </div>
        </div>

        {/* Retail Store Directory */}
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-2">03 — Retail Directory</p>
              <h2 className="heading-section text-ink">Verified stockists</h2>
            </div>
            <div className="relative w-full sm:w-80 border-b border-ink/35 focus-within:border-clay-500">
              <SearchIcon
                size={15}
                className="absolute left-0 top-1/2 -translate-y-1/2 text-ink/50 pointer-events-none"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search city, area, or PIN code"
                aria-label="Search stores by city or PIN code"
                className="w-full bg-transparent pl-7 py-2.5 text-sm text-ink placeholder:text-ink/40 focus:outline-none"
              />
            </div>
          </div>

          {stores.length === 0 ? (
            <div className="border-y border-ink/15 py-12 space-y-5 max-w-2xl">
              <h3 className="font-serif text-3xl text-ink">
                Verified retail locations are being added.
              </h3>
              <p className="text-sm text-ink-soft/80 leading-[1.7]">
                We list only verified partner addresses and contact numbers. As stores
                across South India stock Millet Mom, they will be added here directly
                from our Admin Dashboard.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button href="/product">Order Online</Button>
                <Button href="/contact?category=Retail+%26+Wholesale" variant="outline">
                  Stock Millet Mom
                </Button>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <p className="border-y border-ink/15 py-10 text-sm text-ink-muted">
              No verified stores found for &ldquo;{query}&rdquo;. Try another city or PIN code.
            </p>
          ) : (
            <div className="divide-y divide-ink/15 border-y border-ink/15">
              {filtered.map((store) => {
                const directionsUrl =
                  store.googleMapsUrl ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${store.name}, ${store.addressLine}, ${store.city}, ${store.state} ${store.pinCode}`
                  )}`;
                return (
                  <article
                    key={store.id}
                    className="py-7 grid md:grid-cols-12 gap-4 items-baseline"
                  >
                    <div className="md:col-span-4">
                      <h3 className="font-serif text-2xl text-ink">{store.name}</h3>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-clay-500 mt-1">
                        {store.city}, {store.state} — {store.pinCode}
                      </p>
                    </div>
                    <p className="md:col-span-5 text-sm text-ink-soft/80 leading-relaxed">
                      {store.addressLine}
                      {store.area ? `, ${store.area}` : ""}
                      {store.hours ? ` · ${store.hours}` : ""}
                    </p>
                    <div className="md:col-span-3 flex flex-wrap md:justify-end gap-4 font-mono text-[10px] uppercase tracking-[0.16em]">
                      {store.phone && (
                        <a
                          href={`tel:${store.phone.replace(/\s+/g, "")}`}
                          className="inline-flex items-center gap-1.5 text-ink hover:text-clay-500"
                        >
                          <PhoneIcon size={13} />
                          {store.phone}
                        </a>
                      )}
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-ink underline underline-offset-4 hover:text-clay-500"
                      >
                        Directions
                        <ExternalLinkIcon size={12} />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
