import { NextResponse } from "next/server";
import { mutateDb } from "@/lib/db/store";
import { sanitizeText } from "@/lib/security";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const orderNumber = sanitizeText(body.orderNumber, 60);
  const statusRaw = body.status === "cancelled" ? "cancelled" : "failed";
  const reason = sanitizeText(body.reason, 300) || `Payment ${statusRaw} by user or bank.`;

  if (!orderNumber) {
    return NextResponse.json({ error: "Missing order reference." }, { status: 400 });
  }

  await mutateDb((db) => {
    const order = db.orders.find((o) => o.orderNumber === orderNumber);
    if (!order || order.paymentStatus === "paid") return;
    const now = new Date().toISOString();
    order.paymentStatus = statusRaw;
    if (statusRaw === "cancelled") {
      order.orderStatus = "cancelled";
    }
    order.updatedAt = now;
    const payment = db.payments.find((p) => p.orderId === order.id);
    if (payment) {
      payment.status = statusRaw;
      payment.failureReason = reason;
      payment.updatedAt = now;
    }
  });

  return NextResponse.json({ ok: true, paymentStatus: statusRaw });
}
