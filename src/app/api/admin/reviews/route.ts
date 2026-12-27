import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { mutateDb, readDb } from "@/lib/db/store";
import { sanitizeSafeUrl, sanitizeText } from "@/lib/security";
import type { ReviewItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const db = await readDb();
  return NextResponse.json({ reviews: db.reviews });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const customerName = sanitizeText(body.customerName, 120);
  const title = sanitizeText(body.title, 160);
  const text = sanitizeText(body.body, 1500);
  if (!customerName || !text) {
    return NextResponse.json(
      { error: "Customer name and review text are required." },
      { status: 400 }
    );
  }

  const review = await mutateDb((db) => {
    const item: ReviewItem = {
      id: crypto.randomUUID(),
      customerName,
      location: sanitizeText(body.location, 100),
      rating: Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5))),
      title: title || "Customer review",
      body: text,
      photoUrl: sanitizeSafeUrl(body.photoUrl) || undefined,
      photoConsented: Boolean(body.photoConsented),
      isVerified: Boolean(body.isVerified),
      isPublished: Boolean(body.isPublished),
      reviewDate: sanitizeText(body.reviewDate, 40) || new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(item);
    return item;
  });

  return NextResponse.json({ ok: true, review }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = sanitizeText(body.id, 80);
  const review = await mutateDb((db) => {
    const r = db.reviews.find((x) => x.id === id);
    if (!r) return null;
    if (typeof body.isVerified === "boolean") r.isVerified = body.isVerified;
    if (typeof body.isPublished === "boolean") r.isPublished = body.isPublished;
    if (typeof body.photoConsented === "boolean") r.photoConsented = body.photoConsented;
    if (typeof body.customerName === "string") r.customerName = sanitizeText(body.customerName, 120);
    if (typeof body.location === "string") r.location = sanitizeText(body.location, 100);
    if (typeof body.title === "string") r.title = sanitizeText(body.title, 160);
    if (typeof body.body === "string") r.body = sanitizeText(body.body, 1500);
    if (body.rating !== undefined) {
      r.rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));
    }
    return r;
  });

  if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });
  return NextResponse.json({ ok: true, review });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor"]);
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = sanitizeText(searchParams.get("id"), 80);
  await mutateDb((db) => {
    db.reviews = db.reviews.filter((r) => r.id !== id);
  });
  return NextResponse.json({ ok: true });
}
