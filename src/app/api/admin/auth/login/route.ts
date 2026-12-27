import { NextResponse } from "next/server";
import { mutateDb } from "@/lib/db/store";
import {
  ADMIN_SESSION_COOKIE,
  checkRateLimit,
  getAdminCookieOptions,
  getClientIp,
  sanitizeText,
  signSessionToken,
  verifyPassword,
} from "@/lib/security";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many login attempts. Please retry in ${limit.retryAfterSeconds} seconds.`,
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

  const email = sanitizeText(body.email, 180).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const outcome = await mutateDb((db) => {
    const user = db.adminUsers.find(
      (u) => u.email.toLowerCase() === email && u.isActive
    );
    if (!user) return { ok: false as const, noAdmins: db.adminUsers.length === 0 };
    if (!verifyPassword(password, user.passwordHash)) {
      return { ok: false as const, noAdmins: false };
    }
    user.lastLoginAt = new Date().toISOString();
    return {
      ok: true as const,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  });

  if (!outcome.ok) {
    return NextResponse.json(
      {
        error: outcome.noAdmins
          ? "No admin account is configured yet. Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables (or run initial setup)."
          : "Invalid email or password.",
      },
      { status: 401 }
    );
  }

  let token: string;
  try {
    token = signSessionToken(outcome.user);
  } catch {
    return NextResponse.json(
      {
        error:
          "ADMIN_SESSION_SECRET is missing on the server. Configure a 16+ character secret in environment variables.",
      },
      { status: 500 }
    );
  }

  const response = NextResponse.json({ ok: true, user: outcome.user });
  response.cookies.set(ADMIN_SESSION_COOKIE, token, getAdminCookieOptions());
  return response;
}
