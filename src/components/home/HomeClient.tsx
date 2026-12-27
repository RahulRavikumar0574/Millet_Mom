"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { useSiteData } from "@/context/SiteDataContext";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/Button";
import { RecipeCard } from "@/components/cards/RecipeCard";
import { TestimonialCard } from "@/components/cards/TestimonialCard";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import {
  ArrowRightIcon,
  InstagramIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import {
  EDITORIAL_EASE,
  EditorialMarquee,
  HairlineRule,
  ParallaxFrame,
  ProseReveal,
} from "@/components/motion/EditorialMotion";
import { buildProductWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { formatInr } from "@/lib/format";
import { trackEvent } from "@/lib/analytics";

export function HomeClient() {
  const router = useRouter();
  const { settings, product, recipes, reviews, stores } = useSiteData();
  const { addItem } = useCart();

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], ["0%", "14%"]);
  const heroImageScale = useTransform(heroScroll, [0, 1], [1, 1.07]);
  const heroTextY = useTransform(heroScroll, [0, 1], ["0%", "18%"]);

  const defaultVariant =
    product.variants.find((v) => v.isDefault) || product.variants[0];
  const primaryImage =
    product.images.find((img) => img.isPrimary)?.url ||
    product.images[0]?.url ||
    "/images/product-pouch.jpg";
  const showVerifiedPrice =
    product.isPriceVerified && defaultVariant?.priceInr !== null;

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildProductWhatsAppMessage({
      productName: product.name,
      variantLabel: defaultVariant?.label || "Standard Pack",
      quantity: 1,
      unitPriceInr: showVerifiedPrice ? defaultVariant.priceInr : null,
    })
  );

  const featuredRecipes = recipes.filter((r) => r.featured).slice(0, 3);
  const displayRecipes = featuredRecipes.length > 0 ? featuredRecipes : recipes.slice(0, 3);
  const [leadRecipe, ...secondaryRecipes] = displayRecipes;
  const approvedPosts = settings.instagramPosts.filter((p) => p.isApproved);

  const handleBuyNow = () => {
    if (!defaultVariant) return;
    addItem(defaultVariant.id, 1, false);
    router.push("/checkout");
  };

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════════
          HERO — FULL-BLEED EDITORIAL MASTHEAD
          Sweeping negative-space stone flat-lay + oversized serif typography
         ══════════════════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative min-h-[560px] sm:min-h-[640px] lg:min-h-[720px] flex items-center overflow-hidden bg-ivory-200 border-b border-ink/15"
      >
        {/* Full-bleed parallax background photograph */}
        <motion.div
          style={{ y: heroImageY, scale: heroImageScale }}
          className="absolute inset-0 will-change-transform"
        >
          <Image
            src="/images/og-millet-mom.jpg"
            alt="Millet Mom warm porridge bowl, golden raw millet grains, flour scoop, and olive sprig on travertine stone"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[76%_50%] sm:object-right"
          />
          {/* Clean ivory editorial veil ensuring crisp contrast across mobile, tablet, and desktop */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-ivory-100/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-ivory-100/98 lg:via-ivory-100/78 lg:to-transparent"
          />
        </motion.div>

        {/* Quiet corner index coordinates (desktop) */}
        <div className="hidden lg:flex absolute top-7 left-14 right-14 items-center justify-between z-10 pointer-events-none">
          <span className="index-label text-ink/65">MM — 01 · South India</span>
          <span className="index-label text-ink/65">Health Mix Powder</span>
        </div>

        {/* Hero Foreground Composition */}
        <motion.div
          style={{ y: heroTextY }}
          className="container-brand relative z-10 py-14 sm:py-20 lg:py-24"
        >
          <div className="max-w-xl lg:max-w-[560px]">
            <p className="eyebrow mb-4 flex items-center gap-3">
              <span className="inline-block w-7 h-px bg-clay-500 shrink-0" />
              <span>{settings.brandPositioning}</span>
            </p>

            <h1 className="display-masthead text-ink">
              Traditional{" "}
              <span className="italic font-light text-clay-600">Goodness.</span>
              <br />
              Made for Everyday Life.
            </h1>

            <p className="mt-5 sm:mt-6 text-[15px] sm:text-base text-ink-soft/90 leading-[1.68] max-w-md">
              {settings.heroSubheadline}
            </p>

            <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-4">
              <Button href="/product" size="lg">
                Shop Now
                <ArrowRightIcon size={15} />
              </Button>
              <Link
                href="/our-story"
                className="link-editorial text-ink hover:text-clay-500 py-2"
              >
                Discover Our Story
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Quiet scroll cue */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="hidden sm:flex absolute bottom-7 right-8 lg:right-14 z-10 items-center gap-3"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/70">
            Scroll
          </span>
          <span className="w-px h-9 bg-ink/30 relative overflow-hidden">
            <motion.span
              animate={{ y: ["-100%", "100%"] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-x-0 h-1/2 bg-clay-500"
            />
          </span>
        </motion.div>
      </section>

      {/* Editorial Marquee Band */}
      <EditorialMarquee
        tone="dark"
        items={[
          "Millet Mom Health Mix Powder",
          "Traditional Goodness",
          "Modern Everyday Lifestyles",
          "Rooted in South India",
          "Online & WhatsApp Ordering",
        ]}
      />

      {/* ══════════════════════════════════════════════════════════════════
          SPREAD 01 — BRAND MANIFESTO (Asymmetrical Paper Composition)
         ══════════════════════════════════════════════════════════════════ */}
      <section className="section-space bg-ivory-100 border-b border-ink/12">
        <div className="container-brand">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-3 pt-2">
              <p className="index-label">01 — Philosophy</p>
              <HairlineRule className="mt-4 max-w-[120px]" />
            </div>

            <div className="lg:col-span-9">
              <ProseReveal>
                <h2 className="font-serif font-normal text-3xl sm:text-5xl lg:text-[3.65rem] tracking-[-0.025em] leading-[1.08] text-ink text-balance">
                  Generations of South Indian homes began the day with warm millet
                  nourishment. We kept the tradition — and removed the morning rush.
                </h2>
              </ProseReveal>

              <div className="mt-12 lg:mt-16 grid md:grid-cols-12 gap-8 lg:gap-12 items-end">
                <div className="md:col-span-7">
            <div className="aspect-[4/3] bg-ivory-200 border border-ink/10 relative overflow-hidden">
              <Image
                src="/images/story-millets.jpg"
                alt="Three aged brass bowls filled with whole raw millet grains on weathered teak"
                fill
                loading="eager"
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted mt-3">
                    Fig. 01 — Heritage grains, enduring daily ritual
                  </p>
                </div>

                <ProseReveal delay={0.12} className="md:col-span-5 space-y-5 pb-1">
                  <p className="text-sm sm:text-[15px] text-ink-soft/85 leading-[1.75]">
                    Millet Mom focuses exclusively on one essential pantry staple:
                    our millet health mix powder. No sprawling catalogue, no invented
                    trends — simply a warm, familiar food habit made convenient for
                    parents, professionals, students, and elders.
                  </p>
                  <Link
                    href="/our-story"
                    className="link-editorial text-ink hover:text-clay-500"
                  >
                    Read Our Story
                    <ArrowRightIcon size={13} />
                  </Link>
                </ProseReveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SPREAD 02 — THE SIGNATURE OBJECT (Full-Bleed Dark Espresso Band)
         ══════════════════════════════════════════════════════════════════ */}
      <section className="bg-ink text-ivory-100 border-b border-ivory-100/12">
        <div className="grid lg:grid-cols-12">
          {/* Tall monumental product photograph bleeding to edge */}
          <div className="lg:col-span-6 relative min-h-[420px] sm:min-h-[540px] lg:min-h-[720px] bg-ivory-200">
            <ParallaxFrame offset={28} className="absolute inset-0">
              <Image
                src={primaryImage}
                alt={product.images[0]?.alt || product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </ParallaxFrame>
            <span className="absolute bottom-5 left-5 sm:bottom-8 sm:left-8 bg-ink/75 backdrop-blur-sm border border-ivory-100/15 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-ivory-100">
              {product.isPriceVerified
                ? "Signature Pack"
                : "Editorial Placeholder · Update in Admin"}
            </span>
          </div>

          {/* Museum placard buy column */}
          <div className="lg:col-span-6 px-6 sm:px-10 lg:px-16 xl:px-20 py-16 sm:py-20 lg:py-24 flex flex-col justify-between gap-12">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-clay-300 mb-4">
                02 — The Signature Product
              </p>
              <h2 className="heading-hero text-ivory-50">{product.name}</h2>
              <p className="mt-6 text-sm sm:text-base text-ivory-100/75 leading-[1.75] max-w-lg">
                {product.shortDescription}
              </p>
            </div>

            {/* Crisp tabular specification ledger */}
            <div className="space-y-8">
              <dl className="divide-y divide-ivory-100/14 border-y border-ivory-100/14 text-sm">
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory-200/55">
                    Price
                  </dt>
                  <dd className="font-serif text-2xl text-ivory-50 tabular-nums leading-none">
                    {showVerifiedPrice
                      ? formatInr(defaultVariant.priceInr)
                      : "Confirmed on enquiry"}
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory-200/55">
                    Format
                  </dt>
                  <dd className="text-ivory-100/90 text-right">
                    {defaultVariant?.label || "Health Mix Powder"}
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory-200/55">
                    Availability
                  </dt>
                  <dd className="text-ivory-100/90">
                    {product.isAvailable &&
                    defaultVariant?.isAvailable &&
                    (defaultVariant?.stockQty ?? 0) > 0
                      ? "In Stock"
                      : "Currently unavailable"}
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory-200/55">
                    Origin
                  </dt>
                  <dd className="text-ivory-100/90 text-right">{product.originInfo}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-3.5">
                <Button onClick={handleBuyNow} variant="clay" size="lg">
                  Buy Now
                  <ArrowRightIcon size={15} />
                </Button>
                <Button
                  href="/product"
                  variant="outline"
                  size="lg"
                  className="border-ivory-100/35 text-ivory-50 hover:bg-ivory-50 hover:text-ink"
                >
                  Inspect Details
                </Button>
              </div>

              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("whatsapp_click", { location: "featured_product" })
                  }
                  className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#6EE298] hover:text-ivory-50 transition-colors"
                >
                  <WhatsAppIcon size={15} />
                  Or order directly on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SPREAD 03 — FOUR PRINCIPLES (Editorial Hairline Ledger — NO Cards!)
         ══════════════════════════════════════════════════════════════════ */}
      <section className="section-space bg-ivory-50 border-b border-ink/12">
        <div className="container-brand">
          <div className="grid lg:grid-cols-12 gap-8 items-end mb-14">
            <div className="lg:col-span-7">
              <p className="eyebrow mb-3">03 — Why Millet Mom</p>
              <h2 className="heading-section text-ink">
                Quietly considered.<br />
                <span className="italic">Never overstated.</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-[15px] text-ink-soft/75 leading-[1.7] max-w-md">
              We share only honest brand principles and verified product facts — zero
              inflated health claims or unnecessary clutter.
            </p>
          </div>

          <div className="border-t border-ink/15">
            {product.highlights.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 1, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.55, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                className="group py-8 sm:py-10 border-b border-ink/15 grid grid-cols-12 gap-4 sm:gap-8 items-baseline hover:bg-ivory-200/45 transition-colors px-2 -mx-2"
              >
                <span className="col-span-2 sm:col-span-1 font-serif italic text-3xl sm:text-4xl text-clay-500 tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="col-span-10 sm:col-span-5 font-serif text-2xl sm:text-4xl font-normal text-ink group-hover:translate-x-1.5 transition-transform duration-300">
                  {item.title}
                </h3>
                <p className="col-span-12 sm:col-span-6 text-sm sm:text-[15px] text-ink-soft/80 leading-[1.7] sm:pl-4">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SPREAD 04 — THE MORNING RITUAL (Overlapping Collage Spread)
         ══════════════════════════════════════════════════════════════════ */}
      <section className="section-space bg-ivory-200/65 border-b border-ink/12">
        <div className="container-brand grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Asymmetrical dual-plate collage */}
          <div className="lg:col-span-6 relative pb-12 sm:pb-20">
            <div className="relative aspect-[4/4] sm:aspect-[4/3.6] bg-ivory-200 border border-ink/10 w-[90%] overflow-hidden">
              <Image
                src="/images/hero-millet-bowl.jpg"
                alt="Handcrafted stoneware bowl of warm millet health mix porridge"
                fill
                loading="eager"
                sizes="(max-width: 1024px) 90vw, 45vw"
                className="object-cover"
              />
            </div>
            <div className="absolute right-0 bottom-0 w-[52%] sm:w-[46%] aspect-[4/3] border-4 border-ivory-100 shadow-lifted overflow-hidden bg-ivory-200">
              <Image
                src="/images/product-texture.jpg"
                alt="Finely milled millet health mix powder on a rustic wooden scoop"
                fill
                loading="eager"
                sizes="(max-width: 1024px) 48vw, 24vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-8 lg:pt-4">
            <div>
              <p className="eyebrow mb-3">04 — Preparation</p>
              <h2 className="heading-section text-ink">
                A warm, steady ritual<br />in three simple steps.
              </h2>
            </div>

            {!product.preparationVerified && (
              <p className="border-l-2 border-clay-500 pl-4 py-1 text-xs text-ink-soft/80 leading-relaxed">
                General guidance shown below. Always verify exact scoop ratios and
                cooking time on your physical Millet Mom pouch label.
              </p>
            )}

            <ol className="divide-y divide-ink/15 border-y border-ink/15">
              {product.preparationSteps.map((step, i) => (
                <li key={i} className="py-5 flex gap-5 items-baseline">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-clay-500 shrink-0 tabular-nums">
                    Step {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-sm sm:text-[15px] text-ink-soft/85 leading-[1.7]">
                    {step}
                  </p>
                </li>
              ))}
            </ol>

            <div className="space-y-3">
              <p className="index-label">Serving notes</p>
              <ul className="space-y-2 text-sm text-ink-soft/80">
                {product.servingSuggestions.map((s, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-clay-500 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SPREAD 05 — IN THE KITCHEN (Lead Spread + Staggered 2-Up Gallery)
         ══════════════════════════════════════════════════════════════════ */}
      <section className="section-space bg-ivory-100 border-b border-ink/12">
        <div className="container-brand space-y-14 sm:space-y-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-ink/15">
            <div>
              <p className="eyebrow mb-3">05 — Kitchen Notes & Recipes</p>
              <h2 className="heading-section text-ink">
                More ways to pour, bake & share.
              </h2>
            </div>
            <Link
              href="/recipes"
              className="link-editorial text-ink hover:text-clay-500 self-start sm:self-end"
            >
              All Recipes
              <ArrowRightIcon size={13} />
            </Link>
          </div>

          {leadRecipe && (
            <ProseReveal>
              <RecipeCard recipe={leadRecipe} index={0} featured />
            </ProseReveal>
          )}

          {secondaryRecipes.length > 0 && (
            <div className="grid md:grid-cols-2 gap-10 lg:gap-16 pt-4">
              {secondaryRecipes.map((recipe, idx) => (
                <ProseReveal
                  key={recipe.id}
                  delay={idx * 0.1}
                  className={idx === 1 ? "md:mt-16" : ""}
                >
                  <RecipeCard recipe={recipe} index={idx + 1} />
                </ProseReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SPREAD 06 — CUSTOMER VOICES (Honest Verified Reviews Only)
         ══════════════════════════════════════════════════════════════════ */}
      <section className="section-space bg-ivory-50 border-b border-ink/12">
        <div className="container-brand">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <p className="eyebrow mb-3">06 — Customer Voices</p>
              <h2 className="heading-section text-ink">
                Real words from real tables.
              </h2>
            </div>
            <div className="lg:col-span-8">
              {reviews.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-10">
                  {reviews.slice(0, 4).map((review) => (
                    <TestimonialCard key={review.id} review={review} />
                  ))}
                </div>
              ) : (
                <div className="border-t border-b border-ink/15 py-10 sm:py-12 space-y-5">
                  <p className="font-serif italic text-3xl sm:text-4xl text-ink leading-[1.2] max-w-2xl">
                    “Verified buyer reflections will be printed here as families across
                    South India share them with permission.”
                  </p>
                  <p className="text-sm text-ink-muted max-w-lg leading-relaxed">
                    We do not fabricate testimonials, star counts, or customer
                    photographs. Tried Millet Mom already? We would love to hear from
                    you.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <Button href="/contact?category=Feedback" variant="outline">
                      Share Your Feedback
                    </Button>
                    {waUrl && (
                      <Button
                        href={waUrl}
                        external
                        variant="whatsapp"
                        onClick={() =>
                          trackEvent("whatsapp_click", { location: "testimonials_cta" })
                        }
                      >
                        <WhatsAppIcon size={15} />
                        Message Us
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SPREAD 07 — WHERE TO BUY (Deep Oxidized Olive Index Band)
         ══════════════════════════════════════════════════════════════════ */}
      <section className="section-space bg-moss-600 text-ivory-50">
        <div className="container-brand">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-clay-300 mb-3">
                07 — Where to Buy
              </p>
              <h2 className="heading-section text-ivory-50">
                Three effortless ways<br />to bring Millet Mom home.
              </h2>
            </div>
            <Link
              href="/where-to-buy"
              className="link-editorial text-ivory-50 hover:text-clay-300 self-start sm:self-end"
            >
              Open Store Locator
            </Link>
          </div>

          <div className="border-t border-ivory-100/20 divide-y divide-ivory-100/20">
            {[
              {
                num: "01",
                title: "Online Storefront",
                copy: "Inspect full pack specifications, add to your bag, and check out directly from Millet Mom.",
                href: "/product",
                label: "Shop Product",
                external: false,
              },
              {
                num: "02",
                title: "WhatsApp Direct",
                copy: "Confirm current pricing, pack availability, and delivery timelines straight with our team.",
                href: waUrl || "/contact",
                label: waUrl ? "Order on WhatsApp" : "Contact Us",
                external: Boolean(waUrl),
              },
              {
                num: "03",
                title: "South India Stockists",
                copy:
                  stores.length > 0
                    ? `Currently available at ${stores.length} verified retail location${stores.length === 1 ? "" : "s"}.`
                    : "Retail partner addresses are being added as we expand across South India.",
                href: "/where-to-buy",
                label: "Find a Store",
                external: false,
              },
            ].map((row) => {
              const inner = (
                <>
                  <span className="col-span-2 sm:col-span-1 font-mono text-[11px] text-clay-300 tracking-[0.2em]">
                    {row.num}
                  </span>
                  <h3 className="col-span-10 sm:col-span-4 font-serif text-3xl sm:text-4xl font-normal group-hover:translate-x-1.5 transition-transform duration-300">
                    {row.title}
                  </h3>
                  <p className="col-span-12 sm:col-span-5 text-sm text-ivory-100/72 leading-[1.68]">
                    {row.copy}
                  </p>
                  <span className="col-span-12 sm:col-span-2 inline-flex sm:justify-end items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory-50 group-hover:text-clay-300 transition-colors">
                    {row.label}
                    <ArrowRightIcon size={14} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </>
              );
              const cls =
                "group py-8 sm:py-10 grid grid-cols-12 gap-4 items-baseline hover:bg-moss-700/50 transition-colors px-2 -mx-2";
              return row.external ? (
                <a
                  key={row.num}
                  href={row.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("whatsapp_click", { location: "where_to_buy_home" })
                  }
                  className={cls}
                >
                  {inner}
                </a>
              ) : (
                <Link key={row.num} href={row.href} className={cls}>
                  {inner}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SPREAD 08 — INSTAGRAM JOURNAL (@milletmom_)
         ══════════════════════════════════════════════════════════════════ */}
      <section className="section-space bg-ivory-100 border-b border-ink/12">
        <div className="container-brand">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <p className="eyebrow mb-3">08 — Social Journal</p>
              <h2 className="heading-section text-ink">{settings.instagramHandle}</h2>
            </div>
            <Button href={settings.instagramUrl} external variant="outline">
              <InstagramIcon size={15} />
              Follow on Instagram
            </Button>
          </div>

          {approvedPosts.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {approvedPosts.slice(0, 4).map((post) => (
                <a
                  key={post.id}
                  href={post.postUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative aspect-[4/5] overflow-hidden bg-ivory-200 border border-ink/10"
                >
                  <Image
                    src={post.imageUrl}
                    alt={post.alt}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </a>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-12 gap-6 items-end">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group md:col-span-5 block"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-ivory-200 border border-ink/10">
                  <Image
                    src="/images/recipe-warm-drink.jpg"
                    alt="Warm millet malt drink in stoneware mug"
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted mt-3">
                  Warm Mornings · {settings.instagramHandle}
                </p>
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group md:col-span-4 block md:pb-12"
              >
                <div className="relative aspect-square overflow-hidden bg-ivory-200 border border-ink/10">
                  <Image
                    src="/images/recipe-laddu.jpg"
                    alt="Homemade millet laddoos on speckled ceramic plate"
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted mt-3">
                  Everyday Recipes · {settings.instagramHandle}
                </p>
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group md:col-span-3 block"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-ivory-200 border border-ink/10">
                  <Image
                    src="/images/recipe-pancake.jpg"
                    alt="Golden millet breakfast pancakes on handmade ceramic plate"
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted mt-3">
                  Weekend Tables · {settings.instagramHandle}
                </p>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          SPREAD 09 — DISPATCH / NEWSLETTER (Warm Aged Wheat Paper Band)
         ══════════════════════════════════════════════════════════════════ */}
      <section className="section-space bg-ivory-200">
        <div className="container-brand grid lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <div className="lg:col-span-6">
            <p className="eyebrow mb-3">09 — The Dispatch</p>
            <h2 className="heading-section text-ink">
              Notes from our kitchen,<br />
              <span className="italic">occasionally sent.</span>
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-sm text-ink-soft/80 leading-relaxed mb-6 max-w-lg">
              Practical millet recipes and quiet updates as new South India retail
              stockists open near you.
            </p>
            <NewsletterForm source="homepage" />
          </div>
        </div>
      </section>
    </>
  );
}
