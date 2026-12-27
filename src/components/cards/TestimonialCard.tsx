import Image from "next/image";
import { StarIcon } from "@/components/ui/Icons";
import type { ReviewItem } from "@/lib/types";
import { formatDate } from "@/lib/format";

export function TestimonialCard({ review }: { review: ReviewItem }) {
  return (
    <article className="border-t border-ink/15 pt-6 flex flex-col h-full">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div
          className="flex items-center gap-0.5 text-clay-500"
          aria-label={`Rated ${review.rating} out of 5 stars`}
        >
          {Array.from({ length: 5 }).map((_, idx) => (
            <StarIcon key={idx} size={13} filled={idx < review.rating} />
          ))}
        </div>
        {review.isVerified && (
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-moss-600">
            Verified Buyer
          </span>
        )}
      </div>

      <h3 className="font-serif text-2xl text-ink leading-snug">{review.title}</h3>
      <p className="mt-3 text-sm text-ink-soft/80 leading-[1.7] flex-1">
        “{review.body}”
      </p>

      <div className="mt-6 pt-4 border-t border-ink/10 flex items-center gap-3">
        {review.photoUrl && review.photoConsented && (
          <div className="relative w-10 h-10 overflow-hidden bg-ivory-200 shrink-0">
            <Image
              src={review.photoUrl}
              alt={review.customerName}
              fill
              sizes="40px"
              className="object-cover"
            />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink truncate">{review.customerName}</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
            {[review.location, formatDate(review.reviewDate)].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
    </article>
  );
}
