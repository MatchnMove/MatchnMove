import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Breadcrumbs, CtaBand } from "@/components/marketing/blocks";
import { NZ_SERVICE_AREA_GROUPS } from "@/lib/nz-regions";
import { CITY_PAGES, ROUTE_KIND_LABEL, ROUTE_PAGES } from "@/lib/seo-locations";
import { createPageMetadata, toRegionSlug } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Moving Companies by City | Compare NZ Movers",
  description:
    "Find and compare moving companies in Auckland, Wellington, Christchurch, Hamilton, Tauranga, Dunedin and more. City guides, popular routes and free quotes.",
  path: "/moving-companies",
});

export default function MovingCompaniesIndex() {
  return (
    <SiteShell>
      <section className="bg-[linear-gradient(160deg,#fff8ec_0%,#ffffff_45%,#eaf3fb_100%)]">
        <div className="marketing-shell py-12 sm:py-16">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Movers by city", href: "/moving-companies" },
            ]}
          />
          <h1 className="display-1 mt-6 max-w-4xl !text-[clamp(2.2rem,5vw,3.8rem)]">
            Compare moving companies across New Zealand
          </h1>
          <p className="lede mt-5 max-w-2xl">
            Pick your city for local tips and typical costs, or choose a popular route if you are moving between
            cities. Every request is free and comes with no obligation.
          </p>
          <Link href="/quote" className="btn-primary mt-8">
            Get my free quotes
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell">
          <h2 className="display-2">Movers by city</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CITY_PAGES.map((city) => (
              <li key={city.slug}>
                <Link
                  href={`/moving-companies/${city.slug}`}
                  className="group flex h-full flex-col rounded-3xl border border-slate-200 p-6 transition hover:-translate-y-1 hover:border-brand-teal/50 hover:shadow-lift"
                >
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                    {city.region} · {city.island} Island
                  </span>
                  <span className="mt-2 text-xl font-extrabold text-ink">{city.name} movers</span>
                  <span className="mt-2 flex-1 leading-7 text-slate-600">{city.summary}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-tealDeep">
                    {city.name} guide
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#f6f8fb] py-14 sm:py-20">
        <div className="marketing-shell">
          <h2 className="display-2">Popular moving routes</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ROUTE_PAGES.map((route) => (
              <li key={route.slug}>
                <Link
                  href={`/moving-routes/${route.slug}`}
                  className="flex h-full items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200 transition hover:ring-brand-teal/60"
                >
                  <span>
                    <span className="block font-extrabold text-ink">
                      {route.from} → {route.to}
                    </span>
                    <span className="mt-0.5 block text-sm text-slate-500">
                      {ROUTE_KIND_LABEL[route.kind]} · {route.distance}
                    </span>
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="marketing-shell">
          <h2 className="display-2">Moving quotes by region</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            {NZ_SERVICE_AREA_GROUPS.map((group) => (
              <div key={group.id}>
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-500">{group.label}</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {group.regions.map((region) => (
                    <li key={region}>
                      <Link href={`/moving-quotes/${toRegionSlug(region)}`} className="chip-link">
                        {region}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </SiteShell>
  );
}
