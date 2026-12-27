"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { StatusNotice } from "@/components/ui/Feedback";
import {
  AlertIcon,
  CheckIcon,
  ClockIcon,
  SpinnerIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import { useSiteData } from "@/context/SiteDataContext";
import { formatDate, formatInr } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

interface OrderSummaryResponse {
  orderNumber: string;
  paymentMethod: "razorpay" | "whatsapp_enquiry";
  paymentStatus: "pending" | "paid" | "failed" | "cancelled" | "refunded";
  orderStatus: string;
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  city: string;
  state: string;
  items: Array<{
    productName: string;
    variantLabel: string;
    quantity: number;
    unitPriceInr: number;
    lineTotalInr: number;
  }>;
  createdAt: string;
}

export default function OrderConfirmationPage() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = params?.orderNumber || "";
  const { settings } = useSiteData();
  const [order, setOrder] = useState<OrderSummaryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) return;
    fetch(`/api/orders/${encodeURIComponent(orderNumber)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Order not found");
        return (await res.json()) as OrderSummaryResponse;
      })
      .then((data) => {
        setOrder(data);
        // Track GA4 purchase ONLY when payment is truly verified as paid!
        if (data.paymentStatus === "paid") {
          trackEvent("purchase", {
            transaction_id: data.orderNumber,
            currency: "INR",
            value: data.totalInr,
            shipping: data.shippingInr,
            items: data.items.map((i) => ({
              item_name: i.productName,
              item_variant: i.variantLabel,
              quantity: i.quantity,
              price: i.unitPriceInr,
            })),
          });
        }
      })
      .catch(() => setError("We could not locate that order reference."))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello Millet Mom! Following up on order reference ${orderNumber}.`
  );

  if (loading) {
    return (
      <div className="container-brand py-20 flex flex-col items-center gap-3 text-matte-50/75">
        <SpinnerIcon size={28} />
        <p className="text-sm">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container-brand py-16 max-w-lg text-center space-y-4">
        <StatusNotice tone="error">{error || "Order not found."}</StatusNotice>
        <Button href="/">Return Home</Button>
      </div>
    );
  }

  const isPaid = order.paymentStatus === "paid";
  const isFailed =
    order.paymentStatus === "failed" || order.paymentStatus === "cancelled";

  return (
    <div className="container-brand py-10 sm:py-16 max-w-2xl">
      <div className="card-surface p-6 sm:p-10 space-y-6">
        <div className="text-center space-y-3">
          <span
            className={`w-14 h-14 rounded-full inline-flex items-center justify-center ${
              isPaid
                ? "bg-emerald-100 text-emerald-700"
                : isFailed
                  ? "bg-red-100 text-red-700"
                  : "bg-millet-100 text-millet-700"
            }`}
          >
            {isPaid ? (
              <CheckIcon size={28} />
            ) : isFailed ? (
              <AlertIcon size={26} />
            ) : (
              <ClockIcon size={26} />
            )}
          </span>

          <p className="eyebrow">
            Order Reference: <span className="font-semibold">{order.orderNumber}</span>
          </p>

          <h1 className="heading-section text-matte-100">
            {isPaid
              ? "Thank you — your order is confirmed!"
              : isFailed
                ? "Payment was not completed"
                : "Order request received — awaiting confirmation"}
          </h1>

          <p className="text-sm text-matte-50/75 max-w-md mx-auto leading-relaxed">
            {isPaid
              ? "Your payment has been verified securely on our server. We will prepare your Millet Mom order for dispatch shortly."
              : isFailed
                ? "Your payment failed or was cancelled, so this order has NOT been marked as paid. You may retry checkout or contact support."
                : "Your order request has been saved with status 'Awaiting payment/confirmation'. Please complete confirmation via WhatsApp or contact our team."}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center text-xs">
          <div className="rounded-xl bg-cream-100 border border-sand-200 p-3">
            <p className="text-matte-50/60 uppercase tracking-wider">Payment Status</p>
            <p className="font-semibold text-sm text-matte-100 capitalize mt-1">
              {order.paymentStatus}
            </p>
          </div>
          <div className="rounded-xl bg-cream-100 border border-sand-200 p-3">
            <p className="text-matte-50/60 uppercase tracking-wider">Order Status</p>
            <p className="font-semibold text-sm text-matte-100 capitalize mt-1">
              {order.orderStatus.replace(/_/g, " ")}
            </p>
          </div>
          <div className="rounded-xl bg-cream-100 border border-sand-200 p-3 col-span-2 sm:col-span-1">
            <p className="text-matte-50/60 uppercase tracking-wider">Date</p>
            <p className="font-semibold text-sm text-matte-100 mt-1">
              {formatDate(order.createdAt)}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-sand-200">
          <h2 className="font-serif text-2xl text-matte-100 mb-3">Order summary</h2>
          <ul className="divide-y divide-sand-200 text-sm">
            {order.items.map((item, idx) => (
              <li key={idx} className="py-2.5 flex justify-between gap-4">
                <span>
                  <strong>{item.quantity}×</strong> {item.productName}{" "}
                  <span className="text-matte-50/65">({item.variantLabel})</span>
                </span>
                <span className="tabular-nums font-medium">
                  {item.unitPriceInr > 0
                    ? formatInr(item.lineTotalInr)
                    : "TBC"}
                </span>
              </li>
            ))}
          </ul>
          {order.totalInr > 0 && (
            <div className="mt-3 pt-3 border-t border-sand-200 space-y-1.5 text-sm">
              <div className="flex justify-between text-matte-50/75">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatInr(order.subtotalInr)}</span>
              </div>
              <div className="flex justify-between text-matte-50/75">
                <span>Shipping</span>
                <span className="tabular-nums">{formatInr(order.shippingInr)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base text-matte-100 pt-1">
                <span>Total</span>
                <span className="tabular-nums">{formatInr(order.totalInr)}</span>
              </div>
            </div>
          )}
          <p className="mt-3 text-xs text-matte-50/65">
            Delivery destination: {order.city}, {order.state}
          </p>
        </div>

        <div className="pt-4 border-t border-sand-200 flex flex-wrap justify-center gap-3">
          {isFailed && (
            <Button href="/checkout" size="md">
              Retry Checkout
            </Button>
          )}
          {waUrl && (
            <Button href={waUrl} external variant="whatsapp" size="md">
              <WhatsAppIcon size={16} />
              Contact Support on WhatsApp
            </Button>
          )}
          <Button href="/contact?category=Order+Support" variant="outline" size="md">
            Contact Support
          </Button>
          <Button href="/" variant="ghost" size="md">
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
