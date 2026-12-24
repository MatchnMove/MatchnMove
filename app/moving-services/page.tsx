import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { CtaBand, PageHero } from "@/components/marketing/blocks";
import { MOVING_SERVICES } from "@/lib/moving-services";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Moving Services NZ | House, Apartment & Inter-Island Moves",
  description:
    "Compare free quotes for house moves, apartment and flat moves, long-distance and inter-island moves, storage moves and end-of-tenancy cleaning in New Zealand.",
  path: "/moving-services",
});

export default function MovingServicesIndex() {
  return (
    <SiteShell>
      <PageHero
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Services", href: "/moving-services" },
        ]}
        title="Moving services you can compare quotes for"
        copy="Whatever you are moving, describe it once and compare prices from New Zealand moving companies that cover your route."
      />
      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MOVING_SERVICES.map((service) => (
              <li key={service.slug}>
                <Link
                  href={`/moving-services/${service.slug}`}
                  className="group flex h-full flex-col rounded-3xl border border-slate-200 p-6 transition hover:-translate-y-1 hover:border-brand-teal/50 hover:shadow-lift"
                >
                  <span className="text-xl font-extrabold text-ink">{service.name}</span>
                  <span className="mt-2 flex-1 leading-7 text-slate-600">{service.summary}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-tealDeep">
                    Learn more
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </SiteShell>
  );
}
