import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { mutateDb } from "@/lib/db/store";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { validateContactForm } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`contact:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many submissions. Please try again in ${limit.retryAfterSeconds} seconds.`,
      },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = validateContactForm(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const enquiry = await mutateDb((db) => {
    const entry = {
      id: crypto.randomUUID(),
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      category: parsed.data.category,
      message: parsed.data.message,
      status: "new" as const,
      createdAt: now,
      updatedAt: now,
    };
    db.enquiries.unshift(entry);
    return entry;
  });

  return NextResponse.json(
    {
      ok: true,
      id: enquiry.id,
      message: "Thank you for contacting Millet Mom. Your enquiry has been received.",
    },
    { status: 201 }
  );
}
