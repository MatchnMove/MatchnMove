import Link from "next/link";
import type { ReactNode } from "react";
import { CtaBand, PageHero } from "@/components/marketing/blocks";
import { CheckList } from "@/components/marketing/landing";
import { CITY_PAGES, ROUTE_PAGES } from "@/lib/seo-locations";
import { ArrowRight, CalendarDays, Clock3, Info } from "lucide-react";
import type { MovingResource, ResourceSection } from "@/lib/moving-resources";
import { getResourceCard } from "@/lib/moving-resources";

export function ResourceArticle({
  resource,
  children,
}: {
  resource: MovingResource;
  /** Rendered between the hero and the guide, e.g. an interactive tool. */
  children?: ReactNode;
}) {
  const isCleaningResource = resource.category === "cleaning";

  return (
    <>
      <PageHero
        crumbSchema={false}
        crumbs={[
          { name: "Home", href: "/" },
          { name: "Guides", href: "/resources" },
          ...(isCleaningResource ? [{ name: "Cleaning quotes", href: "/cleaning-quotes" }] : []),
          { name: resource.shortTitle, href: `/resources/${resource.slug}` },
        ]}
        eyebrow={resource.eyebrow}
        title={resource.title}
        copy={resource.intro}
      >
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-600">
          <li className="inline-flex items-center gap-2">
            <CalendarDays aria-hidden="true" className="h-4 w-4 text-brand-teal" />
            {resource.updatedLabel}
          </li>
          <li className="inline-flex items-center gap-2">
            <Clock3 aria-hidden="true" className="h-4 w-4 text-brand-teal" />
            {resource.readTime}
          </li>
        </ul>
      </PageHero>

      {children}

      <section className="bg-white py-12 sm:py-16">
        <div className="marketing-shell">
          <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-14">
            <article className="min-w-0 space-y-12">
              {resource.sections.map((section) => (
                <ResourceSectionBlock key={section.heading} section={section} />
              ))}

              <SourceNotes resourceSlug={resource.slug} />
            </article>

            <aside className="space-y-4">
              <div className="panel sm:p-6">
                <h2 className="text-lg font-extrabold text-ink">Planning note</h2>
                <p className="mt-3 leading-7 text-slate-600">
                  {isCleaningResource
                    ? "Cleaning prices and inclusions vary. A cleaner should review the property, condition, access, date, and requested extras before providing a usable quote."
                    : "Prices in these guides are indicative NZD planning ranges. A mover must review your route, inventory, access, date, and requested services before giving you a usable quote."}
                </p>
                <Link
                  href="/quote"
                  className="btn-primary mt-5 w-full"
                >
                  {isCleaningResource ? "Get moving and cleaning quotes" : "Request free quotes"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {!isCleaningResource ? (
                <div className="panel sm:p-6">
                  <h2 className="text-lg font-extrabold text-ink">Compare movers near you</h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {[...CITY_PAGES]
                      .sort((a, b) => Number(resource.slug.startsWith(b.slug)) - Number(resource.slug.startsWith(a.slug)))
                      .slice(0, 6)
                      .map((city) => (
                        <Link key={city.slug} href={`/moving-companies/${city.slug}`} className="chip-link">
                          {city.name} movers
                        </Link>
                      ))}
                  </div>
                  {resource.slug === "inter-island-moving-guide" ? (
                    <div className="mt-4 grid gap-2 text-sm font-semibold">
                      {ROUTE_PAGES.filter((route) => route.kind === "inter-island").map((route) => (
                        <Link key={route.slug} href={`/moving-routes/${route.slug}`} className="text-brand-tealDeep underline underline-offset-4">
                          {route.from} to {route.to} movers
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="panel sm:p-6">
                <h2 className="text-lg font-extrabold text-ink">Related resources</h2>
                <div className="mt-2 divide-y divide-slate-200">
                  {resource.relatedSlugs.map((slug) => {
                    const related = getResourceCard(slug);
                    if (!related) return null;

                    return (
                      <Link
                        key={slug}
                        href={`/resources/${slug}`}
                        className="group block py-4 last:pb-0"
                      >
                        <p className="font-bold text-ink transition group-hover:text-brand-tealDeep">{related.shortTitle}</p>
                        <p className="mt-1 text-sm leading-6 text-slate-600">{related.description}</p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}

function ResourceSectionBlock({ section }: { section: ResourceSection }) {
  if (section.type === "callout") {
    return (
      <section className="rounded-3xl bg-brand-sky p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className="icon-tile bg-white">
            <Info aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="panel-title">{section.heading}</h2>
            <p className="mt-3 leading-8 text-slate-700">{section.copy}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-w-0">
      <h2 className="text-2xl font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-3xl">{section.heading}</h2>

      {"intro" in section && section.intro ? (
        <p className="mt-3 text-base leading-8 text-slate-600">{section.intro}</p>
      ) : null}

      {section.type === "copy" ? (
        <div className="mt-4 space-y-4">
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-base leading-8 text-slate-600">{paragraph}</p>
          ))}
        </div>
      ) : null}

      {section.type === "list" ? (
        <div className="mt-5">
          <CheckList items={[...section.items]} />
        </div>
      ) : null}

      {section.type === "steps" ? (
        <ol className="mt-5 grid gap-4 sm:grid-cols-2">
          {section.items.map((item, index) => (
            <li key={item.title} className="flex gap-4 rounded-3xl border border-slate-200 p-5 sm:p-6">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-cream text-base font-extrabold text-brand-orangeDeep">
                <span className="sr-only">Step </span>
                {index + 1}
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-ink">{item.title}</h3>
                <p className="mt-1.5 leading-7 text-slate-600">{item.copy}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : null}

      {section.type === "table" ? (
        <>
          <div className="mt-5 grid gap-3 sm:hidden">
            {section.rows.map((row) => (
              <dl key={row.join("-")} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {row.map((cell, cellIndex) => (
                  <div
                    key={`${cell}-${cellIndex}`}
                    className={`grid gap-1 px-4 py-3 ${cellIndex > 0 ? "border-t border-slate-200" : "bg-ink text-white"}`}
                  >
                    <dt
                      className={`text-[0.68rem] font-bold uppercase tracking-[0.14em] ${
                        cellIndex > 0 ? "text-slate-500" : "text-slate-300"
                      }`}
                    >
                      {section.columns[cellIndex]}
                    </dt>
                    <dd className={`break-words text-sm leading-6 ${cellIndex > 0 ? "text-slate-700" : "font-semibold text-white"}`}>
                      {cell}
                    </dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>

          <div className="mt-5 hidden max-w-full overflow-x-auto rounded-3xl border border-slate-200 sm:block">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead className="bg-ink text-white">
                <tr>
                  {section.columns.map((column) => (
                    <th key={column} className="px-5 py-3.5 text-sm font-bold">{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {section.rows.map((row, rowIndex) => (
                  <tr key={row.join("-")} className={rowIndex % 2 === 0 ? "bg-white" : "bg-brand-mist"}>
                    {row.map((cell, cellIndex) => (
                      <td
                        key={`${cell}-${cellIndex}`}
                        className={`border-t border-slate-200 px-5 py-3.5 text-[0.95rem] leading-6 ${
                          cellIndex === 0 ? "font-semibold text-ink" : "text-slate-600"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {section.note ? <p className="mt-3 text-sm leading-6 text-slate-500">{section.note}</p> : null}
        </>
      ) : null}
    </section>
  );
}

function SourceNotes({ resourceSlug }: { resourceSlug: string }) {
  const isCostContent = [
    "nz-moving-costs-2026",
    "auckland-moving-costs",
    "wellington-moving-costs",
    "christchurch-moving-costs",
    "inter-island-moving-guide",
  ].includes(resourceSlug);

  if (!isCostContent) return null;

  return (
    <section className="panel-muted">
      <h2 className="text-lg font-extrabold text-ink">Method and source notes</h2>
      <p className="mt-2 text-sm leading-7 text-slate-600">
        Planning ranges were reviewed in June 2026 using publicly available NZ mover rate cards and market guides.
        Match &apos;n Move does not claim these figures are a statistical market average. Published examples include{" "}
        <a className="text-link" href="https://aucklandmovers.co.nz/rates" rel="noreferrer" target="_blank">
          Auckland Movers rates
        </a>
        ,{" "}
        <a className="text-link" href="https://www.wisemove.co.nz/moving-companies" rel="noreferrer" target="_blank">
          Wise Move&apos;s NZ guide
        </a>
        , and{" "}
        <a className="text-link" href="https://www.airtasker.com/nz/costs/removals/how-much-does-removalist-cost/" rel="noreferrer" target="_blank">
          Airtasker NZ&apos;s removal-cost guide
        </a>
        . For inter-island service structure, see{" "}
        <a className="text-link" href="https://www.crownrelo.co.nz/moving-within-new-zealand/long-distance/" rel="noreferrer" target="_blank">
          Crown&apos;s long-distance overview
        </a>
        . Eligibility information for financial help should be checked directly with{" "}
        <a className="text-link" href="https://www.workandincome.govt.nz/housing/move-house/moving-costs.html" rel="noreferrer" target="_blank">
          Work and Income
        </a>
        .
      </p>
    </section>
  );
}
