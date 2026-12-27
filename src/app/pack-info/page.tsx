import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/db/store";
import { buildPageMetadata } from "@/lib/seo";
import { Button } from "@/components/ui/Button";
import { StatusNotice } from "@/components/ui/Feedback";
import { QrCodeIcon, WhatsAppIcon, ArrowRightIcon } from "@/components/ui/Icons";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = buildPageMetadata({
  title: "Packaging QR Info Guide — Millet Mom Health Mix Powder",
  description:
    "Mobile-first product guide for Millet Mom Health Mix Powder packaging QR scans: preparation, ingredients, nutrition, storage, recipes, and support.",
  path: "/pack-info",
});

export default async function PackInfoPage() {
  const { product, settings, recipes } = await getPublicSiteData();
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello Millet Mom! I scanned the QR code on my ${product.name} pack and have a question.`
  );

  return (
    <div className="container-brand py-8 sm:py-12 max-w-2xl">
      <div className="card-surface overflow-hidden">
        <div className="bg-forest-600 text-cream-50 px-6 py-6 flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-cream-50/15 flex items-center justify-center shrink-0">
            <QrCodeIcon size={22} />
          </span>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-sand-200">
              Official Pack Companion
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-medium leading-tight">
              {product.name}
            </h1>
          </div>
        </div>

        <div className="p-6 space-y-7">
          <p className="text-sm text-matte-50/80 leading-relaxed">
            Welcome! Use this quick mobile guide for preparation steps, storage tips,
            ingredients, nutrition details, recipes, and direct Millet Mom support.
          </p>

          <section>
            <h2 className="font-serif text-2xl text-matte-100 mb-3">
              How to Prepare
            </h2>
            <ol className="space-y-2.5">
              {product.preparationSteps.map((step, i) => (
                <li
                  key={i}
                  className="flex gap-3 rounded-xl bg-cream-100 border border-sand-200/80 p-3.5 text-sm"
                >
                  <span className="w-6 h-6 rounded-full bg-forest-500 text-cream-50 text-xs font-semibold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-matte-100/90 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-matte-100 mb-3">
              Ingredients & Nutrition
            </h2>
            {product.ingredientsVerified && product.ingredients.length > 0 ? (
              <ul className="divide-y divide-sand-200 text-sm">
                {product.ingredients.map((ing) => (
                  <li key={ing.id} className="py-2 flex justify-between gap-2">
                    <span className="font-medium text-matte-100">{ing.name}</span>
                    <span className="text-matte-50/70">{ing.percentage || ing.detail}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <StatusNotice tone="warning">
                Verified label ingredients and nutrition facts should always be read on
                your printed pouch and will appear here once updated in Admin.
              </StatusNotice>
            )}
          </section>

          <section>
            <h2 className="font-serif text-2xl text-matte-100 mb-2">
              Storage Instructions
            </h2>
            <p className="text-sm text-matte-50/80 leading-relaxed">
              {product.storageInstructions}
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl text-matte-100 mb-3">
              Try a Recipe
            </h2>
            <div className="space-y-3">
              {recipes.slice(0, 3).map((r) => (
                <Link
                  key={r.id}
                  href={`/recipes/${r.slug}`}
                  className="flex items-center gap-3.5 rounded-xl border border-sand-200 p-2.5 hover:bg-cream-100 transition-colors"
                >
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-cream-200">
                    <Image
                      src={r.imageUrl}
                      alt={r.imageAlt}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-lg font-medium text-matte-100 truncate">
                      {r.title}
                    </p>
                    <p className="text-xs text-matte-50/65">
                      {r.prepTimeMinutes + r.cookTimeMinutes} min · {r.category}
                    </p>
                  </div>
                  <ArrowRightIcon size={16} className="text-forest-600 shrink-0 mr-1" />
                </Link>
              ))}
            </div>
          </section>

          <div className="pt-4 border-t border-sand-200 flex flex-col sm:flex-row gap-3">
            {waUrl && (
              <Button href={waUrl} external variant="whatsapp" fullWidth>
                <WhatsAppIcon size={16} />
                WhatsApp Support & Reorder
              </Button>
            )}
            <Button href="/product" variant="outline" fullWidth>
              View Product Page
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
