import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/Icons";

export default function NotFound() {
  return (
    <div className="bg-ivory-100 py-24 sm:py-32">
      <div className="container-brand max-w-3xl">
        <p className="eyebrow mb-4">Error 404 — Missing Page</p>
        <h1 className="display-masthead text-ink">
          Page <span className="italic text-clay-600">not found.</span>
        </h1>
        <p className="body-lead mt-6 max-w-lg">
          The page you&apos;re looking for may have moved or doesn&apos;t exist. Return
          to the index or explore our signature health mix powder.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Button href="/" size="lg">
            Back to Home
          </Button>
          <Button href="/product" variant="outline" size="lg">
            Shop Product
            <ArrowRightIcon size={15} />
          </Button>
        </div>
        <div className="mt-12 pt-6 border-t border-ink/15 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
          <Link href="/our-story" className="hover:text-clay-500">
            Our Story
          </Link>
          <Link href="/recipes" className="hover:text-clay-500">
            Recipes
          </Link>
          <Link href="/where-to-buy" className="hover:text-clay-500">
            Where to Buy
          </Link>
          <Link href="/contact" className="hover:text-clay-500">
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
