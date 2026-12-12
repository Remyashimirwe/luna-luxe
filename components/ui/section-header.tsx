import Link from "next/link";
import { ArrowRightIcon } from "./icons";

export function SectionHeader({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  action,
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  action?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="section-title mt-2">
          {title}
        </h2>
        {description ? <p className="mt-2 max-w-xl text-sm text-mist">{description}</p> : null}
      </div>
      {action ??
        (href ? (
          <Link
            href={href}
            className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-champagne transition hover:text-cream"
          >
            {linkLabel}
            <ArrowRightIcon className="size-4 transition group-hover:translate-x-1" />
          </Link>
        ) : null)}
    </div>
  );
}
