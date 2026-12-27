import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { readDb } from "@/lib/db/store";
import { isSessionSecretConfigured } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  const db = await readDb();
  return NextResponse.json(
    {
      authenticated: Boolean(session),
      user: session
        ? {
            id: session.sub,
            email: session.email,
            name: session.name,
            role: session.role,
          }
        : null,
      hasAdminConfigured: db.adminUsers.length > 0,
      sessionSecretConfigured: isSessionSecretConfigured(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
