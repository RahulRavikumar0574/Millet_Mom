import { sanitizeSafeUrl, sanitizeText } from "@/lib/sanitize";
import type { ContactEnquiry } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9\s\-()]{8,16}$/;
const PIN_RE = /^[1-9][0-9]{5}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function isValidIndianPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return PHONE_RE.test(phone.trim()) && digits.length >= 10 && digits.length <= 13;
}

export function isValidPinCode(pin: string): boolean {
  return PIN_RE.test(pin.trim());
}

export const ENQUIRY_CATEGORIES: ContactEnquiry["category"][] = [
  "Product Enquiry",
  "Order Support",
  "Retail & Wholesale",
  "Feedback",
  "Privacy Request",
  "Other",
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Karnataka",
  "Kerala",
  "Tamil Nadu",
  "Telangana",
  "Puducherry",
  "Maharashtra",
  "Goa",
  "Gujarat",
  "Delhi",
  "West Bengal",
  "Rajasthan",
  "Uttar Pradesh",
  "Madhya Pradesh",
  "Odisha",
  "Punjab",
  "Haryana",
  "Bihar",
  "Assam",
  "Jharkhand",
  "Chhattisgarh",
  "Uttarakhand",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Chandigarh",
  "Other",
] as const;

export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationError {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string>;
}

export function validateContactForm(
  body: Record<string, unknown>
):
  | ValidationResult<{
      name: string;
      email: string;
      phone: string;
      category: ContactEnquiry["category"];
      message: string;
    }>
  | ValidationError {
  const name = sanitizeText(body.name, 120);
  const email = sanitizeText(body.email, 180).toLowerCase();
  const phone = sanitizeText(body.phone, 24);
  const categoryRaw = sanitizeText(body.category, 60) as ContactEnquiry["category"];
  const message = sanitizeText(body.message, 2500);
  const fieldErrors: Record<string, string> = {};

  if (name.length < 2) fieldErrors.name = "Please enter your full name.";
  if (!isValidEmail(email)) fieldErrors.email = "Please enter a valid email address.";
  if (phone && !isValidIndianPhone(phone)) {
    fieldErrors.phone = "Please enter a valid 10-digit phone number.";
  }
  const category = ENQUIRY_CATEGORIES.includes(categoryRaw)
    ? categoryRaw
    : "Product Enquiry";
  if (message.length < 10) {
    fieldErrors.message = "Please share at least 10 characters in your message.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: Object.values(fieldErrors)[0] || "Please check the form fields.",
      fieldErrors,
    };
  }

  return { ok: true, data: { name, email, phone, category, message } };
}

export function validateNewsletterForm(
  body: Record<string, unknown>
): ValidationResult<{ email: string; consentGiven: boolean; source: string }> | ValidationError {
  const email = sanitizeText(body.email, 180).toLowerCase();
  const consentGiven = body.consentGiven !== false;
  const source = sanitizeText(body.source, 60) || "website";

  if (!isValidEmail(email)) {
    return {
      ok: false,
      error: "Please enter a valid email address.",
      fieldErrors: { email: "Please enter a valid email address." },
    };
  }

  if (!consentGiven) {
    return {
      ok: false,
      error: "Please confirm you agree to receive updates from Millet Mom.",
    };
  }

  return { ok: true, data: { email, consentGiven, source } };
}

export function validateCheckoutInput(body: Record<string, unknown>):
  | ValidationResult<{
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      address: {
        line1: string;
        line2?: string;
        city: string;
        state: string;
        pinCode: string;
      };
      notes: string;
      items: Array<{ variantId: string; quantity: number }>;
      idempotencyKey?: string;
    }>
  | ValidationError {
  const customerName = sanitizeText(body.customerName, 120);
  const customerEmail = sanitizeText(body.customerEmail, 180).toLowerCase();
  const customerPhone = sanitizeText(body.customerPhone, 24);
  const line1 = sanitizeText(body.addressLine1 ?? (body.address as Record<string, unknown> | undefined)?.line1, 240);
  const line2 = sanitizeText(body.addressLine2 ?? (body.address as Record<string, unknown> | undefined)?.line2, 240);
  const city = sanitizeText(body.city ?? (body.address as Record<string, unknown> | undefined)?.city, 100);
  const state = sanitizeText(body.state ?? (body.address as Record<string, unknown> | undefined)?.state, 100);
  const pinCode = sanitizeText(body.pinCode ?? (body.address as Record<string, unknown> | undefined)?.pinCode, 10);
  const notes = sanitizeText(body.notes, 500);
  const idempotencyKey = sanitizeText(body.idempotencyKey, 100) || undefined;
  const fieldErrors: Record<string, string> = {};

  if (customerName.length < 2) fieldErrors.customerName = "Full name is required.";
  if (!isValidEmail(customerEmail)) fieldErrors.customerEmail = "Valid email address is required.";
  if (!isValidIndianPhone(customerPhone)) fieldErrors.customerPhone = "Valid phone number is required.";
  if (line1.length < 5) fieldErrors.line1 = "Please enter your complete street address.";
  if (city.length < 2) fieldErrors.city = "City is required.";
  if (state.length < 2) fieldErrors.state = "State is required.";
  if (!isValidPinCode(pinCode)) fieldErrors.pinCode = "Enter a valid 6-digit Indian PIN code.";

  const rawItems = Array.isArray(body.items) ? body.items : [];
  const items: Array<{ variantId: string; quantity: number }> = [];
  for (const item of rawItems) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const variantId = sanitizeText(rec.variantId, 80);
    const quantity = Math.floor(Number(rec.quantity));
    if (variantId && Number.isFinite(quantity) && quantity >= 1 && quantity <= 50) {
      items.push({ variantId, quantity });
    }
  }

  if (items.length === 0) {
    fieldErrors.items = "Your cart is empty.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: Object.values(fieldErrors)[0] || "Please check your delivery details.",
      fieldErrors,
    };
  }

  return {
    ok: true,
    data: {
      customerName,
      customerEmail,
      customerPhone,
      address: { line1, line2: line2 || undefined, city, state, pinCode },
      notes,
      items,
      idempotencyKey,
    },
  };
}

export function cleanNullableNumber(value: unknown, min = 0, max = 1000000): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return Math.round(num * 100) / 100;
}

export function cleanUrl(value: unknown): string {
  return sanitizeSafeUrl(value);
}
