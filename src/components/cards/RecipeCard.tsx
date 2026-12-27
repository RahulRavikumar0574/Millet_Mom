import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { RecipeItem } from "@/lib/types";

export function RecipeCard({
  recipe,
  index,
  featured = false,
  priority = false,
}: {
  recipe: RecipeItem;
  index?: number;
  featured?: boolean;
  priority?: boolean;
}) {
  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <Link
      href={`/recipes/${recipe.slug}`}
      className={`group flex flex-col h-full ${featured ? "lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center" : ""}`}
    >
      <div
        className={`relative overflow-hidden bg-ivory-200 border border-ink/10 ${
          featured ? "lg:col-span-7 aspect-[16/10]" : "aspect-[4/3]"
        }`}
      >
        <Image
          src={recipe.imageUrl}
          alt={recipe.imageAlt}
          fill
          priority={priority || featured}
          sizes={
            featured
              ? "(max-width: 1024px) 100vw, 58vw"
              : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          }
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {recipe.isSample && (
          <span className="absolute top-3 left-3 bg-ink/80 backdrop-blur-sm px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ivory-50">
            Sample · Verify
          </span>
        )}
      </div>

      <div
        className={`flex flex-col flex-1 ${
          featured ? "lg:col-span-5 pt-6 lg:pt-0" : "pt-5"
        }`}
      >
        <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted pb-3 border-b border-ink/12">
          <span>
            {typeof index === "number" ? `${String(index + 1).padStart(2, "0")} / ` : ""}
            {recipe.category}
          </span>
          <span>
            {totalMinutes} min · {recipe.servings} srv
          </span>
        </div>

        <h3
          className={`font-serif font-normal text-ink group-hover:text-clay-500 transition-colors leading-[1.08] mt-4 ${
            featured ? "text-3xl sm:text-4xl lg:text-5xl" : "text-2xl sm:text-[1.85rem]"
          }`}
        >
          {recipe.title}
        </h3>

        <p className="mt-3 text-sm text-ink-soft/75 leading-[1.68] line-clamp-3 flex-1">
          {recipe.summary}
        </p>

        <span className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink group-hover:text-clay-500 transition-colors self-start">
          Read Recipe
          <ArrowRightIcon size={13} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
