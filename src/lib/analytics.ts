"use client";

export type AnalyticsEventName =
  | "page_view"
  | "view_item"
  | "add_to_cart"
  | "remove_from_cart"
  | "begin_checkout"
  | "purchase"
  | "whatsapp_click"
  | "contact_form_submit"
  | "newsletter_signup"
  | "store_locator_search";

export const CONSENT_STORAGE_KEY = "mm_analytics_consent";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function getAnalyticsConsent(): "granted" | "denied" | "unset" {
  if (typeof window === "undefined") return "unset";
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "granted" || val === "denied") return val;
    return "unset";
  } catch {
    return "unset";
  }
}

export function setAnalyticsConsent(value: "granted" | "denied"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, value);
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: value,
        ad_storage: "denied",
      });
    }
    window.dispatchEvent(new CustomEvent("mm-consent-change", { detail: value }));
  } catch {
    // ignore storage errors
  }
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params: Record<string, unknown> = {}
): void {
  if (typeof window === "undefined") return;
  if (getAnalyticsConsent() !== "granted") return;

  // Deduplicate purchase events per unique transaction_id
  if (eventName === "purchase" && typeof params.transaction_id === "string") {
    const dedupeKey = `mm_tx_tracked_${params.transaction_id}`;
    try {
      if (window.localStorage.getItem(dedupeKey) === "1") return;
      window.localStorage.setItem(dedupeKey, "1");
    } catch {
      // continue silently
    }
  }

  // Never send sensitive PII to analytics
  const safeParams: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(params)) {
    if (
      ["email", "phone", "address", "name", "customerEmail", "customerPhone"].includes(k)
    ) {
      continue;
    }
    safeParams[k] = v;
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, safeParams);
  }

  if (typeof window.fbq === "function") {
    const metaMap: Partial<Record<AnalyticsEventName, string>> = {
      view_item: "ViewContent",
      add_to_cart: "AddToCart",
      begin_checkout: "InitiateCheckout",
      purchase: "Purchase",
      contact_form_submit: "Contact",
      newsletter_signup: "Lead",
    };
    const fbEvent = metaMap[eventName];
    if (fbEvent) {
      window.fbq("track", fbEvent, safeParams);
    }
  }
}
