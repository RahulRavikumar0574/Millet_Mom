import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { mutateDb, readDb } from "@/lib/db/store";
import { sanitizeSafeUrl, sanitizeText } from "@/lib/security";
import { cleanNullableNumber } from "@/lib/validation";
import type {
  IngredientItem,
  NutritionRow,
  ProductHighlight,
  ProductImage,
  ProductVariant,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const db = await readDb();
  return NextResponse.json({ product: db.product });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor"]);
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const updated = await mutateDb((db) => {
    const p = db.product;
    if (typeof body.name === "string" && body.name.trim()) {
      p.name = sanitizeText(body.name, 140);
    }
    if (typeof body.subtitle === "string") p.subtitle = sanitizeText(body.subtitle, 180);
    if (typeof body.shortDescription === "string") {
      p.shortDescription = sanitizeText(body.shortDescription, 500);
    }
    if (typeof body.fullDescription === "string") {
      p.fullDescription = sanitizeText(body.fullDescription, 3000);
    }
    if (typeof body.isAvailable === "boolean") p.isAvailable = body.isAvailable;
    if (typeof body.isPriceVerified === "boolean") p.isPriceVerified = body.isPriceVerified;
    if (typeof body.ingredientsVerified === "boolean") {
      p.ingredientsVerified = body.ingredientsVerified;
    }
    if (typeof body.nutritionVerified === "boolean") {
      p.nutritionVerified = body.nutritionVerified;
    }
    if (typeof body.nutritionServingSize === "string") {
      p.nutritionServingSize = sanitizeText(body.nutritionServingSize, 100);
    }
    if (typeof body.preparationVerified === "boolean") {
      p.preparationVerified = body.preparationVerified;
    }
    if (typeof body.storageInstructions === "string") {
      p.storageInstructions = sanitizeText(body.storageInstructions, 1200);
    }
    if (typeof body.shelfLife === "string") p.shelfLife = sanitizeText(body.shelfLife, 120);
    if (typeof body.allergenInfo === "string") {
      p.allergenInfo = sanitizeText(body.allergenInfo, 500);
    }
    if (typeof body.originInfo === "string") p.originInfo = sanitizeText(body.originInfo, 200);

    if (Array.isArray(body.preparationSteps)) {
      p.preparationSteps = body.preparationSteps
        .map((s) => sanitizeText(s, 400))
        .filter(Boolean);
    }
    if (Array.isArray(body.servingSuggestions)) {
      p.servingSuggestions = body.servingSuggestions
        .map((s) => sanitizeText(s, 300))
        .filter(Boolean);
    }
    if (Array.isArray(body.certifications)) {
      p.certifications = body.certifications
        .map((s) => sanitizeText(s, 140))
        .filter(Boolean);
    }
    if (Array.isArray(body.ingredients)) {
      p.ingredients = body.ingredients
        .map((item, idx): IngredientItem | null => {
          if (!item || typeof item !== "object") return null;
          const r = item as Record<string, unknown>;
          const name = sanitizeText(r.name, 120);
          if (!name) return null;
          return {
            id: sanitizeText(r.id, 60) || `ing-${idx + 1}`,
            name,
            detail: sanitizeText(r.detail, 300),
            percentage: sanitizeText(r.percentage, 30) || undefined,
          };
        })
        .filter((x): x is IngredientItem => x !== null);
    }
    if (Array.isArray(body.nutritionFacts)) {
      p.nutritionFacts = body.nutritionFacts
        .map((item, idx): NutritionRow | null => {
          if (!item || typeof item !== "object") return null;
          const r = item as Record<string, unknown>;
          const nutrient = sanitizeText(r.nutrient, 120);
          if (!nutrient) return null;
          return {
            id: sanitizeText(r.id, 60) || `nut-${idx + 1}`,
            nutrient,
            per100g: sanitizeText(r.per100g, 40) || undefined,
            perServing: sanitizeText(r.perServing, 40) || undefined,
          };
        })
        .filter((x): x is NutritionRow => x !== null);
    }
    if (Array.isArray(body.highlights)) {
      const allowedIcons = new Set(["grain", "home", "clock", "heart", "leaf", "shield"]);
      p.highlights = body.highlights
        .map((item, idx): ProductHighlight | null => {
          if (!item || typeof item !== "object") return null;
          const r = item as Record<string, unknown>;
          const title = sanitizeText(r.title, 100);
          if (!title) return null;
          const iconRaw = sanitizeText(r.iconKey, 20);
          return {
            id: sanitizeText(r.id, 60) || `hl-${idx + 1}`,
            title,
            description: sanitizeText(r.description, 260),
            iconKey: (allowedIcons.has(iconRaw) ? iconRaw : "grain") as ProductHighlight["iconKey"],
            isVerified: Boolean(r.isVerified),
          };
        })
        .filter((x): x is ProductHighlight => x !== null);
    }
    if (Array.isArray(body.images)) {
      p.images = body.images
        .map((item, idx): ProductImage | null => {
          if (!item || typeof item !== "object") return null;
          const r = item as Record<string, unknown>;
          const url = sanitizeSafeUrl(r.url);
          if (!url) return null;
          return {
            id: sanitizeText(r.id, 60) || `img-${idx + 1}`,
            url,
            alt: sanitizeText(r.alt, 200) || p.name,
            caption: sanitizeText(r.caption, 180) || undefined,
            sortOrder: idx,
            isPrimary: Boolean(r.isPrimary),
          };
        })
        .filter((x): x is ProductImage => x !== null);
    }
    if (Array.isArray(body.variants) && body.variants.length > 0) {
      p.variants = body.variants
        .map((item, idx): ProductVariant | null => {
          if (!item || typeof item !== "object") return null;
          const r = item as Record<string, unknown>;
          const label = sanitizeText(r.label, 120);
          if (!label) return null;
          return {
            id: sanitizeText(r.id, 60) || `var-${idx + 1}`,
            sku: sanitizeText(r.sku, 60) || `MM-VAR-${idx + 1}`,
            label,
            weightGrams: cleanNullableNumber(r.weightGrams, 1, 25000),
            servingsApprox: cleanNullableNumber(r.servingsApprox, 1, 500),
            priceInr: cleanNullableNumber(r.priceInr, 1, 100000),
            compareAtInr: cleanNullableNumber(r.compareAtInr, 1, 100000),
            stockQty: Math.max(0, Math.floor(Number(r.stockQty) || 0)),
            isAvailable: Boolean(r.isAvailable),
            isDefault: Boolean(r.isDefault),
            sortOrder: idx,
          };
        })
        .filter((x): x is ProductVariant => x !== null);
    }

    p.updatedAt = new Date().toISOString();
    return p;
  });

  return NextResponse.json({ ok: true, product: updated });
}
