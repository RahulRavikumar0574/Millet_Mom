import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { mutateDb, readDb } from "@/lib/db/store";
import { sanitizeText } from "@/lib/security";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_ORDER_STATUSES = new Set<OrderStatus>([
  "awaiting_payment",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
]);

const ALLOWED_PAYMENT_STATUSES = new Set<PaymentStatus>([
  "pending",
  "paid",
  "failed",
  "cancelled",
  "refunded",
]);

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const db = await readDb();
  return NextResponse.json({ orders: db.orders, payments: db.payments });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(["super_admin", "operations"]);
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const orderId = sanitizeText(body.id, 80);
  if (!orderId) {
    return NextResponse.json({ error: "Order id is required." }, { status: 400 });
  }

  const updated = await mutateDb((db) => {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return null;
    if (
      typeof body.orderStatus === "string" &&
      ALLOWED_ORDER_STATUSES.has(body.orderStatus as OrderStatus)
    ) {
      order.orderStatus = body.orderStatus as OrderStatus;
    }
    if (
      typeof body.paymentStatus === "string" &&
      ALLOWED_PAYMENT_STATUSES.has(body.paymentStatus as PaymentStatus)
    ) {
      order.paymentStatus = body.paymentStatus as PaymentStatus;
    }
    if (typeof body.notes === "string") {
      order.notes = sanitizeText(body.notes, 500);
    }
    order.updatedAt = new Date().toISOString();
    return order;
  });

  if (!updated) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, order: updated });
}
