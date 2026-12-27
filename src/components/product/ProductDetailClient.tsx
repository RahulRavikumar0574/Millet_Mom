"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSiteData } from "@/context/SiteDataContext";
import { useCart } from "@/context/CartContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Accordion } from "@/components/ui/Accordion";
import { StatusNotice } from "@/components/ui/Feedback";
import { RecipeCard } from "@/components/cards/RecipeCard";
import { TestimonialCard } from "@/components/cards/TestimonialCard";
import { PlateReveal } from "@/components/motion/EditorialMotion";
import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  QrCodeIcon,
  RefreshIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import { formatInr } from "@/lib/format";
import { buildProductWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

export function ProductDetailClient() {
  const router = useRouter();
  const { settings, product, recipes, reviews, faqs } = useSiteData();
  const { addItem } = useCart();

  const defaultVariant =
    product.variants.find((v) => v.isDefault) || product.variants[0];
  const [selectedVariantId, setSelectedVariantId] = useState(
    defaultVariant?.id || ""
  );
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) || defaultVariant;
  const activeImage = product.images[selectedImageIdx] || product.images[0];
  const showPrice =
    product.isPriceVerified && selectedVariant?.priceInr !== null;
  const inStock =
    product.isAvailable &&
    Boolean(selectedVariant?.isAvailable) &&
    (selectedVariant?.stockQty ?? 0) > 0;

  useEffect(() => {
    trackEvent("view_item", {
      currency: "INR",
      value: showPrice ? selectedVariant?.priceInr ?? 0 : 0,
      items: [
        {
          item_id: selectedVariant?.sku || product.id,
          item_name: product.name,
          item_variant: selectedVariant?.label,
          price: showPrice ? selectedVariant?.priceInr ?? undefined : undefined,
        },
      ],
    });
  }, [
    product.id,
    product.name,
    selectedVariant?.label,
    selectedVariant?.priceInr,
    selectedVariant?.sku,
    showPrice,
  ]);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildProductWhatsAppMessage({
      productName: product.name,
      variantLabel: selectedVariant?.label || "Standard Pack",
      quantity,
      unitPriceInr: showPrice ? selectedVariant?.priceInr : null,
    })
  );

  const reorderWaUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildProductWhatsAppMessage({
      productName: product.name,
      variantLabel: selectedVariant?.label || "Standard Pack",
      quantity: 1,
      unitPriceInr: showPrice ? selectedVariant?.priceInr : null,
      isReorder: true,
    })
  );

  const handleAddToCart = () => {
    if (!selectedVariant) return;
    addItem(selectedVariant.id, quantity, true);
  };

  const handleBuyNow = () => {
    if (!selectedVariant) return;
    addItem(selectedVariant.id, quantity, false);
    router.push("/checkout");
  };

  const productFaqs = faqs.filter(
    (f) =>
      f.category === "Product" ||
      f.category === "Preparation" ||
      f.category === "Ordering"
  );

  return (
    <div className="bg-ivory-100">
      <div className="container-brand pt-8 pb-16 sm:pt-12 sm:pb-24">
        <Breadcrumbs items={[{ label: "Product" }]} />

        {/* Editorial Split Product Showcase */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left: Gallery Plates */}
          <div className="lg:col-span-7 space-y-4">
            <PlateReveal className="relative aspect-[4/4] sm:aspect-[5/4] border border-ink/12 bg-ivory-200">
              {activeImage && (
                <Image
                  src={activeImage.url}
                  alt={activeImage.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
              )}
            </PlateReveal>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageIdx(i)}
                    aria-label={`View image ${i + 1}: ${img.alt}`}
                    className={`relative aspect-square overflow-hidden border transition-all bg-ivory-200 ${
                      selectedImageIdx === i
                        ? "border-clay-500 ring-1 ring-clay-500"
                        : "border-ink/12 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
            {activeImage?.caption && (
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                {activeImage.caption}
              </p>
            )}
          </div>

          {/* Right: Sticky Architectural Buy Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-7">
            <div className="space-y-3 border-b border-ink/15 pb-6">
              <p className="eyebrow">MM — 01 · {product.category}</p>
              <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-[-0.025em] leading-[1.03] text-ink">
                {product.name}
              </h1>
              {product.subtitle && (
                <p className="font-serif italic text-xl text-clay-600">
                  {product.subtitle}
                </p>
              )}
              <p className="text-sm sm:text-[15px] text-ink-soft/80 leading-[1.7] pt-2">
                {product.fullDescription}
              </p>
            </div>

            {/* Price & Stock Ledger */}
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-ink/15 pb-5">
              <div className="flex items-baseline gap-3">
                {showPrice ? (
                  <>
                    <span className="font-serif text-4xl text-ink tabular-nums">
                      {formatInr(selectedVariant?.priceInr)}
                    </span>
                    {selectedVariant?.compareAtInr &&
                      selectedVariant.compareAtInr > (selectedVariant.priceInr ?? 0) && (
                        <span className="text-base text-ink-muted line-through tabular-nums">
                          {formatInr(selectedVariant.compareAtInr)}
                        </span>
                      )}
                  </>
                ) : (
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-clay-600">
                    Price on enquiry · Editable in Admin
                  </span>
                )}
              </div>
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                  inStock ? "text-moss-600" : "text-red-800"
                }`}
              >
                ● {inStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            {/* Pack Size Selector */}
            <div>
              <p className="label-field">Select Pack</p>
              <div className="grid gap-2">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`w-full flex items-center justify-between border px-4 py-3 text-sm transition-colors ${
                        active
                          ? "border-ink bg-ink text-ivory-50"
                          : "border-ink/20 bg-ivory-50 text-ink hover:border-ink"
                      }`}
                    >
                      <span>{variant.label}</span>
                      {product.isPriceVerified && variant.priceInr !== null && (
                        <span className="font-mono text-xs tabular-nums">
                          {formatInr(variant.priceInr)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Actions */}
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="inline-flex items-center border border-ink/25 bg-ivory-50 h-[50px]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-full flex items-center justify-center hover:bg-ink hover:text-ivory-50 transition-colors"
                  >
                    <MinusIcon size={14} />
                  </button>
                  <span className="w-10 text-center font-mono text-xs tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="w-11 h-full flex items-center justify-center hover:bg-ink hover:text-ivory-50 transition-colors"
                  >
                    <PlusIcon size={14} />
                  </button>
                </div>
                <Button
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  className="flex-1"
                >
                  Add to Bag
                </Button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <Button
                  size="lg"
                  variant="clay"
                  onClick={handleBuyNow}
                  disabled={!inStock}
                  fullWidth
                >
                  Buy Now
                  <ArrowRightIcon size={14} />
                </Button>
                {waUrl ? (
                  <Button
                    href={waUrl}
                    external
                    variant="whatsapp"
                    size="lg"
                    fullWidth
                    onClick={() =>
                      trackEvent("whatsapp_click", { location: "product_page" })
                    }
                  >
                    <WhatsAppIcon size={15} />
                    WhatsApp
                  </Button>
                ) : (
                  <Button href="/contact" variant="outline" size="lg" fullWidth>
                    Enquire
                  </Button>
                )}
              </div>
            </div>

            <div className="border-t border-ink/15 pt-5 space-y-3 text-xs text-ink-soft/80">
              <p className="leading-relaxed">{settings.shippingEstimateText}</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 font-mono text-[10px] uppercase tracking-[0.16em]">
                <Link
                  href="/pack-info"
                  className="inline-flex items-center gap-1.5 text-ink hover:text-clay-500"
                >
                  <QrCodeIcon size={13} />
                  Packaging QR Guide
                </Link>
                {reorderWaUrl && (
                  <a
                    href={reorderWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("whatsapp_click", { location: "product_reorder" })
                    }
                    className="inline-flex items-center gap-1.5 text-ink hover:text-clay-500"
                  >
                    <RefreshIcon size={13} />
                    Quick Reorder
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specification Monograph Ledger */}
      <section className="bg-ivory-50 border-y border-ink/12 py-16 sm:py-24">
        <div className="container-brand grid lg:grid-cols-2 gap-12 lg:gap-20">
          <div id="ingredients" className="space-y-5">
            <p className="eyebrow">01 — Ingredients</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink">
              Verified composition
            </h2>
            {product.ingredientsVerified && product.ingredients.length > 0 ? (
              <ul className="divide-y divide-ink/12 border-y border-ink/12">
                {product.ingredients.map((ing) => (
                  <li key={ing.id} className="py-3.5 flex justify-between gap-4">
                    <div>
                      <p className="font-medium text-sm text-ink">{ing.name}</p>
                      {ing.detail && (
                        <p className="text-xs text-ink-muted mt-0.5">{ing.detail}</p>
                      )}
                    </div>
                    {ing.percentage && (
                      <span className="font-mono text-xs text-clay-600 shrink-0">
                        {ing.percentage}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <StatusNotice tone="warning" title="Label details pending">
                Official verified ingredients from the physical Millet Mom pack label
                can be entered in the Admin Dashboard. We never invent ingredient lists.
              </StatusNotice>
            )}
            <p className="text-xs text-ink-muted">
              <strong className="text-ink">Allergens:</strong> {product.allergenInfo}
            </p>
          </div>

          <div id="nutrition" className="space-y-5">
            <p className="eyebrow">02 — Nutrition Facts</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink">
              Lab-verified profile
            </h2>
            {product.nutritionVerified && product.nutritionFacts.length > 0 ? (
              <div className="overflow-x-auto">
                {product.nutritionServingSize && (
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted mb-3">
                    Serving size · {product.nutritionServingSize}
                  </p>
                )}
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-y border-ink font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                      <th className="py-3 pr-3">Nutrient</th>
                      <th className="py-3 px-3">Per 100g</th>
                      <th className="py-3 pl-3">Per Serving</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/12">
                    {product.nutritionFacts.map((row) => (
                      <tr key={row.id}>
                        <td className="py-3 pr-3 font-medium text-ink">
                          {row.nutrient}
                        </td>
                        <td className="py-3 px-3 tabular-nums text-ink-soft">
                          {row.per100g || "—"}
                        </td>
                        <td className="py-3 pl-3 tabular-nums text-ink-soft">
                          {row.perServing || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <StatusNotice tone="warning" title="Lab values pending">
                Verified nutritional values will display here once supplied from the
                official lab report / pack label in Admin.
              </StatusNotice>
            )}
          </div>

          <div id="preparation" className="space-y-5">
            <p className="eyebrow">03 — Preparation</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink">
              How to prepare
            </h2>
            {!product.preparationVerified && (
              <p className="border-l-2 border-clay-500 pl-3 text-xs text-ink-muted">
                General guidance — confirm exact scoop ratios on your physical pack.
              </p>
            )}
            <ol className="divide-y divide-ink/12 border-y border-ink/12">
              {product.preparationSteps.map((step, i) => (
                <li key={i} className="py-4 flex gap-5 text-sm text-ink-soft leading-relaxed">
                  <span className="font-mono text-[11px] text-clay-500 shrink-0 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div id="storage" className="space-y-5">
            <p className="eyebrow">04 — Storage & Record</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink">
              Care & details
            </h2>
            <p className="text-sm text-ink-soft/85 leading-[1.7]">
              {product.storageInstructions}
            </p>
            <dl className="divide-y divide-ink/12 border-y border-ink/12 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  Origin
                </dt>
                <dd className="text-ink text-right">{product.originInfo}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                  Shelf Life
                </dt>
                <dd className="text-ink text-right">
                  {product.shelfLife || "Check pouch label"}
                </dd>
              </div>
              {selectedVariant?.sku && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                    SKU
                  </dt>
                  <dd className="font-mono text-xs text-ink text-right">
                    {selectedVariant.sku}
                  </dd>
                </div>
              )}
              {settings.fssaiLicenseNumber && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                    FSSAI
                  </dt>
                  <dd className="font-mono text-xs text-ink text-right">
                    {settings.fssaiLicenseNumber}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="section-space bg-ivory-100 border-b border-ink/12">
        <div className="container-brand max-w-4xl">
          <p className="eyebrow mb-3 text-center">Questions</p>
          <h2 className="heading-section text-ink text-center mb-12">
            Frequently asked
          </h2>
          <Accordion items={productFaqs} defaultOpenIndex={0} />
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="section-space bg-ivory-50 border-b border-ink/12">
        <div className="container-brand">
          <p className="eyebrow mb-3">Customer Voices</p>
          <h2 className="heading-section text-ink mb-10">Verified buyer notes</h2>
          {reviews.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
              {reviews.map((review) => (
                <TestimonialCard key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-muted border-y border-ink/15 py-8 max-w-2xl">
              No verified customer reviews have been published yet. Genuine buyer
              feedback will appear here once approved in the Admin Dashboard.
            </p>
          )}
        </div>
      </section>

      {/* Related Recipes */}
      <section className="section-space bg-ivory-100">
        <div className="container-brand">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="eyebrow mb-2">Kitchen Notes</p>
              <h2 className="heading-section text-ink">Recipes to try</h2>
            </div>
            <Link href="/recipes" className="link-editorial text-ink hover:text-clay-500">
              All Recipes
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {recipes.slice(0, 3).map((recipe, idx) => (
              <RecipeCard key={recipe.id} recipe={recipe} index={idx} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
