"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useSiteData } from "@/context/SiteDataContext";
import { useToast } from "@/context/ToastContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { StatusNotice } from "@/components/ui/Feedback";
import { LockIcon, ShoppingBagIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { INDIAN_STATES } from "@/lib/validation";
import { formatInr } from "@/lib/format";
import { buildCartWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (resp: Record<string, unknown>) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutClient() {
  const router = useRouter();
  const { settings, product, razorpayConfigured, razorpayMode } = useSiteData();
  const {
    items,
    subtotalInr,
    shippingInr,
    totalInr,
    hasUnverifiedPrice,
    clearCart,
  } = useCart();
  const { showToast } = useToast();

  const canUseRazorpay = razorpayConfigured && !hasUnverifiedPrice && product.isPriceVerified;
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "whatsapp_enquiry">(
    canUseRazorpay ? "razorpay" : "whatsapp_enquiry"
  );
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "Tamil Nadu",
    pinCode: "",
    notes: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (items.length > 0) {
      trackEvent("begin_checkout", {
        currency: "INR",
        value: totalInr ?? 0,
        items: items.map((i) => ({
          item_id: i.variantId,
          item_name: i.productName,
          quantity: i.quantity,
        })),
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (items.length === 0) {
    return (
      <div className="container-brand py-16 text-center max-w-lg">
        <span className="w-16 h-16 rounded-full bg-cream-200 text-millet-600 inline-flex items-center justify-center mb-5">
          <ShoppingBagIcon size={28} />
        </span>
        <h1 className="heading-section text-matte-100">Your cart is empty</h1>
        <p className="text-sm text-matte-50/75 mt-3">
          Add Millet Mom Health Mix Powder to your cart before proceeding to checkout.
        </p>
        <Button href="/product" size="lg" className="mt-6">
          Shop Health Mix Powder
        </Button>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setFieldErrors({});
    setLoading(true);

    const idempotencyKey =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;

    try {
      const createRes = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          paymentMethod,
          idempotencyKey,
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      const createData = (await createRes.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        order?: {
          orderNumber: string;
          amountPaise?: number;
          razorpayOrderId?: string;
          keyId?: string;
          paymentMethod: string;
          totalInr: number;
          hasUnverifiedPrice?: boolean;
        };
      };

      if (!createRes.ok || !createData.order) {
        setFieldErrors(createData.fieldErrors || {});
        setError(
          createData.error || "Please review your delivery details and try again."
        );
        setLoading(false);
        return;
      }

      const createdOrder = createData.order;

      // WhatsApp enquiry order path
      if (paymentMethod === "whatsapp_enquiry") {
        const waMessage = `${buildCartWhatsAppMessage({
          items,
          subtotalInr,
          shippingInr,
          city: form.city,
          pinCode: form.pinCode,
        })}\nOrder Reference: ${createdOrder.orderNumber}\nName: ${form.customerName}\nPhone: ${form.customerPhone}`;
        const waUrl = buildWhatsAppUrl(settings.whatsappNumber, waMessage);
        clearCart();
        if (waUrl) {
          trackEvent("whatsapp_click", { location: "checkout_enquiry" });
          window.open(waUrl, "_blank", "noopener,noreferrer");
        }
        router.push(`/order-confirmation/${createdOrder.orderNumber}`);
        return;
      }

      // Razorpay official Checkout flow
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay || !createdOrder.razorpayOrderId || !createdOrder.keyId) {
        setError("Unable to load Razorpay Checkout. Please try again or use WhatsApp.");
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: createdOrder.keyId,
        amount: createdOrder.amountPaise,
        currency: "INR",
        name: settings.brandName,
        description: `Order ${createdOrder.orderNumber}`,
        order_id: createdOrder.razorpayOrderId,
        prefill: {
          name: form.customerName,
          email: form.customerEmail,
          contact: form.customerPhone,
        },
        notes: {
          orderNumber: createdOrder.orderNumber,
        },
        theme: { color: "#2D4A3E" },
        handler: async (response: Record<string, unknown>) => {
          try {
            const verifyRes = await fetch("/api/orders/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderNumber: createdOrder.orderNumber,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = (await verifyRes.json()) as {
              ok?: boolean;
              error?: string;
            };
            if (!verifyRes.ok || !verifyData.ok) {
              setError(
                verifyData.error ||
                  "Payment verification failed. Please contact support with your order reference."
              );
              setLoading(false);
              return;
            }
            clearCart();
            showToast("Payment verified! Order confirmed.", "success");
            router.push(`/order-confirmation/${createdOrder.orderNumber}`);
          } catch {
            setError(
              "Could not verify payment right now. Do not retry payment until you check your order status."
            );
            setLoading(false);
          }
        },
        modal: {
          ondismiss: async () => {
            await fetch("/api/orders/payment-failed", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderNumber: createdOrder.orderNumber,
                status: "cancelled",
                reason: "Checkout window closed before completing payment.",
              }),
            }).catch(() => {});
            setError("Payment was cancelled. Your order was not charged or marked paid.");
            setLoading(false);
          },
        },
      });

      rzp.on("payment.failed", async (resp: Record<string, unknown>) => {
        const errObj = resp.error as { description?: string } | undefined;
        await fetch("/api/orders/payment-failed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderNumber: createdOrder.orderNumber,
            status: "failed",
            reason: errObj?.description || "Payment failed.",
          }),
        }).catch(() => {});
        setError(
          errObj?.description ||
            "Payment failed. No successful order was confirmed — please retry or use WhatsApp."
        );
        setLoading(false);
      });

      rzp.open();
    } catch {
      setError("Network error while placing order. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="container-brand py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Checkout" }]} />

      <div className="mb-8">
        <p className="eyebrow mb-2">Secure Checkout</p>
        <h1 className="heading-section text-matte-100">Complete your order</h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Delivery Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 card-surface p-6 sm:p-8 space-y-6"
          noValidate
        >
          <div>
            <h2 className="font-serif text-2xl font-medium text-matte-100 mb-4">
              Delivery details
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="chk-name" className="label-field">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="input-field"
                  autoComplete="name"
                />
                {fieldErrors.customerName && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-email" className="label-field">
                  Email Address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  className="input-field"
                  autoComplete="email"
                />
                {fieldErrors.customerEmail && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.customerEmail}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-phone" className="label-field">
                  Mobile Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  placeholder="10-digit Indian mobile"
                  className="input-field"
                  autoComplete="tel"
                />
                {fieldErrors.customerPhone && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.customerPhone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-line1" className="label-field">
                  Street Address *
                </label>
                <input
                  id="chk-line1"
                  required
                  value={form.addressLine1}
                  onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
                  placeholder="House/flat no., building, street name"
                  className="input-field"
                  autoComplete="address-line1"
                />
                {fieldErrors.line1 && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.line1}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="chk-line2" className="label-field">
                  Landmark / Apartment (Optional)
                </label>
                <input
                  id="chk-line2"
                  value={form.addressLine2}
                  onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
                  className="input-field"
                  autoComplete="address-line2"
                />
              </div>

              <div>
                <label htmlFor="chk-city" className="label-field">
                  City *
                </label>
                <input
                  id="chk-city"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="input-field"
                  autoComplete="address-level2"
                />
                {fieldErrors.city && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.city}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-state" className="label-field">
                  State *
                </label>
                <select
                  id="chk-state"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="input-field"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="chk-pin" className="label-field">
                  PIN Code *
                </label>
                <input
                  id="chk-pin"
                  required
                  maxLength={6}
                  inputMode="numeric"
                  value={form.pinCode}
                  onChange={(e) =>
                    setForm({ ...form, pinCode: e.target.value.replace(/\D/g, "").slice(0, 6) })
                  }
                  placeholder="6-digit PIN"
                  className="input-field"
                  autoComplete="postal-code"
                />
                {fieldErrors.pinCode && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.pinCode}</p>
                )}
              </div>

              <div>
                <label htmlFor="chk-notes" className="label-field">
                  Delivery Notes (Optional)
                </label>
                <input
                  id="chk-notes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="pt-4 border-t border-sand-200 space-y-3">
            <h2 className="font-serif text-2xl font-medium text-matte-100">
              Payment option
            </h2>

            {!canUseRazorpay && (
              <StatusNotice tone="warning" title="Online Razorpay checkout not active yet">
                {!product.isPriceVerified || hasUnverifiedPrice
                  ? "Verified product pricing needs to be entered in Admin Settings before online card/UPI payments open. You can place a pending order request below and complete it via WhatsApp."
                  : "Razorpay API keys (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on this server yet. Place an order enquiry via WhatsApp below."}
              </StatusNotice>
            )}

            <div className="space-y-2.5">
              <label
                className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${
                  !canUseRazorpay
                    ? "opacity-55 cursor-not-allowed border-sand-200 bg-cream-100"
                    : paymentMethod === "razorpay"
                      ? "border-forest-500 bg-forest-50/70 cursor-pointer"
                      : "border-sand-300 cursor-pointer hover:border-forest-400"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "razorpay"}
                  disabled={!canUseRazorpay}
                  onChange={() => setPaymentMethod("razorpay")}
                  className="mt-1"
                />
                <div className="text-sm">
                  <p className="font-medium text-matte-100">
                    Pay Online with Razorpay{" "}
                    {razorpayMode === "test" && (
                      <span className="ml-1.5 text-[10px] uppercase tracking-wider bg-millet-100 text-millet-700 px-2 py-0.5 rounded-full">
                        Test Mode
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-matte-50/70 mt-0.5">
                    UPI, debit/credit cards, net banking, and wallets — verified server-side.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                  paymentMethod === "whatsapp_enquiry"
                    ? "border-forest-500 bg-forest-50/70"
                    : "border-sand-300 hover:border-forest-400"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "whatsapp_enquiry"}
                  onChange={() => setPaymentMethod("whatsapp_enquiry")}
                  className="mt-1"
                />
                <div className="text-sm">
                  <p className="font-medium text-matte-100 inline-flex items-center gap-1.5">
                    <WhatsAppIcon size={15} className="text-[#1F8A4D]" />
                    Order Request via WhatsApp
                  </p>
                  <p className="text-xs text-matte-50/70 mt-0.5">
                    Generates a unique order reference and opens WhatsApp to confirm pricing,
                    shipping, and payment with our team.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {error && <StatusNotice tone="error">{error}</StatusNotice>}

          <Button type="submit" size="lg" fullWidth loading={loading}>
            <LockIcon size={16} />
            {paymentMethod === "razorpay"
              ? `Pay Securely ${totalInr !== null ? formatInr(totalInr) : ""}`
              : "Submit Order Request"}
          </Button>
          <p className="text-[11px] text-center text-matte-50/60">
            By placing an order, you agree to our{" "}
            <Link href="/terms" className="underline">
              Terms & Conditions
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 card-surface p-6 space-y-5">
          <h2 className="font-serif text-2xl font-medium text-matte-100">
            Order summary
          </h2>
          <ul className="divide-y divide-sand-200">
            {items.map((item) => (
              <li key={item.variantId} className="py-3.5 flex gap-3.5">
                <div className="relative w-16 h-20 rounded-lg overflow-hidden bg-cream-200 shrink-0">
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-lg font-medium text-matte-100 leading-tight">
                    {item.productName}
                  </p>
                  <p className="text-xs text-matte-50/65 mt-0.5">
                    {item.variantLabel} × {item.quantity}
                  </p>
                  <p className="text-sm font-medium text-matte-100 mt-1 tabular-nums">
                    {item.unitPriceInr !== null
                      ? formatInr(item.unitPriceInr * item.quantity)
                      : "Confirmed on enquiry"}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-sand-200 space-y-2 text-sm">
            <div className="flex justify-between text-matte-50/80">
              <span>Subtotal</span>
              <span className="tabular-nums">
                {subtotalInr !== null ? formatInr(subtotalInr) : "To be confirmed"}
              </span>
            </div>
            <div className="flex justify-between text-matte-50/80">
              <span>Shipping</span>
              <span className="tabular-nums">
                {hasUnverifiedPrice
                  ? "Confirmed on order"
                  : shippingInr === 0
                    ? "Free / TBC"
                    : formatInr(shippingInr)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-sand-200 text-base font-semibold text-matte-100">
              <span>Total</span>
              <span className="tabular-nums">
                {totalInr !== null ? formatInr(totalInr) : "To be confirmed"}
              </span>
            </div>
          </div>
          <p className="text-xs text-matte-50/65">{settings.shippingEstimateText}</p>
        </aside>
      </div>
    </div>
  );
}
