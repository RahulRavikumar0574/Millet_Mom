import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { mutateDb, readDb } from "@/lib/db/store";
import { sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const db = await readDb();
  return NextResponse.json({ subscribers: db.subscribers });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(["super_admin"]);
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(request.url);
  const id = sanitizeText(searchParams.get("id"), 80);
  await mutateDb((db) => {
    db.subscribers = db.subscribers.filter((s) => s.id !== id);
  });
  return NextResponse.json({ ok: true });
}
