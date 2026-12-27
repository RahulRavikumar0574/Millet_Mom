import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { mutateDb, readDb } from "@/lib/db/store";
import { sanitizeText } from "@/lib/security";
import type { FaqItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_FAQ_CATS = new Set<FaqItem["category"]>([
  "Product",
  "Preparation",
  "Ordering",
  "Shipping & Returns",
  "Support",
]);

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const db = await readDb();
  return NextResponse.json({ faqs: db.faqs });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const question = sanitizeText(body.question, 240);
  const answer = sanitizeText(body.answer, 1200);
  if (!question || !answer) {
    return NextResponse.json({ error: "Question and answer are required." }, { status: 400 });
  }
  const catRaw = sanitizeText(body.category, 40) as FaqItem["category"];
  const faq = await mutateDb((db) => {
    const item: FaqItem = {
      id: crypto.randomUUID(),
      category: ALLOWED_FAQ_CATS.has(catRaw) ? catRaw : "Product",
      question,
      answer,
      sortOrder: db.faqs.length + 1,
      isPublished: body.isPublished !== false,
    };
    db.faqs.push(item);
    return item;
  });

  return NextResponse.json({ ok: true, faq }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = sanitizeText(body.id, 80);
  const faq = await mutateDb((db) => {
    const f = db.faqs.find((x) => x.id === id);
    if (!f) return null;
    if (typeof body.question === "string") f.question = sanitizeText(body.question, 240);
    if (typeof body.answer === "string") f.answer = sanitizeText(body.answer, 1200);
    if (typeof body.category === "string" && ALLOWED_FAQ_CATS.has(body.category as FaqItem["category"])) {
      f.category = body.category as FaqItem["category"];
    }
    if (typeof body.isPublished === "boolean") f.isPublished = body.isPublished;
    if (body.sortOrder !== undefined) f.sortOrder = Math.max(0, Number(body.sortOrder) || 0);
    return f;
  });

  if (!faq) return NextResponse.json({ error: "FAQ not found." }, { status: 404 });
  return NextResponse.json({ ok: true, faq });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(["super_admin", "editor"]);
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = sanitizeText(searchParams.get("id"), 80);
  await mutateDb((db) => {
    db.faqs = db.faqs.filter((f) => f.id !== id);
  });
  return NextResponse.json({ ok: true });
}
