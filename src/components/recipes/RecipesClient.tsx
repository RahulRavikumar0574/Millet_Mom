"use client";

import { useMemo, useState } from "react";
import { useSiteData } from "@/context/SiteDataContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { RecipeCard } from "@/components/cards/RecipeCard";
import { Button } from "@/components/ui/Button";
import { SearchIcon, CloseIcon, ArrowRightIcon } from "@/components/ui/Icons";

const CATEGORIES = ["All", "Warm Drinks", "Breakfast", "Snacks", "Family"] as const;

export function RecipesClient({ initialQuery = "" }: { initialQuery?: string }) {
  const { recipes } = useSiteData();
  const [search, setSearch] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      const catMatch = activeCategory === "All" || r.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [recipes, search, activeCategory]);

  const hasSampleRecipes = recipes.some((r) => r.isSample);
  const [lead, ...rest] = filtered;

  return (
    <div className="bg-ivory-100">
      <div className="container-brand pt-8 pb-20 sm:pt-12 sm:pb-28">
        <Breadcrumbs items={[{ label: "Recipes" }]} />

        <div className="max-w-3xl">
          <p className="eyebrow mb-3">Kitchen Journal</p>
          <h1 className="heading-hero text-ink">
            Simple recipes made with Millet <span className="italic text-clay-600">Mom.</span>
          </h1>
          <p className="body-lead mt-5 max-w-xl">
            Comforting warm drinks, weekend breakfasts, and homemade snacks adapted
            for our millet health mix powder.
          </p>
        </div>

        {hasSampleRecipes && (
          <div className="mt-8 border-l-2 border-clay-500 pl-4 py-1 text-xs text-ink-soft/80 max-w-2xl">
            Entries labeled <strong>Sample · Verify</strong> are starter serving ideas
            for the brand owner to review against the official product pack before launch.
          </div>
        )}

        {/* Underline Filter Bar */}
        <div className="mt-10 pb-6 border-b border-ink/15 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-wrap gap-6">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`font-mono text-[11px] uppercase tracking-[0.18em] pb-1.5 border-b-2 transition-colors ${
                  activeCategory === cat
                    ? "border-clay-500 text-ink font-medium"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72 border-b border-ink/30 focus-within:border-clay-500">
            <SearchIcon
              size={15}
              className="absolute left-0 top-1/2 -translate-y-1/2 text-ink/50 pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search recipes..."
              aria-label="Search recipes"
              className="w-full bg-transparent pl-7 pr-7 py-2 text-sm text-ink placeholder:text-ink/40 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-0 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="mt-14 space-y-16">
            {lead && <RecipeCard recipe={lead} index={0} featured />}
            {rest.length > 0 && (
              <div className="grid md:grid-cols-2 gap-12 lg:gap-16 pt-8 border-t border-ink/12">
                {rest.map((recipe, idx) => (
                  <div key={recipe.id} className={idx % 2 === 1 ? "md:mt-12" : ""}>
                    <RecipeCard recipe={recipe} index={idx + 1} />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="py-16 border-b border-ink/15 space-y-4">
            <p className="font-serif text-3xl text-ink">No matching recipes found</p>
            <p className="text-sm text-ink-muted">
              Try clearing your search term or selecting another category.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setActiveCategory("All");
              }}
            >
              Reset filters
            </Button>
          </div>
        )}
      </div>

      {/* Product CTA Band */}
      <section className="bg-ink text-ivory-50 py-16 sm:py-20">
        <div className="container-brand flex flex-col sm:flex-row sm:items-end justify-between gap-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-clay-300 mb-3">
              The Pantry Staple
            </p>
            <h2 className="heading-section text-ivory-50">
              Ready to try these at home?
            </h2>
          </div>
          <Button href="/product" variant="clay" size="lg" className="shrink-0">
            Shop Health Mix
            <ArrowRightIcon size={15} />
          </Button>
        </div>
      </section>
    </div>
  );
}
