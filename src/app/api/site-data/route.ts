import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicSiteData();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load store data." },
      { status: 500 }
    );
  }
}
