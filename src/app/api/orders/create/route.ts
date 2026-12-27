import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { calculateShipping, getRazorpayConfig, mutateDb, readDb } from "@/lib/db/store";
import { checkRateLimit, generateOrderNumber, getClientIp } from "@/lib/security";
import { validateCheckoutInput } from "@/lib/validation";
import type { OrderItem, OrderRecord, PaymentMethod } from "@/lib/types";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`order:${ip}`, 15, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many order attempts. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = validateCheckoutInput(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, fieldErrors: parsed.fieldErrors },
      { status: 400 }
    );
  }

  const paymentMethod: PaymentMethod =
    body.paymentMethod === "razorpay" ? "razorpay" : "whatsapp_enquiry";

  const dbSnapshot = await readDb();

  // Check idempotency key to prevent duplicate order creation
  if (parsed.data.idempotencyKey) {
    const existing = dbSnapshot.orders.find(
      (o) => o.idempotencyKey === parsed.data.idempotencyKey
    );
    if (existing) {
      const razorpay = getRazorpayConfig();
      return NextResponse.json({
        ok: true,
        duplicatePrevented: true,
        order: {
          orderNumber: existing.orderNumber,
          subtotalInr: existing.subtotalInr,
          shippingInr: existing.shippingInr,
          totalInr: existing.totalInr,
          paymentStatus: existing.paymentStatus,
          orderStatus: existing.orderStatus,
          paymentMethod: existing.paymentMethod,
          razorpayOrderId: existing.razorpayOrderId,
          keyId: razorpay.configured ? razorpay.keyId : undefined,
          mode: razorpay.mode,
        },
      });
    }
  }

  if (!dbSnapshot.product.isAvailable) {
    return NextResponse.json(
      { error: "This product is currently unavailable for ordering." },
      { status: 409 }
    );
  }

  const orderItems: OrderItem[] = [];
  let hasUnverifiedPrice = false;

  for (const requested of parsed.data.items) {
    const variant = dbSnapshot.product.variants.find((v) => v.id === requested.variantId);
    if (!variant || !variant.isAvailable) {
      return NextResponse.json(
        { error: "One of the selected pack variants is currently unavailable." },
        { status: 400 }
      );
    }
    if (variant.stockQty < requested.quantity) {
      return NextResponse.json(
        {
          error: `Only ${variant.stockQty} pack(s) of "${variant.label}" currently in stock.`,
        },
        { status: 409 }
      );
    }
    if (
      !dbSnapshot.product.isPriceVerified ||
      variant.priceInr === null ||
      variant.priceInr <= 0
    ) {
      hasUnverifiedPrice = true;
    }
    const unitPrice = variant.priceInr ?? 0;
    orderItems.push({
      productId: dbSnapshot.product.id,
      variantId: variant.id,
      productName: dbSnapshot.product.name,
      variantLabel: variant.label,
      unitPriceInr: unitPrice,
      quantity: requested.quantity,
      lineTotalInr: Math.round(unitPrice * requested.quantity * 100) / 100,
    });
  }

  if (paymentMethod === "razorpay") {
    if (hasUnverifiedPrice) {
      return NextResponse.json(
        {
          error:
            "Online Razorpay checkout is waiting for verified product pricing to be configured in the Admin Dashboard. Please use WhatsApp ordering in the meantime.",
          code: "PRICE_NOT_VERIFIED",
        },
        { status: 409 }
      );
    }

    const razorpay = getRazorpayConfig();
    if (!razorpay.configured) {
      return NextResponse.json(
        {
          error:
            "Razorpay credentials are not configured on this environment yet. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET (test or live keys) in environment variables to enable online payment.",
          code: "RAZORPAY_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const subtotalInr =
      Math.round(orderItems.reduce((s, i) => s + i.lineTotalInr, 0) * 100) / 100;
    const shippingInr = calculateShipping(
      subtotalInr,
      dbSnapshot.settings.shippingFlatFeeInr,
      dbSnapshot.settings.freeShippingAboveInr
    );
    const totalInr = Math.round((subtotalInr + shippingInr) * 100) / 100;
    const amountPaise = Math.round(totalInr * 100);
    const orderNumber = generateOrderNumber();

    // Create official Razorpay order server-side
    let razorpayOrderId = "";
    try {
      const auth = Buffer.from(`${razorpay.keyId}:${razorpay.keySecret}`).toString(
        "base64"
      );
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: orderNumber,
          notes: {
            brand: "Millet Mom",
            orderNumber,
          },
        }),
      });

      const rzpJson = (await rzpRes.json()) as {
        id?: string;
        error?: { description?: string };
      };
      if (!rzpRes.ok || !rzpJson.id) {
        return NextResponse.json(
          {
            error:
              rzpJson.error?.description ||
              "Unable to initialise payment with Razorpay. Please try again or order via WhatsApp.",
            code: "RAZORPAY_ORDER_FAILED",
          },
          { status: 502 }
        );
      }
      razorpayOrderId = rzpJson.id;
    } catch {
      return NextResponse.json(
        {
          error:
            "Unable to reach Razorpay payment gateway right now. Please try again or order via WhatsApp.",
          code: "RAZORPAY_NETWORK_ERROR",
        },
        { status: 502 }
      );
    }

    const now = new Date().toISOString();
    const orderRecord: OrderRecord = {
      id: crypto.randomUUID(),
      orderNumber,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      customerPhone: parsed.data.customerPhone,
      address: parsed.data.address,
      items: orderItems,
      subtotalInr,
      shippingInr,
      totalInr,
      currency: "INR",
      paymentMethod: "razorpay",
      paymentStatus: "pending",
      orderStatus: "awaiting_payment",
      razorpayOrderId,
      notes: parsed.data.notes || undefined,
      idempotencyKey: parsed.data.idempotencyKey,
      createdAt: now,
      updatedAt: now,
    };

    await mutateDb((db) => {
      db.orders.unshift(orderRecord);
      db.payments.unshift({
        id: crypto.randomUUID(),
        orderId: orderRecord.id,
        provider: "razorpay",
        providerOrderId: razorpayOrderId,
        amountPaise,
        currency: "INR",
        status: "created",
        signatureVerified: false,
        createdAt: now,
        updatedAt: now,
      });
    });

    return NextResponse.json(
      {
        ok: true,
        order: {
          orderNumber,
          subtotalInr,
          shippingInr,
          totalInr,
          amountPaise,
          currency: "INR",
          paymentMethod: "razorpay",
          paymentStatus: "pending",
          orderStatus: "awaiting_payment",
          razorpayOrderId,
          keyId: razorpay.keyId,
          mode: razorpay.mode,
        },
      },
      { status: 201 }
    );
  }

  // WhatsApp order enquiry (honest pending status — never marked as paid)
  const subtotalInr = hasUnverifiedPrice
    ? 0
    : Math.round(orderItems.reduce((s, i) => s + i.lineTotalInr, 0) * 100) / 100;
  const shippingInr = hasUnverifiedPrice
    ? 0
    : calculateShipping(
        subtotalInr,
        dbSnapshot.settings.shippingFlatFeeInr,
        dbSnapshot.settings.freeShippingAboveInr
      );
  const totalInr = Math.round((subtotalInr + shippingInr) * 100) / 100;
  const orderNumber = generateOrderNumber();
  const now = new Date().toISOString();

  const orderRecord: OrderRecord = {
    id: crypto.randomUUID(),
    orderNumber,
    customerName: parsed.data.customerName,
    customerEmail: parsed.data.customerEmail,
    customerPhone: parsed.data.customerPhone,
    address: parsed.data.address,
    items: orderItems,
    subtotalInr,
    shippingInr,
    totalInr,
    currency: "INR",
    paymentMethod: "whatsapp_enquiry",
    paymentStatus: "pending",
    orderStatus: "awaiting_payment",
    notes: parsed.data.notes || undefined,
    idempotencyKey: parsed.data.idempotencyKey,
    createdAt: now,
    updatedAt: now,
  };

  await mutateDb((db) => {
    db.orders.unshift(orderRecord);
  });

  return NextResponse.json(
    {
      ok: true,
      order: {
        orderNumber,
        subtotalInr,
        shippingInr,
        totalInr,
        hasUnverifiedPrice,
        paymentMethod: "whatsapp_enquiry",
        paymentStatus: "pending",
        orderStatus: "awaiting_payment",
      },
    },
    { status: 201 }
  );
}
