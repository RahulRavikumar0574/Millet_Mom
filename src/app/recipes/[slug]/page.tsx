import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getPublicSiteData } from "@/lib/db/store";
import { SITE_URL } from "@/lib/db/seed";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { RecipeCard } from "@/components/cards/RecipeCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { PlateReveal } from "@/components/motion/EditorialMotion";
import { ArrowRightIcon } from "@/components/ui/Icons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { recipes } = await getPublicSiteData();
  const recipe = recipes.find((r) => r.slug === slug);
  if (!recipe) {
    return buildPageMetadata({
      title: "Recipe Not Found",
      description: "This recipe could not be found.",
      path: `/recipes/${slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: `${recipe.title} Recipe`,
    description: recipe.summary,
    path: `/recipes/${recipe.slug}`,
    image: recipe.imageUrl,
  });
}

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { recipes, settings } = await getPublicSiteData();
  const recipe = recipes.find((r) => r.slug === slug);
  if (!recipe) notFound();

  const related = recipes.filter((r) => r.id !== recipe.id).slice(0, 2);
  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  const recipeSchema = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.summary,
    image: `${SITE_URL}${recipe.imageUrl}`,
    author: { "@type": "Organization", name: settings.brandName },
    recipeCategory: recipe.category,
    recipeYield: `${recipe.servings} serving(s)`,
    prepTime: `PT${recipe.prepTimeMinutes}M`,
    cookTime: `PT${recipe.cookTimeMinutes}M`,
    totalTime: `PT${totalMinutes}M`,
    recipeIngredient: recipe.ingredients,
    recipeInstructions: recipe.instructions.map((text, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      text,
    })),
  };

  return (
    <div className="bg-ivory-100">
      <div className="container-brand pt-8 pb-20 sm:pt-12 sm:pb-24">
        <JsonLd data={recipeSchema} />
        <Breadcrumbs
          items={[
            { label: "Recipes", href: "/recipes" },
            { label: recipe.title },
          ]}
        />

        <div className="max-w-4xl mb-10">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <span className="eyebrow">{recipe.category}</span>
            {recipe.isSample && (
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] bg-clay-50 border border-clay-500/35 text-clay-700 px-2.5 py-0.5">
                Sample · Verify before launch
              </span>
            )}
          </div>
          <h1 className="heading-hero text-ink">{recipe.title}</h1>
          <p className="body-lead mt-5 max-w-2xl">{recipe.summary}</p>
        </div>

        <dl className="grid grid-cols-3 max-w-xl border-y border-ink/15 py-4 mb-12 gap-4">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">Prep</dt>
            <dd className="font-serif text-2xl text-ink mt-1">{recipe.prepTimeMinutes} min</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">Cook</dt>
            <dd className="font-serif text-2xl text-ink mt-1">{recipe.cookTimeMinutes} min</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">Serves</dt>
            <dd className="font-serif text-2xl text-ink mt-1">{recipe.servings}</dd>
          </div>
        </dl>

        <article className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6 space-y-8">
            <PlateReveal className="aspect-[4/3] border border-ink/12 bg-ivory-200">
              <Image
                src={recipe.imageUrl}
                alt={recipe.imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </PlateReveal>

            <div className="space-y-4">
              <h2 className="font-serif text-3xl text-ink">Ingredients</h2>
              <ul className="divide-y divide-ink/12 border-y border-ink/12 text-sm sm:text-[15px] text-ink-soft/85">
                {recipe.ingredients.map((ing, i) => (
                  <li key={i} className="py-3 flex items-start gap-3">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-clay-500 shrink-0" />
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-8">
            <h2 className="font-serif text-3xl text-ink">Preparation</h2>
            <ol className="divide-y divide-ink/15 border-y border-ink/15">
              {recipe.instructions.map((step, i) => (
                <li key={i} className="py-5 flex gap-5 text-sm sm:text-[15px] text-ink-soft/90 leading-[1.72]">
                  <span className="font-mono text-[11px] text-clay-500 shrink-0 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            {recipe.tips && (
              <div className="border-l-2 border-clay-500 pl-5 py-1 text-sm text-ink-soft/85">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay-500 mb-1">
                  Kitchen Note
                </p>
                <p>{recipe.tips}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-4 pt-2">
              <Button href="/product" size="lg">
                Shop Health Mix
                <ArrowRightIcon size={15} />
              </Button>
              <Button href="/recipes" variant="outline" size="lg">
                More Recipes
              </Button>
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-ink/15">
            <p className="eyebrow mb-2">Continue Reading</p>
            <h2 className="heading-section text-ink mb-10">More from the kitchen</h2>
            <div className="grid md:grid-cols-2 gap-12">
              {related.map((item, idx) => (
                <RecipeCard key={item.id} recipe={item} index={idx} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
