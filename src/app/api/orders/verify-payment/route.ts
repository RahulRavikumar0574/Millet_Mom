import { NextResponse } from "next/server";
import { getRazorpayConfig, mutateDb } from "@/lib/db/store";
import { sanitizeText, verifyRazorpaySignature } from "@/lib/security";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const orderNumber = sanitizeText(body.orderNumber, 60);
  const razorpayOrderId = sanitizeText(body.razorpay_order_id, 120);
  const razorpayPaymentId = sanitizeText(body.razorpay_payment_id, 120);
  const razorpaySignature = sanitizeText(body.razorpay_signature, 256);

  if (!orderNumber || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return NextResponse.json(
      { error: "Incomplete payment verification details." },
      { status: 400 }
    );
  }

  const razorpay = getRazorpayConfig();
  if (!razorpay.configured) {
    return NextResponse.json(
      { error: "Payment gateway is not configured on the server." },
      { status: 503 }
    );
  }

  const result = await mutateDb((db) => {
    const order = db.orders.find(
      (o) => o.orderNumber === orderNumber && o.razorpayOrderId === razorpayOrderId
    );
    if (!order) {
      return { status: 404 as const, error: "Order not found." };
    }

    // Prevent duplicate processing
    if (order.paymentStatus === "paid") {
      return {
        status: 200 as const,
        alreadyVerified: true,
        orderNumber: order.orderNumber,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        totalInr: order.totalInr,
      };
    }

    // Prevent reusing the same payment ID on another order
    const reused = db.payments.find(
      (p) => p.providerPaymentId === razorpayPaymentId && p.orderId !== order.id
    );
    if (reused) {
      return {
        status: 409 as const,
        error: "This payment reference has already been processed.",
      };
    }

    const valid = verifyRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      secret: razorpay.keySecret,
    });

    const now = new Date().toISOString();
    const payment = db.payments.find((p) => p.providerOrderId === razorpayOrderId);

    if (!valid) {
      order.paymentStatus = "failed";
      order.orderStatus = "awaiting_payment";
      order.updatedAt = now;
      if (payment) {
        payment.status = "failed";
        payment.signatureVerified = false;
        payment.failureReason = "Signature verification failed.";
        payment.updatedAt = now;
      }
      return {
        status: 400 as const,
        error: "Payment signature verification failed. Order was not marked paid.",
      };
    }

    order.paymentStatus = "paid";
    order.orderStatus = "confirmed";
    order.razorpayPaymentId = razorpayPaymentId;
    order.updatedAt = now;

    if (payment) {
      payment.providerPaymentId = razorpayPaymentId;
      payment.status = "captured";
      payment.signatureVerified = true;
      payment.updatedAt = now;
    }

    // Decrement variant stock safely
    for (const item of order.items) {
      const variant = db.product.variants.find((v) => v.id === item.variantId);
      if (variant) {
        variant.stockQty = Math.max(0, variant.stockQty - item.quantity);
      }
    }

    return {
      status: 200 as const,
      alreadyVerified: false,
      orderNumber: order.orderNumber,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      totalInr: order.totalInr,
    };
  });

  if (result.status !== 200) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    ok: true,
    alreadyVerified: result.alreadyVerified,
    orderNumber: result.orderNumber,
    paymentStatus: result.paymentStatus,
    orderStatus: result.orderStatus,
    totalInr: result.totalInr,
  });
}
