import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { mutateDb, readDb } from "@/lib/db/store";
import { sanitizeSafeUrl, sanitizeText } from "@/lib/security";
import { cleanNullableNumber } from "@/lib/validation";
import type { InstagramPost } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const db = await readDb();
  return NextResponse.json({ settings: db.settings });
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
    const s = db.settings;
    if (typeof body.announcementEnabled === "boolean") {
      s.announcementEnabled = body.announcementEnabled;
    }
    if (typeof body.announcementText === "string") {
      s.announcementText = sanitizeText(body.announcementText, 240);
    }
    if (typeof body.announcementLink === "string") {
      s.announcementLink = sanitizeSafeUrl(body.announcementLink) || "/product";
    }
    if (typeof body.whatsappNumber === "string") {
      s.whatsappNumber = body.whatsappNumber.replace(/\D/g, "").slice(0, 15);
    }
    if (typeof body.businessEmail === "string") {
      s.businessEmail = sanitizeText(body.businessEmail, 180);
    }
    if (typeof body.supportPhone === "string") {
      s.supportPhone = sanitizeText(body.supportPhone, 24);
    }
    if (typeof body.instagramHandle === "string") {
      s.instagramHandle = sanitizeText(body.instagramHandle, 80);
    }
    if (typeof body.instagramUrl === "string") {
      s.instagramUrl =
        sanitizeSafeUrl(body.instagramUrl) || "https://www.instagram.com/milletmom_/";
    }
    if (typeof body.responseTimePromise === "string") {
      s.responseTimePromise = sanitizeText(body.responseTimePromise, 240);
    }
    if (body.shippingFlatFeeInr !== undefined) {
      s.shippingFlatFeeInr = Math.max(0, Number(body.shippingFlatFeeInr) || 0);
    }
    if (body.freeShippingAboveInr !== undefined) {
      s.freeShippingAboveInr = cleanNullableNumber(body.freeShippingAboveInr, 0, 100000);
    }
    if (typeof body.shippingEstimateText === "string") {
      s.shippingEstimateText = sanitizeText(body.shippingEstimateText, 300);
    }
    if (typeof body.legalEntityName === "string") {
      s.legalEntityName = sanitizeText(body.legalEntityName, 200);
    }
    if (typeof body.registeredAddress === "string") {
      s.registeredAddress = sanitizeText(body.registeredAddress, 400);
    }
    if (typeof body.fssaiLicenseNumber === "string") {
      s.fssaiLicenseNumber = sanitizeText(body.fssaiLicenseNumber, 40);
    }
    if (typeof body.gstin === "string") s.gstin = sanitizeText(body.gstin, 30);
    if (typeof body.founderName === "string") s.founderName = sanitizeText(body.founderName, 120);
    if (typeof body.founderRole === "string") s.founderRole = sanitizeText(body.founderRole, 120);
    if (typeof body.founderStory === "string") s.founderStory = sanitizeText(body.founderStory, 2500);
    if (typeof body.founderPhotoUrl === "string") {
      s.founderPhotoUrl = sanitizeSafeUrl(body.founderPhotoUrl);
    }
    if (typeof body.heroHeadline === "string") {
      s.heroHeadline = sanitizeText(body.heroHeadline, 140);
    }
    if (typeof body.heroSubheadline === "string") {
      s.heroSubheadline = sanitizeText(body.heroSubheadline, 400);
    }
    if (typeof body.gaMeasurementId === "string") {
      s.gaMeasurementId = sanitizeText(body.gaMeasurementId, 40);
    }
    if (typeof body.metaPixelId === "string") {
      s.metaPixelId = sanitizeText(body.metaPixelId, 40);
    }
    if (Array.isArray(body.instagramPosts)) {
      s.instagramPosts = body.instagramPosts
        .map((item, idx): InstagramPost | null => {
          if (!item || typeof item !== "object") return null;
          const r = item as Record<string, unknown>;
          const imageUrl = sanitizeSafeUrl(r.imageUrl);
          if (!imageUrl) return null;
          return {
            id: sanitizeText(r.id, 60) || `ig-${idx + 1}`,
            imageUrl,
            alt: sanitizeText(r.alt, 200) || "Millet Mom Instagram post",
            caption: sanitizeText(r.caption, 280),
            postUrl: sanitizeSafeUrl(r.postUrl) || s.instagramUrl,
            isApproved: Boolean(r.isApproved),
          };
        })
        .filter((x): x is InstagramPost => x !== null);
    }

    s.updatedAt = new Date().toISOString();
    return s;
  });

  return NextResponse.json({ ok: true, settings: updated });
}
