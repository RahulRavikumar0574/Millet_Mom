import Link from "next/link";
import { ChevronRightIcon } from "@/components/ui/Icons";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8">
      <ol className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
        <li>
          <Link href="/" className="hover:text-clay-500 transition-colors">
            Home
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-2">
            <ChevronRightIcon size={12} className="text-ink/30" />
            {item.href ? (
              <Link href={item.href} className="hover:text-clay-500 transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-ink font-medium" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
