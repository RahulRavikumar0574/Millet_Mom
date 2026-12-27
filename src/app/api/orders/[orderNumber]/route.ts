import { NextResponse } from "next/server";
import { readDb } from "@/lib/db/store";
import { sanitizeText } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber: raw } = await context.params;
  const orderNumber = sanitizeText(raw, 60);
  if (!orderNumber) {
    return NextResponse.json({ error: "Invalid order reference." }, { status: 400 });
  }

  const db = await readDb();
  const order = db.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // Return strictly non-PII summary for the confirmation screen
  return NextResponse.json(
    {
      orderNumber: order.orderNumber,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      currency: order.currency,
      subtotalInr: order.subtotalInr,
      shippingInr: order.shippingInr,
      totalInr: order.totalInr,
      city: order.address.city,
      state: order.address.state,
      items: order.items.map((i) => ({
        productName: i.productName,
        variantLabel: i.variantLabel,
        quantity: i.quantity,
        unitPriceInr: i.unitPriceInr,
        lineTotalInr: i.lineTotalInr,
      })),
      createdAt: order.createdAt,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
