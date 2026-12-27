import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { mutateDb, readDb } from "@/lib/db/store";
import { sanitizeSafeUrl, sanitizeText } from "@/lib/security";
import { slugify } from "@/lib/format";
import type { RecipeItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_CATS = new Set<RecipeItem["category"]>([
  "Warm Drinks",
  "Breakfast",
  "Snacks",
  "Family",
]);

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const db = await readDb();
  return NextResponse.json({ recipes: db.recipes });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const title = sanitizeText(body.title, 140);
  if (!title) return NextResponse.json({ error: "Recipe title is required." }, { status: 400 });

  const categoryRaw = sanitizeText(body.category, 40) as RecipeItem["category"];
  const category = ALLOWED_CATS.has(categoryRaw) ? categoryRaw : "Breakfast";
  const now = new Date().toISOString();

  const recipe = await mutateDb((db) => {
    const baseSlug = slugify(sanitizeText(body.slug, 140) || title) || crypto.randomUUID().slice(0, 8);
    let slug = baseSlug;
    let i = 2;
    while (db.recipes.some((r) => r.slug === slug)) {
      slug = `${baseSlug}-${i++}`;
    }

    const item: RecipeItem = {
      id: crypto.randomUUID(),
      slug,
      title,
      category,
      prepTimeMinutes: Math.max(1, Number(body.prepTimeMinutes) || 5),
      cookTimeMinutes: Math.max(0, Number(body.cookTimeMinutes) || 0),
      servings: Math.max(1, Number(body.servings) || 1),
      difficulty: body.difficulty === "Moderate" ? "Moderate" : "Easy",
      summary: sanitizeText(body.summary, 400),
      imageUrl: sanitizeSafeUrl(body.imageUrl) || "/images/recipe-warm-drink.jpg",
      imageAlt: sanitizeText(body.imageAlt, 200) || title,
      ingredients: Array.isArray(body.ingredients)
        ? body.ingredients.map((s) => sanitizeText(s, 200)).filter(Boolean)
        : [],
      instructions: Array.isArray(body.instructions)
        ? body.instructions.map((s) => sanitizeText(s, 500)).filter(Boolean)
        : [],
      tips: sanitizeText(body.tips, 400),
      isSample: Boolean(body.isSample),
      isPublished: body.isPublished !== false,
      featured: Boolean(body.featured),
      updatedAt: now,
    };
    db.recipes.unshift(item);
    return item;
  });

  return NextResponse.json({ ok: true, recipe }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = sanitizeText(body.id, 80);
  if (!id) return NextResponse.json({ error: "Recipe id is required." }, { status: 400 });

  const recipe = await mutateDb((db) => {
    const r = db.recipes.find((x) => x.id === id);
    if (!r) return null;
    if (typeof body.title === "string" && body.title.trim()) r.title = sanitizeText(body.title, 140);
    if (typeof body.category === "string" && ALLOWED_CATS.has(body.category as RecipeItem["category"])) {
      r.category = body.category as RecipeItem["category"];
    }
    if (body.prepTimeMinutes !== undefined) r.prepTimeMinutes = Math.max(1, Number(body.prepTimeMinutes) || 5);
    if (body.cookTimeMinutes !== undefined) r.cookTimeMinutes = Math.max(0, Number(body.cookTimeMinutes) || 0);
    if (body.servings !== undefined) r.servings = Math.max(1, Number(body.servings) || 1);
    if (body.difficulty === "Easy" || body.difficulty === "Moderate") r.difficulty = body.difficulty;
    if (typeof body.summary === "string") r.summary = sanitizeText(body.summary, 400);
    if (typeof body.imageUrl === "string") {
      const safe = sanitizeSafeUrl(body.imageUrl);
      if (safe) r.imageUrl = safe;
    }
    if (typeof body.imageAlt === "string") r.imageAlt = sanitizeText(body.imageAlt, 200);
    if (Array.isArray(body.ingredients)) {
      r.ingredients = body.ingredients.map((s) => sanitizeText(s, 200)).filter(Boolean);
    }
    if (Array.isArray(body.instructions)) {
      r.instructions = body.instructions.map((s) => sanitizeText(s, 500)).filter(Boolean);
    }
    if (typeof body.tips === "string") r.tips = sanitizeText(body.tips, 400);
    if (typeof body.isSample === "boolean") r.isSample = body.isSample;
    if (typeof body.isPublished === "boolean") r.isPublished = body.isPublished;
    if (typeof body.featured === "boolean") r.featured = body.featured;
    r.updatedAt = new Date().toISOString();
    return r;
  });

  if (!recipe) return NextResponse.json({ error: "Recipe not found." }, { status: 404 });
  return NextResponse.json({ ok: true, recipe });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor"]);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = sanitizeText(searchParams.get("id"), 80);
  if (!id) return NextResponse.json({ error: "Recipe id is required." }, { status: 400 });

  await mutateDb((db) => {
    db.recipes = db.recipes.filter((r) => r.id !== id);
  });

  return NextResponse.json({ ok: true });
}
