import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { mutateDb } from "@/lib/db/store";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { validateNewsletterForm } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`newsletter:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please try again in ${limit.retryAfterSeconds} seconds.`,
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

  const parsed = validateNewsletterForm(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const result = await mutateDb((db) => {
    const existing = db.subscribers.find(
      (s) => s.email.toLowerCase() === parsed.data.email
    );
    if (existing) {
      if (existing.status === "unsubscribed") {
        existing.status = "active";
        existing.consentGiven = true;
        return { alreadySubscribed: false, reactivated: true };
      }
      return { alreadySubscribed: true, reactivated: false };
    }
    db.subscribers.unshift({
      id: crypto.randomUUID(),
      email: parsed.data.email,
      consentGiven: parsed.data.consentGiven,
      source: parsed.data.source,
      status: "active",
      createdAt: new Date().toISOString(),
    });
    return { alreadySubscribed: false, reactivated: false };
  });

  return NextResponse.json(
    {
      ok: true,
      alreadySubscribed: result.alreadySubscribed,
      message: result.alreadySubscribed
        ? "This email is already subscribed to Millet Mom updates."
        : "Welcome to Millet Mom! You're subscribed for recipes and updates.",
    },
    { status: result.alreadySubscribed ? 200 : 201 }
  );
}
