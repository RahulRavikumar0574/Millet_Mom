"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { StatusNotice } from "@/components/ui/Feedback";
import { trackEvent } from "@/lib/analytics";
import { useToast } from "@/context/ToastContext";

export function NewsletterForm({ source = "homepage" }: { source?: string }) {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setStatus(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setStatus({
        tone: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          consentGiven: consent,
          source,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setStatus({
          tone: "error",
          text: data.error || "Unable to subscribe right now. Please try again.",
        });
        return;
      }

      setStatus({
        tone: "success",
        text: data.message || "Thank you for subscribing to Millet Mom updates!",
      });
      setEmail("");
      trackEvent("newsletter_signup", { source });
      showToast("Subscribed to Millet Mom updates.", "success");
    } catch {
      setStatus({
        tone: "error",
        text: "Network error. Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl" noValidate>
      <div className="flex flex-col sm:flex-row border-b border-ink focus-within:border-clay-500 transition-colors">
        <label htmlFor={`newsletter-${source}`} className="sr-only">
          Email address
        </label>
        <input
          id={`newsletter-${source}`}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className="flex-1 bg-transparent py-3.5 text-base text-ink placeholder:text-ink/40 focus:outline-none"
        />
        <Button
          type="submit"
          loading={loading}
          variant="ghost"
          size="md"
          className="sm:pr-0 justify-start sm:justify-end text-ink hover:text-clay-500 hover:bg-transparent"
        >
          Subscribe →
        </Button>
      </div>

      <label className="mt-4 flex items-start gap-2.5 text-xs text-ink-muted cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 border-ink/40 text-clay-500 focus:ring-clay-500 rounded-none"
        />
        <span>
          I agree to receive recipes and brand notes from Millet Mom under the{" "}
          <Link href="/privacy-policy" className="underline hover:text-clay-500">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      {status && (
        <StatusNotice tone={status.tone} className="mt-4 text-left">
          {status.text}
        </StatusNotice>
      )}
    </form>
  );
}
