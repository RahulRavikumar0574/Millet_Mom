import type { Metadata } from "next";
import Image from "next/image";
import { getPublicSiteData } from "@/lib/db/store";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { PlateReveal } from "@/components/motion/EditorialMotion";
import { ArrowRightIcon } from "@/components/ui/Icons";

export const metadata: Metadata = buildPageMetadata({
  title: "Our Story — Traditional Goodness, Modern Lifestyles",
  description:
    "Learn why Millet Mom exists, our respect for traditional South Indian millet food habits, our approach to quality, and our mission for everyday families.",
  path: "/our-story",
  image: "/images/story-millets.jpg",
});

export default async function OurStoryPage() {
  const { settings } = await getPublicSiteData();

  return (
    <div className="bg-ivory-100">
      <section className="container-brand pt-8 pb-16 sm:pt-12 sm:pb-24">
        <Breadcrumbs items={[{ label: "Our Story" }]} />

        <div className="max-w-5xl">
          <p className="eyebrow mb-4">Essay — Origin & Intent</p>
          <h1 className="display-masthead text-ink text-balance">
            Traditional goodness, <span className="italic text-clay-600">quietly kept alive</span> for modern kitchens.
          </h1>
        </div>

        <div className="mt-12 lg:mt-16 grid lg:grid-cols-12 gap-10 lg:gap-16 items-end">
          <div className="lg:col-span-7">
            <PlateReveal className="aspect-[16/11] border border-ink/12 bg-ivory-200">
              <Image
                src="/images/story-millets.jpg"
                alt="Traditional brass bowls filled with whole millet grains"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </PlateReveal>
          </div>
          <div className="lg:col-span-5 space-y-5 text-sm sm:text-base text-ink-soft/85 leading-[1.78]">
            <p>
              Millet Mom began with a quiet observation: the wholesome millet health
              mixes many of us grew up with in South Indian households are harder to
              prepare from scratch inside busy modern schedules.
            </p>
            <p>
              Rather than chasing trends or launching dozens of unrelated products, we
              chose to focus entirely on doing one traditional staple well — our millet
              health mix powder.
            </p>
          </div>
        </div>
      </section>

      {/* Dark Espresso Mission / Vision Band */}
      <section className="bg-ink text-ivory-100 section-space border-y border-ivory-100/12">
        <div className="container-brand grid md:grid-cols-2 gap-12 lg:gap-20">
          <div className="space-y-4 border-t border-ivory-100/20 pt-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-clay-300">
              01 — Mission
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ivory-50 leading-tight">
              Make traditional nutrition convenient for everyday life.
            </h2>
            <p className="text-sm sm:text-[15px] text-ivory-100/72 leading-[1.75]">
              Whether you&apos;re a parent preparing morning drinks, a working
              professional needing a dependable kitchen staple, a student living away
              from home, or a senior citizen who loves familiar warm flavours — Millet
              Mom is built to fit calmly into your day.
            </p>
          </div>

          <div className="space-y-4 border-t border-ivory-100/20 pt-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-clay-300">
              02 — Vision
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ivory-50 leading-tight">
              From South Indian kitchens to homes across India.
            </h2>
            <p className="text-sm sm:text-[15px] text-ivory-100/72 leading-[1.75]">
              We are building our community step by step — starting across South India
              through direct online orders, WhatsApp relationships, and trusted local
              retailers, with the long-term foundation to serve households nationwide.
            </p>
          </div>
        </div>
      </section>

      {/* Quality Principles Ledger */}
      <section className="section-space bg-ivory-50 border-b border-ink/12">
        <div className="container-brand grid lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <PlateReveal className="aspect-[4/3] border border-ink/12 bg-ivory-200">
              <Image
                src="/images/product-texture.jpg"
                alt="Finely ground millet health mix powder on a wooden scoop"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </PlateReveal>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <p className="eyebrow">03 — Honesty & Craft</p>
            <h2 className="heading-section text-ink">
              Transparent communication matters as much as what&apos;s inside the pouch.
            </h2>
            <ol className="divide-y divide-ink/15 border-y border-ink/15">
              {[
                "Single-product focus on our millet health mix powder — no unnecessary distractions.",
                "Clear, verified product details published strictly from actual pack labels.",
                "Direct WhatsApp and contact access so customers always reach real support.",
                "Genuine customer feedback shared only with permission.",
              ].map((point, idx) => (
                <li key={point} className="py-4 flex gap-5 text-sm sm:text-[15px] text-ink-soft/85 leading-relaxed">
                  <span className="font-mono text-[11px] text-clay-500 shrink-0 tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Founder Profile — editable, never fabricated */}
      <section className="section-space bg-ivory-100 border-b border-ink/12">
        <div className="container-brand">
          {settings.founderName ? (
            <div className="grid md:grid-cols-12 gap-10 items-center">
              {settings.founderPhotoUrl && (
                <div className="md:col-span-4">
                  <div className="relative aspect-[4/5] overflow-hidden border border-ink/12 bg-ivory-200">
                    <Image
                      src={settings.founderPhotoUrl}
                      alt={`${settings.founderName} — ${settings.founderRole}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              )}
              <div className={settings.founderPhotoUrl ? "md:col-span-8 space-y-4" : "md:col-span-12 space-y-4"}>
                <p className="eyebrow">{settings.founderRole || "Founder"}</p>
                <h2 className="heading-section text-ink">{settings.founderName}</h2>
                <p className="text-base text-ink-soft/85 leading-[1.78] whitespace-pre-line max-w-2xl">
                  {settings.founderStory}
                </p>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl border-l-2 border-clay-500 pl-6 py-2 space-y-2">
              <p className="eyebrow">Founder & Team</p>
              <h2 className="font-serif text-3xl text-ink">
                Authentic founder profile awaiting upload
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                Editable directly in Admin Settings once the founder biography and
                authentic photograph are supplied. We never publish fabricated team
                profiles.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="section-space bg-ivory-200 text-center">
        <div className="container-brand space-y-7">
          <h2 className="heading-section text-ink max-w-xl mx-auto">
            Bring traditional goodness to your table.
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            <Button href="/product" size="lg">
              Explore Product
              <ArrowRightIcon size={15} />
            </Button>
            <Button href="/recipes" variant="outline" size="lg">
              Browse Recipes
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
