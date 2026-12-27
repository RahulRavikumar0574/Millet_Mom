import Link from "next/link";
import { clsx } from "clsx";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/db/seed";

export function buildPageMetadata(params: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  image?: string;
}): Metadata {
  const url = `${SITE_URL}${params.path}`;
  const imageUrl = params.image
    ? params.image.startsWith("http")
      ? params.image
      : `${SITE_URL}${params.image}`
    : `${SITE_URL}/images/og-millet-mom.jpg`;

  return {
    title: params.title,
    description: params.description,
    alternates: { canonical: url },
    robots: params.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: params.title,
      description: params.description,
      url,
      siteName: "Millet Mom",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: "Millet Mom — Traditional goodness. Modern lifestyles.",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: params.title,
      description: params.description,
      images: [imageUrl],
    },
  };
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
  tone = "dark",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  action?: { label: string; href: string };
  tone?: "dark" | "light";
}) {
  return (
    <div
      className={clsx(
        "flex flex-col gap-5",
        align === "center"
          ? "items-center text-center max-w-2xl mx-auto"
          : "sm:flex-row sm:items-end sm:justify-between"
      )}
    >
      <div className={align === "center" ? "text-center" : "max-w-2xl"}>
        {eyebrow && (
          <p
            className={clsx(
              "font-mono text-[11px] uppercase tracking-[0.22em] mb-3",
              tone === "light" ? "text-clay-300" : "text-clay-500"
            )}
          >
            {eyebrow}
          </p>
        )}
        <h2
          className={clsx(
            "heading-section",
            tone === "light" ? "text-ivory-50" : "text-ink"
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={clsx(
              "mt-4 text-sm sm:text-[15px] leading-[1.7] max-w-xl",
              tone === "light" ? "text-ivory-100/72" : "text-ink-soft/75"
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className={clsx(
            "link-editorial shrink-0 self-start sm:self-end",
            tone === "light"
              ? "text-ivory-100 hover:text-clay-300"
              : "text-ink hover:text-clay-500"
          )}
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
