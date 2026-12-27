import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { mutateDb, readDb } from "@/lib/db/store";
import { sanitizeText } from "@/lib/security";
import type { EnquiryStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = new Set<EnquiryStatus>([
  "new",
  "in_progress",
  "resolved",
  "archived",
]);

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const db = await readDb();
  return NextResponse.json({ enquiries: db.enquiries });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(["super_admin", "operations"]);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = sanitizeText(body.id, 80);
  const updated = await mutateDb((db) => {
    const e = db.enquiries.find((x) => x.id === id);
    if (!e) return null;
    if (
      typeof body.status === "string" &&
      ALLOWED_STATUSES.has(body.status as EnquiryStatus)
    ) {
      e.status = body.status as EnquiryStatus;
    }
    if (typeof body.adminNote === "string") {
      e.adminNote = sanitizeText(body.adminNote, 1000);
    }
    e.updatedAt = new Date().toISOString();
    return e;
  });

  if (!updated) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  return NextResponse.json({ ok: true, enquiry: updated });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(["super_admin"]);
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = sanitizeText(searchParams.get("id"), 80);
  await mutateDb((db) => {
    db.enquiries = db.enquiries.filter((e) => e.id !== id);
  });
  return NextResponse.json({ ok: true });
}
