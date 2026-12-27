import { formatInr } from "@/lib/format";

export function normalizeWhatsAppDigits(raw: string | undefined | null): string {
  return (raw || "").replace(/\D/g, "");
}

export function buildWhatsAppUrl(
  whatsappNumber: string | undefined | null,
  message: string
): string | null {
  const digits = normalizeWhatsAppDigits(whatsappNumber);
  if (digits.length < 10) return null;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildProductWhatsAppMessage(params: {
  productName: string;
  variantLabel: string;
  quantity: number;
  unitPriceInr?: number | null;
  isReorder?: boolean;
}): string {
  const action = params.isReorder ? "reorder" : "order / enquire about";
  const priceLine =
    typeof params.unitPriceInr === "number" && params.unitPriceInr > 0
      ? `\nEstimated Total: ${formatInr(params.unitPriceInr * params.quantity)}`
      : `\nPlease share current pricing and availability.`;

  return `Hello Millet Mom! I would like to ${action}:\n• Product: ${params.productName}\n• Pack: ${params.variantLabel}\n• Quantity: ${params.quantity}${priceLine}`;
}

export function buildCartWhatsAppMessage(params: {
  items: Array<{
    productName: string;
    variantLabel: string;
    quantity: number;
    unitPriceInr: number | null;
  }>;
  subtotalInr: number | null;
  shippingInr?: number;
  city?: string;
  pinCode?: string;
}): string {
  const lines = params.items.map(
    (item) =>
      `• ${item.quantity}x ${item.productName} (${item.variantLabel})${
        item.unitPriceInr !== null ? ` — ${formatInr(item.unitPriceInr * item.quantity)}` : ""
      }`
  );
  const totalPart =
    params.subtotalInr !== null
      ? `\nSubtotal: ${formatInr(params.subtotalInr)}${
          params.shippingInr ? `\nShipping: ${formatInr(params.shippingInr)}` : ""
        }`
      : `\nPlease confirm current pricing, shipping charges, and availability.`;
  const locationPart =
    params.city || params.pinCode
      ? `\nDelivery Location: ${[params.city, params.pinCode].filter(Boolean).join(", ")}`
      : "";

  return `Hello Millet Mom! I would like to order:\n${lines.join("\n")}${totalPart}${locationPart}`;
}
