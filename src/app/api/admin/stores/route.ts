import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { mutateDb, readDb } from "@/lib/db/store";
import { sanitizeSafeUrl, sanitizeText } from "@/lib/security";
import type { RetailStore } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const db = await readDb();
  return NextResponse.json({ stores: db.stores });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor", "operations"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const name = sanitizeText(body.name, 140);
  const addressLine = sanitizeText(body.addressLine, 300);
  const city = sanitizeText(body.city, 100);
  const state = sanitizeText(body.state, 100);
  const pinCode = sanitizeText(body.pinCode, 10);

  if (!name || !addressLine || !city || !state || !pinCode) {
    return NextResponse.json(
      { error: "Store name, address, city, state, and PIN code are required." },
      { status: 400 }
    );
  }

  const store = await mutateDb((db) => {
    const item: RetailStore = {
      id: crypto.randomUUID(),
      name,
      addressLine,
      area: sanitizeText(body.area, 120) || undefined,
      city,
      state,
      pinCode,
      phone: sanitizeText(body.phone, 24) || undefined,
      hours: sanitizeText(body.hours, 120) || undefined,
      googleMapsUrl: sanitizeSafeUrl(body.googleMapsUrl) || undefined,
      isVerified: Boolean(body.isVerified),
      isActive: body.isActive !== false,
      createdAt: new Date().toISOString(),
    };
    db.stores.unshift(item);
    return item;
  });

  return NextResponse.json({ ok: true, store }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor", "operations"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = sanitizeText(body.id, 80);
  const store = await mutateDb((db) => {
    const s = db.stores.find((x) => x.id === id);
    if (!s) return null;
    if (typeof body.isVerified === "boolean") s.isVerified = body.isVerified;
    if (typeof body.isActive === "boolean") s.isActive = body.isActive;
    if (typeof body.name === "string") s.name = sanitizeText(body.name, 140);
    if (typeof body.addressLine === "string") s.addressLine = sanitizeText(body.addressLine, 300);
    if (typeof body.city === "string") s.city = sanitizeText(body.city, 100);
    if (typeof body.state === "string") s.state = sanitizeText(body.state, 100);
    if (typeof body.pinCode === "string") s.pinCode = sanitizeText(body.pinCode, 10);
    if (typeof body.phone === "string") s.phone = sanitizeText(body.phone, 24) || undefined;
    if (typeof body.hours === "string") s.hours = sanitizeText(body.hours, 120) || undefined;
    if (typeof body.googleMapsUrl === "string") {
      s.googleMapsUrl = sanitizeSafeUrl(body.googleMapsUrl) || undefined;
    }
    return s;
  });

  if (!store) return NextResponse.json({ error: "Store not found." }, { status: 404 });
  return NextResponse.json({ ok: true, store });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor", "operations"]);
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = sanitizeText(searchParams.get("id"), 80);
  await mutateDb((db) => {
    db.stores = db.stores.filter((s) => s.id !== id);
  });
  return NextResponse.json({ ok: true });
}
