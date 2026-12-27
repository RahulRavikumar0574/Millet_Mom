import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { RecipesClient } from "@/components/recipes/RecipesClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Recipes & Preparation Ideas",
  description:
    "Discover everyday warm drinks, breakfasts, and homemade snack recipes made using Millet Mom Health Mix Powder.",
  path: "/recipes",
  image: "/images/recipe-warm-drink.jpg",
});

export default async function RecipesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  return <RecipesClient initialQuery={params.q || ""} />;
}
